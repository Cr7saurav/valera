import { NextRequest, NextResponse } from "next/server";
import { getDb, mapPropertyRow } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const db = getDb();
    const row = db
      .prepare("SELECT * FROM properties WHERE slug = ? OR id = ?")
      .get(slug, Number(slug) || -1);

    if (!row) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json({ property: mapPropertyRow(row) });
  } catch (err) {
    console.error("GET /api/properties/[slug] error:", err);
    return NextResponse.json({ error: "Failed to load property" }, { status: 500 });
  }
}
