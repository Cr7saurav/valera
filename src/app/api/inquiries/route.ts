import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 25) {
    return false;
  }
  entry.count += 1;
  return true;
}

function computeLeadScore(input: {
  phone: string;
  investmentBudget: string;
  propertyId: number | null;
  preferredConfig: string;
  financingMode: string;
  message: string;
}): number {
  let score = 62;
  if (input.phone.replace(/\D/g, "").length >= 10) score += 8;
  if (input.propertyId) score += 8;
  if (input.preferredConfig) score += 6;
  if (input.investmentBudget.includes("5Cr") || input.investmentBudget.includes("2.5Cr")) {
    score += 10;
  } else if (input.investmentBudget.includes("1Cr")) {
    score += 7;
  } else {
    score += 4;
  }
  if (input.financingMode.toLowerCase().includes("self")) score += 4;
  if (input.message.trim().length > 25) score += 3;
  return Math.min(99, score);
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ inquiries: [] });
    }

    const db = getDb();
    const querySql =
      user.role === "admin"
        ? `SELECT q.*, p.title as property_title, p.asset_class as property_asset_class
           FROM inquiries q
           LEFT JOIN properties p ON q.property_id = p.id
           ORDER BY q.created_at DESC, q.id DESC`
        : `SELECT q.*, p.title as property_title, p.asset_class as property_asset_class
           FROM inquiries q
           LEFT JOIN properties p ON q.property_id = p.id
           WHERE q.user_id = ? OR LOWER(q.email) = LOWER(?)
           ORDER BY q.created_at DESC, q.id DESC`;

    const rows = (
      user.role === "admin"
        ? db.prepare(querySql).all()
        : db.prepare(querySql).all(user.id, user.email)
    ) as Record<string, unknown>[];

    const inquiries = rows.map((r) => ({
      id: Number(r.id),
      userId: r.user_id ? Number(r.user_id) : null,
      propertyId: r.property_id ? Number(r.property_id) : null,
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone),
      city: String(r.city || ""),
      investmentBudget: String(r.investment_budget),
      investmentGoal: String(r.investment_goal || ""),
      financingMode: String(r.financing_mode || ""),
      preferredConfig: String(r.preferred_config || ""),
      visitSlot: String(r.visit_slot || ""),
      message: String(r.message),
      status: String(r.status),
      adminNotes: String(r.admin_notes || ""),
      leadScore: Number(r.lead_score || 75),
      sourcePage: String(r.source_page || ""),
      destinationSlug: String(r.destination_slug || ""),
      intentType: String(r.intent_type || "visit_request"),
      marketingConsent: Boolean(r.marketing_consent),
      createdAt: String(r.created_at),
      propertyTitle: r.property_title ? String(r.property_title) : null,
      propertyAssetClass: r.property_asset_class ? String(r.property_asset_class) : null,
    }));

    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json({ error: "Failed to load inquiries" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const user = await getCurrentUser();
    const body = await req.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "").trim();
    const investmentBudget = String(body.investmentBudget || "Undisclosed / Flexible").trim();
    const investmentGoal = String(
      body.investmentGoal || "Land Acquisition / Advisory"
    ).trim();
    const financingMode = String(
      body.financingMode || "To be discussed"
    ).trim();
    const preferredConfig = String(body.preferredConfig || "").trim();
    const visitSlot = String(body.visitSlot || "Schedule by Callback").trim();
    const message = String(body.message || "").trim();
    const sourcePage = String(body.sourcePage || "").trim();
    const destinationSlug = String(body.destinationSlug || "").trim();
    const intentType =
      body.intentType === "destination_interest" ? "destination_interest" : "visit_request";
    const marketingConsent = Boolean(body.marketingConsent);
    const propertyId = body.propertyId ? Number(body.propertyId) : null;

    if (!name || (!email && !phone)) {
      return NextResponse.json(
        { error: "Please enter your first name and at least one contact method (phone or email)." },
        { status: 400 }
      );
    }

    if (phone && phone.replace(/\D/g, "").length < 8) {
      return NextResponse.json(
        { error: "Please provide a valid phone or WhatsApp number (at least 8 digits)." },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Server-side availability recheck for offered parcels
    if (propertyId !== null && Number.isFinite(propertyId)) {
      const propRow = db
        .prepare("SELECT id, title, publish_status FROM properties WHERE id = ?")
        .get(propertyId) as { id: number; title: string; publish_status: string } | undefined;

      if (!propRow) {
        return NextResponse.json({ error: "Selected property was not found." }, { status: 404 });
      }
      if (propRow.publish_status !== "published") {
        return NextResponse.json(
          {
            error: `"${propRow.title}" is currently ${propRow.publish_status} and cannot accept a new booking. Register destination interest instead.`,
          },
          { status: 409 }
        );
      }
    }

    const normalizedContact = (phone.replace(/\D/g, "") || email.toLowerCase()).trim();
    const dedupKey =
      String(body.dedupKey || "").trim() ||
      `${normalizedContact}:${intentType}:${destinationSlug}:${propertyId ?? 0}`;

    const existing = db
      .prepare(
        `SELECT * FROM inquiries
         WHERE dedup_key = ?
           AND datetime(created_at) >= datetime('now', '-10 minutes')
         ORDER BY id DESC LIMIT 1`
      )
      .get(dedupKey) as Record<string, unknown> | undefined;

    if (existing) {
      return NextResponse.json(
        {
          deduplicated: true,
          inquiry: {
            id: Number(existing.id),
            name: String(existing.name),
            email: String(existing.email),
            phone: String(existing.phone),
            destinationSlug: String(existing.destination_slug || ""),
            intentType: String(existing.intent_type || intentType),
            marketingConsent: Boolean(existing.marketing_consent),
            status: String(existing.status),
          },
        },
        { status: 200 }
      );
    }

    const leadScore = computeLeadScore({
      phone,
      investmentBudget,
      propertyId,
      preferredConfig,
      financingMode,
      message,
    });

    const res = db
      .prepare(
        `INSERT INTO inquiries (
          user_id, property_id, name, email, phone, city,
          investment_budget, investment_goal, financing_mode,
          preferred_config, visit_slot, message, status, lead_score,
          source_page, destination_slug, intent_type, marketing_consent, dedup_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user?.id ?? null,
        propertyId,
        name,
        email,
        phone,
        city,
        investmentBudget,
        investmentGoal,
        financingMode,
        preferredConfig,
        visitSlot,
        message || "Requesting curated land brief and live visit schedule.",
        "Scheduled",
        leadScore,
        sourcePage,
        destinationSlug,
        intentType,
        marketingConsent ? 1 : 0,
        dedupKey
      );

    return NextResponse.json(
      {
        deduplicated: false,
        inquiry: {
          id: Number(res.lastInsertRowid),
          name,
          email,
          phone,
          city,
          investmentBudget,
          investmentGoal,
          financingMode,
          preferredConfig,
          visitSlot,
          leadScore,
          sourcePage,
          destinationSlug,
          intentType,
          marketingConsent,
          status: "Scheduled",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
