import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { evaluateStrictRoiContract, type StrictRoiInputs } from "@/lib/roiLabStrict";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const token = (searchParams.get("token") || "").trim();

    if (token) {
      const row = db
        .prepare("SELECT * FROM roi_scenarios WHERE share_token = ?")
        .get(token) as Record<string, unknown> | undefined;

      if (!row) {
        return NextResponse.json({ error: "Saved calculation not found" }, { status: 404 });
      }

      const inputs = JSON.parse(String(row.inputs_json)) as StrictRoiInputs;
      const savedResult = JSON.parse(String(row.result_json));
      const propertySlug = String(row.property_slug || "");
      const snapshotPrice =
        row.snapshot_asking_price_inr !== null ? Number(row.snapshot_asking_price_inr) : null;

      let currentPropertyPriceInr: number | null = null;
      let currentPublishStatus: string | null = null;
      let priceChangedSinceSave = false;

      if (propertySlug) {
        const propRow = db
          .prepare("SELECT min_investment_inr, publish_status FROM properties WHERE slug = ?")
          .get(propertySlug) as { min_investment_inr: number; publish_status: string } | undefined;
        if (propRow) {
          currentPropertyPriceInr = Number(propRow.min_investment_inr);
          currentPublishStatus = String(propRow.publish_status);
          if (snapshotPrice !== null && currentPropertyPriceInr !== snapshotPrice) {
            priceChangedSinceSave = true;
          }
        }
      }

      return NextResponse.json({
        scenario: {
          id: Number(row.id),
          shareToken: String(row.share_token),
          propertySlug,
          propertyTitle: String(row.property_title || ""),
          snapshotAskingPriceInr: snapshotPrice,
          currentPropertyPriceInr,
          currentPublishStatus,
          priceChangedSinceSave,
          inputs,
          result: savedResult,
          createdAt: String(row.created_at),
        },
      });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ scenarios: [] });
    }

    const rows = db
      .prepare(
        "SELECT id, share_token, property_slug, property_title, snapshot_asking_price_inr, created_at FROM roi_scenarios WHERE user_id = ? ORDER BY id DESC LIMIT 20"
      )
      .all(user.id) as Record<string, unknown>[];

    return NextResponse.json({
      scenarios: rows.map((r) => ({
        id: Number(r.id),
        shareToken: String(r.share_token),
        propertySlug: String(r.property_slug || ""),
        propertyTitle: String(r.property_title || ""),
        snapshotAskingPriceInr:
          r.snapshot_asking_price_inr !== null ? Number(r.snapshot_asking_price_inr) : null,
        createdAt: String(r.created_at),
      })),
    });
  } catch (err) {
    console.error("GET /api/roi-scenarios error:", err);
    return NextResponse.json({ error: "Failed to load scenario" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const inputs = body.inputs as StrictRoiInputs | undefined;
    if (!inputs || typeof inputs !== "object") {
      return NextResponse.json({ error: "Scenario inputs are required" }, { status: 400 });
    }

    const computed = evaluateStrictRoiContract(inputs);
    const propertySlug = String(body.propertySlug || "").trim();
    const db = getDb();

    let propertyId: number | null = null;
    let propertyTitle = String(body.propertyTitle || "").trim();
    let snapshotAskingPriceInr: number | null =
      body.snapshotAskingPriceInr !== undefined && body.snapshotAskingPriceInr !== null
        ? Number(body.snapshotAskingPriceInr)
        : null;

    if (propertySlug) {
      const propRow = db
        .prepare("SELECT id, title, min_investment_inr FROM properties WHERE slug = ?")
        .get(propertySlug) as { id: number; title: string; min_investment_inr: number } | undefined;
      if (propRow) {
        propertyId = propRow.id;
        if (!propertyTitle) propertyTitle = propRow.title;
        if (snapshotAskingPriceInr === null) {
          snapshotAskingPriceInr = Number(propRow.min_investment_inr);
        }
      }
    }

    const shareToken = `lr-${crypto.randomBytes(5).toString("hex")}`;
    const res = db
      .prepare(
        `INSERT INTO roi_scenarios (
          share_token, user_id, property_id, property_slug, property_title,
          snapshot_asking_price_inr, inputs_json, result_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        shareToken,
        user?.id ?? null,
        propertyId,
        propertySlug,
        propertyTitle,
        snapshotAskingPriceInr,
        JSON.stringify(inputs),
        JSON.stringify(computed)
      );

    return NextResponse.json(
      {
        id: Number(res.lastInsertRowid),
        shareToken,
        scenario: {
          id: Number(res.lastInsertRowid),
          shareToken,
          propertySlug,
          propertyTitle,
          snapshotAskingPriceInr,
          inputs,
          result: computed,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/roi-scenarios error:", err);
    return NextResponse.json({ error: "Failed to save ROI scenario" }, { status: 500 });
  }
}
