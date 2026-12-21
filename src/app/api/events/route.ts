import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const ALLOWED_EVENTS = new Set([
  "destination_selected",
  "offer_viewed",
  "roi_run",
  "interest_saved",
  "visit_requested",
]);

function stripPii(meta: Record<string, unknown>): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    const lower = key.toLowerCase();
    if (
      lower.includes("email") ||
      lower.includes("phone") ||
      lower.includes("mobile") ||
      lower.includes("name") ||
      lower.includes("password") ||
      lower.includes("token")
    ) {
      continue;
    }
    safe[key] = value;
  }
  return safe;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventName = String(body.eventName || "").trim();
    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ error: "Unsupported event name" }, { status: 400 });
    }

    const destinationSlug = String(body.destinationSlug || "").trim().slice(0, 80);
    const propertySlug = String(body.propertySlug || "").trim().slice(0, 120);
    const assetClass = String(body.assetClass || "").trim().slice(0, 40);
    const sourcePage = String(body.sourcePage || "").trim().slice(0, 80);
    const rawMeta =
      body.meta && typeof body.meta === "object" && !Array.isArray(body.meta)
        ? (body.meta as Record<string, unknown>)
        : {};
    const safeMeta = stripPii(rawMeta);

    const db = getDb();
    db.prepare(
      `INSERT INTO funnel_events (
        event_name, destination_slug, property_slug, asset_class, source_page, meta_json
      ) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      eventName,
      destinationSlug,
      propertySlug,
      assetClass,
      sourcePage,
      JSON.stringify(safeMeta)
    );

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/events error:", err);
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}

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
    const counts = db
      .prepare(
        `SELECT event_name, COUNT(*) as total
         FROM funnel_events
         GROUP BY event_name
         ORDER BY total DESC`
      )
      .all() as { event_name: string; total: number }[];

    const topDestinations = db
      .prepare(
        `SELECT destination_slug, COUNT(*) as total
         FROM funnel_events
         WHERE destination_slug != ''
         GROUP BY destination_slug
         ORDER BY total DESC
         LIMIT 10`
      )
      .all() as { destination_slug: string; total: number }[];

    return NextResponse.json({ counts, topDestinations });
  } catch (err) {
    console.error("GET /api/events error:", err);
    return NextResponse.json({ error: "Failed to load funnel telemetry" }, { status: 500 });
  }
}
