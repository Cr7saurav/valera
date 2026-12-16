import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, mapPropertyRow } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ propertyIds: [], items: [] });
    }

    const db = getDb();
    const rows = db
      .prepare(
        `SELECT p.* FROM watchlist w
         JOIN properties p ON w.property_id = p.id
         WHERE w.user_id = ?
         ORDER BY w.created_at DESC`
      )
      .all(user.id);

    const items = rows.map(mapPropertyRow);
    return NextResponse.json({
      propertyIds: items.map((i) => i.id),
      items,
    });
  } catch (err) {
    console.error("GET /api/watchlist error:", err);
    return NextResponse.json({ error: "Failed to load watchlist" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to save properties to your watchlist." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const propertyId = Number(body.propertyId);
    if (!Number.isFinite(propertyId)) {
      return NextResponse.json({ error: "Invalid propertyId" }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT 1 FROM watchlist WHERE user_id = ? AND property_id = ?")
      .get(user.id, propertyId);

    if (existing) {
      db.prepare("DELETE FROM watchlist WHERE user_id = ? AND property_id = ?").run(
        user.id,
        propertyId
      );
      return NextResponse.json({ saved: false, propertyId });
    } else {
      db.prepare("INSERT INTO watchlist (user_id, property_id) VALUES (?, ?)").run(
        user.id,
        propertyId
      );
      return NextResponse.json({ saved: true, propertyId });
    }
  } catch (err) {
    console.error("POST /api/watchlist error:", err);
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
  }
}
