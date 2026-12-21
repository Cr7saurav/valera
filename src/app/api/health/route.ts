import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const row = db.prepare("SELECT COUNT(*) as cnt FROM properties").get() as
      | { cnt: number }
      | undefined;
    return NextResponse.json({
      status: "ok",
      db: "connected",
      propertiesCount: row?.cnt ?? 0,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
