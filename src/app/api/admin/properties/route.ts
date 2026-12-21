import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, mapPropertyRow } from "@/lib/db";
import type { PublishStatus } from "@/lib/types";

const ALLOWED_PUBLISH_STATUSES: PublishStatus[] = [
  "draft",
  "review",
  "published",
  "stale",
  "sold",
  "withdrawn",
];

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM properties ORDER BY id DESC")
      .all() as Record<string, unknown>[];

    return NextResponse.json({
      properties: rows.map(mapPropertyRow),
    });
  } catch (err) {
    console.error("GET /api/admin/properties error:", err);
    return NextResponse.json({ error: "Failed to load admin inventory" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id ? Number(body.id) : null;
    const slug = body.slug ? String(body.slug).trim() : "";

    const db = getDb();
    const existing = id
      ? (db.prepare("SELECT * FROM properties WHERE id = ?").get(id) as Record<string, unknown> | undefined)
      : (db.prepare("SELECT * FROM properties WHERE slug = ?").get(slug) as Record<string, unknown> | undefined);

    if (!existing) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const nextStatus = body.publishStatus
      ? (String(body.publishStatus) as PublishStatus)
      : (String(existing.publish_status || "published") as PublishStatus);

    if (!ALLOWED_PUBLISH_STATUSES.includes(nextStatus)) {
      return NextResponse.json({ error: "Invalid publish status" }, { status: 400 });
    }

    const nextMinPrice =
      body.minInvestmentInr !== undefined && Number.isFinite(Number(body.minInvestmentInr))
        ? Number(body.minInvestmentInr)
        : Number(existing.min_investment_inr);

    const nextEntryRate =
      body.entryRateInr !== undefined && Number.isFinite(Number(body.entryRateInr))
        ? Number(body.entryRateInr)
        : Number(existing.entry_rate_inr);

    const nextCheckedDate =
      body.checkedDate !== undefined
        ? String(body.checkedDate)
        : String(existing.checked_date || "2026-12-19");

    const nextUncertainty =
      body.uncertaintyNote !== undefined
        ? String(body.uncertaintyNote)
        : String(existing.uncertainty_note || "");

    db.prepare(
      `UPDATE properties
       SET publish_status = ?, min_investment_inr = ?, entry_rate_inr = ?, checked_date = ?, uncertainty_note = ?
       WHERE id = ?`
    ).run(
      nextStatus,
      nextMinPrice,
      nextEntryRate,
      nextCheckedDate,
      nextUncertainty,
      Number(existing.id)
    );

    const updated = db
      .prepare("SELECT * FROM properties WHERE id = ?")
      .get(Number(existing.id)) as Record<string, unknown>;

    return NextResponse.json({ property: mapPropertyRow(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/properties error:", err);
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
  }
}
