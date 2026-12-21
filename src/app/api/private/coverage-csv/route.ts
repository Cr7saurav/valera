import { NextResponse } from "next/server";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  ensurePrivateSeeded();
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM coverage_register ORDER BY property_id ASC")
    .all() as Record<string, unknown>[];

  const headers = [
    "entity_id",
    "property_id",
    "slug",
    "marketing_name",
    "legal_developer",
    "phase_label",
    "registration_id",
    "plot_or_parcel",
    "district",
    "tower_range",
    "unit_range",
    "asset_class",
    "review_status",
    "status_reason",
    "parcel_verification_status",
    "crs_code",
    "alignment_residual_m",
    "footprint_rights",
    "source_date",
    "reviewer",
    "version",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(",")),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="valera-coverage-register.csv"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
