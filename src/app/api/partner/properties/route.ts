import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { resolveDeveloperSlug } from "@/lib/builders";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ASSET_CLASSES, type AssetClass, type PropertyGalleryAngle } from "@/lib/types";

const PARTNER_ROLES = new Set(["broker", "owner", "admin"]);

function sanitizeGallery(raw: unknown): PropertyGalleryAngle[] {
  if (!Array.isArray(raw)) return [];
  const allowedAngles = new Set([
    "Frontage",
    "Aerial",
    "Approach Road",
    "Site Map",
    "Floor Plan",
    "Lobby / Interior",
  ]);
  const cleaned: PropertyGalleryAngle[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const url = String(obj.url || "").trim();
    if (!url) continue;
    const angle = allowedAngles.has(String(obj.angle))
      ? (String(obj.angle) as PropertyGalleryAngle["angle"])
      : "Frontage";
    cleaned.push({
      angle,
      url,
      caption: String(obj.caption || `${angle} view submitted by partner`).trim(),
      provenance: String(obj.provenance || "Partner / Owner Submission (Verification Pending)").trim(),
    });
  }
  return cleaned;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (!PARTNER_ROLES.has(user.role)) {
      return NextResponse.json(
        { error: "Broker, Property Owner, or Admin role required" },
        { status: 403 }
      );
    }

    const db = getDb();
    const rows =
      user.role === "admin"
        ? (db
            .prepare(
              "SELECT * FROM properties WHERE submitted_by_user_id IS NOT NULL ORDER BY id DESC"
            )
            .all() as Record<string, unknown>[])
        : (db
            .prepare("SELECT * FROM properties WHERE submitted_by_user_id = ? ORDER BY id DESC")
            .all(user.id) as Record<string, unknown>[]);

    return NextResponse.json({
      listings: rows.map(mapPropertyRow),
    });
  } catch (err) {
    console.error("GET /api/partner/properties error:", err);
    return NextResponse.json({ error: "Failed to load partner listings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (!PARTNER_ROLES.has(user.role)) {
      return NextResponse.json(
        { error: "Only Brokers, Property Owners, or Admins can submit listings." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const assetClass = String(body.assetClass || "Plot") as AssetClass;
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const microMarket = String(body.microMarket || "").trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const areaDisplay = String(body.areaDisplay || "").trim();
    const unitLabel = String(body.unitLabel || "sq.yd").trim();
    const minInvestmentInr = Number(body.minInvestmentInr);
    const totalValuationInr = Number(body.totalValuationInr || minInvestmentInr);
    const entryRateInr = Number(body.entryRateInr || 45000);
    const reraOrApprovalId = String(body.reraOrApprovalId || "Title & Authority Check Pending").trim();
    const titleStatus = String(body.titleStatus || "Submitted by Owner/Broker · Verification Pending").trim();
    const summary = String(body.summary || "").trim();
    const ownerOrBrokerOrg = String(body.ownerOrBrokerOrg || user.name).trim();
    const siteMapUrl = String(body.siteMapUrl || "").trim();
    const uncertaintyNote = String(
      body.uncertaintyNote ||
        "Partner submission under independent Luxmi & Raadha title, circle-rate, and approach-road review."
    ).trim();

    if (
      !title ||
      !ASSET_CLASSES.includes(assetClass) ||
      !city ||
      !state ||
      !microMarket ||
      !areaDisplay ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(minInvestmentInr) ||
      minInvestmentInr <= 0
    ) {
      return NextResponse.json(
        { error: "Please provide valid title, asset class, location, GPS coordinates, size, and asking price." },
        { status: 400 }
      );
    }

    const gallery = sanitizeGallery(body.gallery);
    const defaultImageByClass: Record<AssetClass, string> = {
      Residential: "/images/residential.jpg",
      Plot: "/images/luxmi-raadha-land-aerial.jpg",
      "Agriculture Land": "/images/luxmi-raadha-land-aerial.jpg",
      Commercial: "/images/sector150-commercial-aerial.jpg",
      Warehouse: "/images/warehouse.jpg",
    };
    const primaryImage =
      String(body.imageUrl || "").trim() || gallery[0]?.url || defaultImageByClass[assetClass];

    const nearbyProjects = Array.isArray(body.nearbyProjects)
      ? body.nearbyProjects.map((x: unknown) => String(x).trim()).filter(Boolean)
      : String(body.nearbyProjectsText || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase}-${Date.now().toString(36)}`;
    const publishStatus = user.role === "admin" ? "published" : "review";
    const todayIso = new Date().toISOString().slice(0, 10);

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO properties (
          slug, title, asset_class, city, state, micro_market, latitude, longitude,
          area_display, unit_label, entry_rate_inr, market_benchmark_inr, catalyst_tag,
          source_benchmark, nearby_projects_json, developer_name, developer_slug,
          project_status, project_theme, rera_or_approval_id, total_valuation_inr,
          min_investment_inr, target_irr, rental_yield_pct, appreciation_pct,
          holding_period_years, occupancy_pct, funded_pct, risk_tier, title_status,
          summary, highlights_json, image_url, is_featured, publish_status,
          checked_date, uncertainty_note, gallery_json, site_map_url,
          submitted_by_user_id, owner_or_broker_org
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        assetClass,
        city,
        state,
        microMarket,
        latitude,
        longitude,
        areaDisplay,
        unitLabel,
        entryRateInr,
        Math.round(entryRateInr * 1.08),
        String(body.catalystTag || "Partner Submitted Offering").trim(),
        `Partner Quoted (${ownerOrBrokerOrg} · ${todayIso})`,
        JSON.stringify(nearbyProjects),
        ownerOrBrokerOrg,
        resolveDeveloperSlug(ownerOrBrokerOrg),
        publishStatus === "published" ? "Verified Active" : "Under Review",
        String(body.projectTheme || "Partner-Listed Parcel").trim(),
        reraOrApprovalId,
        totalValuationInr,
        minInvestmentInr,
        Number(body.targetIrr || 11.5),
        Number(body.rentalYieldPct || 0),
        Number(body.appreciationPct || 11.5),
        Number(body.holdingPeriodYears || 3),
        0,
        0,
        "Core-Plus",
        titleStatus,
        summary || `${assetClass} offering in ${microMarket}, ${city} submitted via Partner Desk.`,
        JSON.stringify(
          nearbyProjects.length > 0
            ? nearbyProjects.map((n: string) => `Adjacent to ${n}`)
            : [`GPS Verified Anchor: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`]
        ),
        primaryImage,
        publishStatus,
        todayIso,
        uncertaintyNote,
        JSON.stringify(gallery),
        siteMapUrl,
        user.id,
        ownerOrBrokerOrg
      );

    const created = db
      .prepare("SELECT * FROM properties WHERE id = ?")
      .get(Number(res.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ listing: mapPropertyRow(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/partner/properties error:", err);
    return NextResponse.json({ error: "Failed to submit property listing" }, { status: 500 });
  }
}
