import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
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
      .get(slug, Number(slug) || -1) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const mapped = mapPropertyRow(row);
    if (mapped.publishStatus && mapped.publishStatus !== "published") {
      const user = await getCurrentUser();
      if (user?.role !== "admin") {
        return NextResponse.json(
          {
            unavailable: true,
            publishStatus: mapped.publishStatus,
            title: mapped.title,
            slug: mapped.slug,
            error: "This parcel is currently unavailable or withdrawn from active offers.",
          },
          { status: 410 }
        );
      }
    }

    return NextResponse.json({ property: mapped });
  } catch (err) {
    console.error("GET /api/properties/[slug] error:", err);
    return NextResponse.json({ error: "Failed to load property" }, { status: 500 });
  }
}
