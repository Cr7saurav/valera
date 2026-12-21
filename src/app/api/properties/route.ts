import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { LOCATION_HUBS, resolveDeveloperSlug } from "@/lib/builders";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ASSET_CLASSES, type AssetClass } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const includeUnpublished = searchParams.get("includeUnpublished") === "1";
    const user = includeUnpublished ? await getCurrentUser() : null;
    const isAdminPreview = includeUnpublished && user?.role === "admin";

    const assetClass = searchParams.get("assetClass");
    const city = searchParams.get("city");
    const developer = searchParams.get("developer");
    const locationHub = searchParams.get("locationHub");
    const minRoi = Number(searchParams.get("minRoi") || 0);
    const maxMinInvestment = Number(searchParams.get("maxMinInvestment") || 0);
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") || "irr_desc";

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!isAdminPreview) {
      conditions.push("publish_status = 'published'");
    }

    if (assetClass && assetClass !== "All") {
      conditions.push("asset_class = ?");
      params.push(assetClass);
    }
    if (city && city !== "All") {
      conditions.push("city = ?");
      params.push(city);
    }
    if (developer && developer !== "All") {
      conditions.push("developer_slug = ?");
      params.push(developer);
    }
    if (locationHub && locationHub !== "all") {
      const hub = LOCATION_HUBS.find((h) => h.slug === locationHub);
      if (hub && hub.cities.length > 0) {
        conditions.push(`city IN (${hub.cities.map(() => "?").join(", ")})`);
        params.push(...hub.cities);
      }
    }
    if (Number.isFinite(minRoi) && minRoi > 0) {
      conditions.push("target_irr >= ?");
      params.push(minRoi);
    }
    if (Number.isFinite(maxMinInvestment) && maxMinInvestment > 0) {
      conditions.push("min_investment_inr <= ?");
      params.push(maxMinInvestment);
    }
    if (featured === "true") {
      conditions.push("is_featured = 1");
    }
    if (q) {
      conditions.push(
        "(LOWER(title) LIKE ? OR LOWER(city) LIKE ? OR LOWER(state) LIKE ? OR LOWER(micro_market) LIKE ? OR LOWER(asset_class) LIKE ? OR LOWER(developer_name) LIKE ? OR LOWER(project_theme) LIKE ?)"
      );
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderClause = "ORDER BY target_irr DESC, is_featured DESC";
    if (sort === "yield_desc") {
      orderClause = "ORDER BY rental_yield_pct DESC, target_irr DESC";
    } else if (sort === "min_asc") {
      orderClause = "ORDER BY min_investment_inr ASC, target_irr DESC";
    } else if (sort === "valuation_desc") {
      orderClause = "ORDER BY total_valuation_inr DESC";
    }

    const rows = db
      .prepare(`SELECT * FROM properties ${whereClause} ${orderClause}`)
      .all(...params);
    const properties = rows.map(mapPropertyRow);

    const allRows = (
      isAdminPreview
        ? db.prepare("SELECT * FROM properties").all()
        : db.prepare("SELECT * FROM properties WHERE publish_status = 'published'").all()
    ).map(mapPropertyRow);
    const cities = Array.from(new Set(allRows.map((p) => p.city))).sort();
    const totalAumInr = allRows.reduce((acc, p) => acc + p.totalValuationInr, 0);
    const avgIrr =
      allRows.length > 0
        ? Number(
            (allRows.reduce((acc, p) => acc + p.targetIrr, 0) / allRows.length).toFixed(1)
          )
        : 0;

    const categoryCounts: Record<string, number> = {};
    for (const cls of ASSET_CLASSES) {
      categoryCounts[cls] = allRows.filter((p) => p.assetClass === cls).length;
    }

    const developerCounts: Record<string, number> = {};
    for (const p of allRows) {
      developerCounts[p.developerSlug] = (developerCounts[p.developerSlug] || 0) + 1;
    }

    const locationCounts: Record<string, number> = { all: allRows.length };
    for (const hub of LOCATION_HUBS) {
      if (hub.slug !== "all") {
        locationCounts[hub.slug] = allRows.filter((p) => hub.cities.includes(p.city)).length;
      }
    }

    return NextResponse.json({
      properties,
      meta: {
        totalMatching: properties.length,
        totalCatalog: allRows.length,
        totalAumInr,
        avgTargetIrr: avgIrr,
        cities,
        assetClasses: ASSET_CLASSES,
        categoryCounts,
        developerCounts,
        locationCounts,
      },
    });
  } catch (err) {
    console.error("GET /api/properties error:", err);
    return NextResponse.json({ error: "Failed to load properties" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const assetClass = String(body.assetClass || "") as AssetClass;
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const microMarket = String(body.microMarket || "").trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const areaDisplay = String(body.areaDisplay || "").trim();
    const totalValuationInr = Number(body.totalValuationInr);
    const minInvestmentInr = Number(body.minInvestmentInr);
    const rentalYieldPct = Number(body.rentalYieldPct || 0);
    const appreciationPct = Number(body.appreciationPct || 0);
    const holdingPeriodYears = Number(body.holdingPeriodYears || 5);
    const summary = String(body.summary || "").trim();
    const titleStatus = String(body.titleStatus || "Verified Title • Due Diligence Complete").trim();

    if (
      !title ||
      !ASSET_CLASSES.includes(assetClass) ||
      !city ||
      !state ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(totalValuationInr) ||
      !Number.isFinite(minInvestmentInr)
    ) {
      return NextResponse.json(
        { error: "Please provide valid property details, asset class, and coordinates." },
        { status: 400 }
      );
    }

    const targetIrr = Number((rentalYieldPct + appreciationPct).toFixed(1));
    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase}-${Date.now().toString(36)}`;

    const imageByClass: Record<AssetClass, string> = {
      Residential: "/images/residential.jpg",
      Plot: "/images/plot.jpg",
      "Agriculture Land": "/images/agriculture.jpg",
      Commercial: "/images/commercial.jpg",
      Warehouse: "/images/warehouse.jpg",
    };

    const highlights = Array.isArray(body.highlights) && body.highlights.length > 0
      ? body.highlights.map(String)
      : [
          `Target ${targetIrr}% blended annualized ROI`,
          "Institutional legal & title verification completed",
          "Geotagged site boundary & corridor growth telemetry",
        ];

    const developerName = String(body.developerName || "Valera Curated Asset");
    const developerSlug = String(body.developerSlug || resolveDeveloperSlug(developerName));
    const projectStatus = String(body.projectStatus || titleStatus);
    const projectTheme = String(body.projectTheme || `${assetClass} Growth Mandate`);

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO properties (
          slug, title, asset_class, city, state, micro_market,
          latitude, longitude, area_display, unit_label, entry_rate_inr,
          market_benchmark_inr, catalyst_tag, source_benchmark, nearby_projects_json,
          developer_name, developer_slug, project_status, project_theme,
          rera_or_approval_id, unit_configurations, all_in_charges_note,
          total_valuation_inr, min_investment_inr,
          target_irr, rental_yield_pct, appreciation_pct, holding_period_years,
          occupancy_pct, funded_pct, risk_tier, title_status, summary,
          highlights_json, image_url, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        assetClass,
        city,
        state,
        microMarket || city,
        latitude,
        longitude,
        areaDisplay || "Custom Parcel",
        String(body.unitLabel || "sq.ft"),
        Number(body.entryRateInr || 12000),
        Number(body.marketBenchmarkInr || 13500),
        String(body.catalystTag || "Corridor Expansion"),
        String(body.sourceBenchmark || "Valera Underwriting Desk"),
        JSON.stringify(Array.isArray(body.nearbyProjects) ? body.nearbyProjects : []),
        developerName,
        developerSlug,
        projectStatus,
        projectTheme,
        String(body.reraOrApprovalId || titleStatus),
        String(body.unitConfigurations || areaDisplay || "Standard Allocation"),
        String(body.allInChargesNote || "Standard Stamp Duty & Registry applies"),
        totalValuationInr,
        minInvestmentInr,
        targetIrr,
        rentalYieldPct,
        appreciationPct,
        holdingPeriodYears,
        Number(body.occupancyPct || 95),
        Number(body.fundedPct || 15),
        String(body.riskTier || "Value-Add"),
        titleStatus,
        summary || `${assetClass} investment opportunity located in ${microMarket || city}, ${state}.`,
        JSON.stringify(highlights),
        imageByClass[assetClass],
        0
      );

    const created = db
      .prepare("SELECT * FROM properties WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    return NextResponse.json(
      { property: created ? mapPropertyRow(created) : null },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/properties error:", err);
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
