import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, mapDestinationRow } from "@/lib/db";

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
      .prepare("SELECT * FROM destinations ORDER BY is_primary_origin DESC, name ASC")
      .all() as Record<string, unknown>[];

    const interestCounts = db
      .prepare(
        `SELECT destination_slug, COUNT(*) as cnt
         FROM inquiries
         WHERE destination_slug != ''
         GROUP BY destination_slug`
      )
      .all() as { destination_slug: string; cnt: number }[];
    const countMap = new Map(interestCounts.map((r) => [r.destination_slug, Number(r.cnt)]));

    return NextResponse.json({
      destinations: rows.map((row) => ({
        ...mapDestinationRow(row),
        publishStatus: String(row.publish_status || "published"),
        interestCount: countMap.get(String(row.slug)) || 0,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/destinations error:", err);
    return NextResponse.json({ error: "Failed to load destinations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const state = String(body.state || "").trim();
    const slugInput = String(body.slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!name || !state || !slugInput) {
      return NextResponse.json(
        { error: "Destination name, state, and slug are required." },
        { status: 400 }
      );
    }

    const collections = Array.isArray(body.collections)
      ? body.collections.map(String)
      : ["spiritual-wealth"];
    const aliases = Array.isArray(body.aliases) && body.aliases.length > 0
      ? body.aliases.map(String)
      : [name.toLowerCase(), `${name.toLowerCase()} ${state.toLowerCase()}`];
    const headline = String(body.headline || `${name}, ${state}`).trim();
    const storyLead = String(body.storyLead || "").trim();
    const approachAndAccessNote = String(body.approachAndAccessNote || "").trim();
    const planningAndRestrictionsNote = String(body.planningAndRestrictionsNote || "").trim();
    const latitude = Number(body.latitude || 25.3708);
    const longitude = Number(body.longitude || 86.4734);
    const heroImage = body.heroImage ? String(body.heroImage).trim() : null;
    const heroCaption = String(
      body.heroCaption || (heroImage ? `${name}, ${state}` : "Verified destination photograph awaited.")
    ).trim();
    const publishStatus = body.publishStatus === "draft" ? "draft" : "published";

    const db = getDb();
    db.prepare(
      `INSERT INTO destinations (
        slug, name, state, collections_json, aliases_json, headline, story_lead,
        cultural_sources_json, approach_note, planning_note, latitude, longitude,
        hero_image, hero_caption, is_primary_origin, publish_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, ?, ?, ?, 0, ?)
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        state = excluded.state,
        collections_json = excluded.collections_json,
        aliases_json = excluded.aliases_json,
        headline = excluded.headline,
        story_lead = excluded.story_lead,
        approach_note = excluded.approach_note,
        planning_note = excluded.planning_note,
        latitude = excluded.latitude,
        longitude = excluded.longitude,
        hero_image = excluded.hero_image,
        hero_caption = excluded.hero_caption,
        publish_status = excluded.publish_status`
    ).run(
      slugInput,
      name,
      state,
      JSON.stringify(collections),
      JSON.stringify(aliases),
      headline,
      storyLead,
      approachAndAccessNote,
      planningAndRestrictionsNote,
      Number.isFinite(latitude) ? latitude : 25.3708,
      Number.isFinite(longitude) ? longitude : 86.4734,
      heroImage,
      heroCaption,
      publishStatus
    );

    const saved = db
      .prepare("SELECT * FROM destinations WHERE slug = ?")
      .get(slugInput) as Record<string, unknown>;

    return NextResponse.json({ destination: mapDestinationRow(saved) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/destinations error:", err);
    return NextResponse.json({ error: "Failed to save destination" }, { status: 500 });
  }
}
