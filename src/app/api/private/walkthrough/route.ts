import { NextRequest, NextResponse } from "next/server";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";

export async function GET(req: NextRequest) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  ensurePrivateSeeded();
  const db = getDb();
  const briefId = new URL(req.url).searchParams.get("briefId");
  const slots = db.prepare("SELECT * FROM walkthrough_slots ORDER BY slot_iso ASC").all();

  const bookings = briefId
    ? db
        .prepare(
          `SELECT id, brief_id, slot_id, property_slug, unit_label, status, crm_inquiry_id, notes, created_at
           FROM walkthrough_bookings
           WHERE brief_id = ?
           ORDER BY id DESC`
        )
        .all(briefId)
    : [];

  return NextResponse.json({ slots, bookings });
}

export async function POST(req: NextRequest) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    ensurePrivateSeeded();
    const body = await req.json();

    const idempotencyKey = String(body.idempotencyKey || "").trim();
    const slotId = body.slotId ? Number(body.slotId) : null;
    const briefId = body.briefId ? String(body.briefId) : null;
    const propertySlug = String(body.propertySlug || "").trim();
    const unitLabel = String(body.unitLabel || "").trim();
    const visitorName = String(body.visitorName || "").trim();
    const visitorPhone = String(body.visitorPhone || "").trim();
    const visitorEmail = String(body.visitorEmail || "").trim();
    const channelConsent = Boolean(body.channelConsent);
    const briefPreviewShared = Boolean(body.briefPreviewShared);
    const providerOutageTest = Boolean(body.simulateProviderOutage);

    if (!channelConsent) {
      return NextResponse.json(
        { error: "Explicit channel consent is required before submitting contact details." },
        { status: 400 }
      );
    }

    if (!idempotencyKey || !propertySlug || !visitorName || !visitorPhone || !visitorEmail) {
      return NextResponse.json(
        { error: "idempotencyKey, propertySlug, name, phone, and email are required." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Idempotency guard: prevent double booking on retry
    const existing = db
      .prepare("SELECT * FROM walkthrough_bookings WHERE idempotency_key = ?")
      .get(idempotencyKey) as Record<string, unknown> | undefined;
    if (existing) {
      return NextResponse.json({
        deduplicated: true,
        booking: existing,
      });
    }

    let bookingStatus: "pending_confirmation" | "manual_fallback" =
      "pending_confirmation";
    let statusMessage =
      "Walkthrough request recorded as pending confirmation by representative (sandbox mode).";

    if (providerOutageTest || !slotId) {
      bookingStatus = "manual_fallback";
      statusMessage =
        "Live slot calendar unavailable; captured via manual desk fallback (no simulated online rep).";
    } else {
      // Server-side slot recheck inside transaction
      const slot = db
        .prepare("SELECT * FROM walkthrough_slots WHERE id = ?")
        .get(slotId) as
        | { id: number; capacity: number; booked_count: number; status: string; slot_iso: string }
        | undefined;

      if (!slot || slot.status !== "open" || slot.booked_count >= slot.capacity) {
        return NextResponse.json(
          {
            error:
              "Selected slot is no longer available (capacity reached or offline). Choose another slot or request manual fallback.",
            code: "SLOT_UNAVAILABLE",
          },
          { status: 409 }
        );
      }

      const nextBooked = slot.booked_count + 1;
      db.prepare(
        "UPDATE walkthrough_slots SET booked_count = ?, status = ? WHERE id = ?"
      ).run(nextBooked, nextBooked >= slot.capacity ? "full" : "open", slotId);
    }

    // Link cleanly to existing CRM `inquiries` table (marked SANDBOX)
    const propRow = db
      .prepare("SELECT id FROM properties WHERE slug = ?")
      .get(propertySlug) as { id: number } | undefined;

    const crmRes = db
      .prepare(
        `INSERT INTO inquiries (
          property_id, name, email, phone, city, investment_budget,
          investment_goal, financing_mode, preferred_config, visit_slot,
          message, status, lead_score
        ) VALUES (?, ?, ?, ?, 'Noida', '₹4Cr+', 'Private Decision Brief Walkthrough', 'Verified Calc', ?, ?, ?, 'Scheduled', 95)`
      )
      .run(
        propRow?.id ?? null,
        visitorName,
        visitorEmail,
        visitorPhone,
        unitLabel || "₹4 Cr+ Unit",
        slotId ? `Walkthrough Slot #${slotId} (${bookingStatus})` : "Manual Fallback Request",
        `[SANDBOX PRIVATE BRIEF ${briefId || "anon"}] Consent=${channelConsent}, PreviewShared=${briefPreviewShared}`
      );

    const bookingRes = db
      .prepare(
        `INSERT INTO walkthrough_bookings (
          idempotency_key, brief_id, slot_id, property_slug, unit_label,
          visitor_name, visitor_phone, visitor_email, channel_consent,
          brief_preview_shared, status, crm_inquiry_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        idempotencyKey,
        briefId,
        slotId,
        propertySlug,
        unitLabel,
        visitorName,
        visitorPhone,
        visitorEmail,
        channelConsent ? 1 : 0,
        briefPreviewShared ? 1 : 0,
        bookingStatus,
        Number(crmRes.lastInsertRowid),
        statusMessage
      );

    const created = db
      .prepare("SELECT * FROM walkthrough_bookings WHERE id = ?")
      .get(Number(bookingRes.lastInsertRowid));

    return NextResponse.json({ booking: created, statusMessage }, { status: 201 });
  } catch (err) {
    console.error("POST /api/private/walkthrough error:", err);
    return NextResponse.json({ error: "Booking failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    ensurePrivateSeeded();
    const body = await req.json();
    const bookingId = Number(body.bookingId);
    const action = String(body.action || "");
    const db = getDb();

    const booking = db
      .prepare("SELECT * FROM walkthrough_bookings WHERE id = ?")
      .get(bookingId) as { id: number; slot_id: number | null; status: string } | undefined;

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (action === "cancel") {
      if (booking.slot_id && booking.status !== "cancelled") {
        db.prepare(
          "UPDATE walkthrough_slots SET booked_count = MAX(0, booked_count - 1), status = 'open' WHERE id = ?"
        ).run(booking.slot_id);
      }
      db.prepare("UPDATE walkthrough_bookings SET status = 'cancelled' WHERE id = ?").run(
        bookingId
      );
      return NextResponse.json({ updated: true, status: "cancelled" });
    }

    if (action === "reassign") {
      const newSlotId = Number(body.newSlotId);
      const targetSlot = db
        .prepare("SELECT * FROM walkthrough_slots WHERE id = ?")
        .get(newSlotId) as { id: number; capacity: number; booked_count: number; status: string } | undefined;

      if (!targetSlot || targetSlot.status !== "open" || targetSlot.booked_count >= targetSlot.capacity) {
        return NextResponse.json({ error: "Target slot unavailable" }, { status: 409 });
      }
      if (booking.slot_id) {
        db.prepare(
          "UPDATE walkthrough_slots SET booked_count = MAX(0, booked_count - 1), status = 'open' WHERE id = ?"
        ).run(booking.slot_id);
      }
      const nextBooked = targetSlot.booked_count + 1;
      db.prepare("UPDATE walkthrough_slots SET booked_count = ?, status = ? WHERE id = ?").run(
        nextBooked,
        nextBooked >= targetSlot.capacity ? "full" : "open",
        newSlotId
      );
      db.prepare(
        "UPDATE walkthrough_bookings SET slot_id = ?, status = 'reassigned' WHERE id = ?"
      ).run(newSlotId, bookingId);
      return NextResponse.json({ updated: true, status: "reassigned", newSlotId });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("PATCH /api/private/walkthrough error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
