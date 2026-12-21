import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";
import { solveMaxFeasibleOffer } from "@/lib/privateFinance";
import { evaluatePrivateCandidates } from "@/lib/privateRanking";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";

function loadCatalogAndCoverage() {
  ensurePrivateSeeded();
  const db = getDb();
  const properties = db
    .prepare("SELECT * FROM properties ORDER BY id ASC")
    .all()
    .map(mapPropertyRow);

  const coverageRows = db
    .prepare("SELECT * FROM coverage_register ORDER BY property_id ASC")
    .all()
    .map((r) => ({
      entityId: String(r.entity_id),
      propertyId: Number(r.property_id),
      slug: String(r.slug),
      marketingName: String(r.marketing_name),
      legalDeveloper: String(r.legal_developer),
      phaseLabel: String(r.phase_label),
      registrationId: String(r.registration_id),
      plotOrParcel: String(r.plot_or_parcel),
      district: String(r.district),
      towerRange: String(r.tower_range),
      unitRange: String(r.unit_range),
      assetClass: String(r.asset_class),
      reviewStatus: String(r.review_status) as CoverageRegisterRecord["reviewStatus"],
      statusReason: String(r.status_reason),
      parcelVerificationStatus: String(
        r.parcel_verification_status
      ) as CoverageRegisterRecord["parcelVerificationStatus"],
      crsCode: String(r.crs_code || "EPSG:4326"),
      alignmentResidualM:
        r.alignment_residual_m !== null ? Number(r.alignment_residual_m) : null,
      footprintRights: String(r.footprint_rights),
      sourceDate: String(r.source_date),
      reviewer: String(r.reviewer),
      version: Number(r.version || 1),
    }));

  const claims = db
    .prepare("SELECT * FROM evidence_claims ORDER BY id ASC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      entityId: String(r.entity_id),
      fieldName: String(r.field_name),
      valueText: String(r.value_text),
      unit: String(r.unit || ""),
      areaBasis: String(r.area_basis || ""),
      sourceUrl: String(r.source_url),
      docId: String(r.doc_id || ""),
      pageSection: String(r.page_section || ""),
      publisher: String(r.publisher),
      observationDate: String(r.observation_date),
      retrievalDate: String(r.retrieval_date),
      geography: String(r.geography),
      validityNote: String(r.validity_note),
      usageRights: String(r.usage_rights),
      reviewer: String(r.reviewer),
      conflictsText: String(r.conflicts_text || ""),
      claimType: String(r.claim_type) as EvidenceClaimRecord["claimType"],
      status: String(r.status) as EvidenceClaimRecord["status"],
      formulaVersion: String(r.formula_version || ""),
      inputsJson: String(r.inputs_json || "{}"),
      version: Number(r.version || 1),
    }));

  const counts = {
    total: coverageRows.length,
    reviewed: coverageRows.filter((c) => c.reviewStatus === "reviewed").length,
    pending: coverageRows.filter((c) => c.reviewStatus === "pending").length,
    blocked: coverageRows.filter((c) => c.reviewStatus === "blocked").length,
  };

  return { properties, coverageRows, claims, counts };
}

const DEFAULT_CONSTRAINTS: PrivateBuyerConstraints = {
  personaMode: "investor",
  goal: "combination",
  allInBudgetPaise: 4_75_00_000 * 100, // ₹4.75 Cr all-in
  cashAvailablePaise: 2_30_00_000 * 100, // ₹2.30 Cr cash
  emiCeilingPaise: 2_60_000 * 100, // ₹2.60 L/mo
  holdingMonths: 24,
  possessionDeadline: "2028-12-31",
  preferredLocation: "Noida",
  nonNegotiables: ["RERA Registered", "Clear Registry Path"],
  exitFlexibility: "liquid_resale_needed",
  targetXirrPct: 12.0,
  opportunityCostPct: 7.5,
  weights: {
    downsideProtection: 0.3,
    liquidity: 0.25,
    income: 0.15,
    entryValue: 0.15,
    locationCommute: 0.15,
  },
};

export async function GET(req: NextRequest) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { properties, coverageRows, claims, counts } = loadCatalogAndCoverage();
  const { searchParams } = new URL(req.url);
  const location = searchParams.get("location") || "Noida";

  const constraints: PrivateBuyerConstraints = {
    ...DEFAULT_CONSTRAINTS,
    preferredLocation: location,
  };

  const evaluated = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims,
    constraints,
  });

  return NextResponse.json({
    constraints,
    coverageSummary: counts,
    coverageRegister: coverageRows,
    claims,
    ...evaluated,
  });
}

export async function POST(req: NextRequest) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const body = await req.json();
    const { properties, coverageRows, claims, counts } = loadCatalogAndCoverage();

    const constraints: PrivateBuyerConstraints = {
      personaMode:
        body.personaMode === "owner_occupier" ? "owner_occupier" : "investor",
      goal: body.goal || "combination",
      allInBudgetPaise: Math.max(
        1_00_00_000 * 100,
        Number(body.allInBudgetPaise || DEFAULT_CONSTRAINTS.allInBudgetPaise)
      ),
      cashAvailablePaise: Math.max(
        10_00_000 * 100,
        Number(body.cashAvailablePaise || DEFAULT_CONSTRAINTS.cashAvailablePaise)
      ),
      emiCeilingPaise: Math.max(
        0,
        Number(body.emiCeilingPaise ?? DEFAULT_CONSTRAINTS.emiCeilingPaise)
      ),
      holdingMonths: Math.max(
        6,
        Math.min(120, Number(body.holdingMonths || 24))
      ),
      possessionDeadline: String(body.possessionDeadline || "2028-12-31"),
      preferredLocation: String(body.preferredLocation || "Noida"),
      nonNegotiables: Array.isArray(body.nonNegotiables)
        ? body.nonNegotiables.map(String)
        : DEFAULT_CONSTRAINTS.nonNegotiables,
      exitFlexibility: body.exitFlexibility || "liquid_resale_needed",
      targetXirrPct: Number(body.targetXirrPct ?? 12.0),
      opportunityCostPct: Number(body.opportunityCostPct ?? 7.5),
      weights: body.weights || DEFAULT_CONSTRAINTS.weights,
    };

    const financingMode = body.financingMode || "buyer_loan";
    const loanLtvPct = Number(body.loanLtvPct ?? 60);
    const annualInterestPct = Number(body.annualInterestPct ?? 8.5);
    const tenureMonths = Number(body.tenureMonths ?? 240);
    const assumedGrowthPct = Number(body.assumedGrowthPct ?? 6.0);

    const evaluated = evaluatePrivateCandidates({
      properties,
      coverageRows,
      claims,
      constraints,
      financingMode,
      loanLtvPct,
      annualInterestPct,
      tenureMonths,
      assumedGrowthPct,
    });

    // Optional Max Feasible Offer solver for top candidate
    let maxOfferResult: { maxFeasibleOfferPaise: number | null; explanation: string } | null =
      null;
    const topCand = evaluated.shortlist[0];
    if (topCand && body.solveMaxOffer) {
      maxOfferResult = solveMaxFeasibleOffer({
        startDateIso: "2026-12-19",
        templateCosts: topCand.costs,
        ltvRatio: financingMode === "all_cash" ? 0 : loanLtvPct / 100,
        nominalAnnualRatePct: annualInterestPct,
        tenureMonths,
        possessionMonth: 12,
        leaseCommencementMonth: 14,
        monthlyGrossRentPaise: 0,
        vacancyPct: 10,
        horizonMonths: constraints.holdingMonths,
        assumedExitGrowthAnnualPct: assumedGrowthPct,
        cashAvailablePaise: constraints.cashAvailablePaise,
        emiCeilingPaise: constraints.emiCeilingPaise,
        targetXirrPct: constraints.targetXirrPct,
      });
    }

    // Optional persistent revocable brief creation
    let savedBrief: { id: string; token: string; shareUrl: string } | null = null;
    const db = getDb();
    if (body.saveBrief) {
      const briefId = `brief-${crypto.randomBytes(4).toString("hex")}`;
      const rawToken = crypto.randomBytes(16).toString("base64url");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();

      db.prepare(`
        INSERT INTO private_briefs (
          id, access_token_hash, expires_at, persona_mode, goal,
          all_in_budget_paise, cash_available_paise, emi_ceiling_paise,
          holding_months, possession_deadline, preferred_location,
          non_negotiables_json, exit_flexibility, target_xirr_pct,
          opportunity_cost_pct, weights_json, assumptions_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        briefId,
        tokenHash,
        expiresAt,
        constraints.personaMode,
        constraints.goal,
        constraints.allInBudgetPaise,
        constraints.cashAvailablePaise,
        constraints.emiCeilingPaise,
        constraints.holdingMonths,
        constraints.possessionDeadline,
        constraints.preferredLocation,
        JSON.stringify(constraints.nonNegotiables),
        constraints.exitFlexibility,
        constraints.targetXirrPct,
        constraints.opportunityCostPct,
        JSON.stringify(constraints.weights),
        JSON.stringify({
          financingMode,
          loanLtvPct,
          annualInterestPct,
          tenureMonths,
          assumedGrowthPct,
        })
      );

      savedBrief = {
        id: briefId,
        token: rawToken,
        shareUrl: `/private/brief/${briefId}?token=${rawToken}`,
      };
    }

    // Non-PII evaluation telemetry for investor vs owner-occupier hypothesis tracking
    if (body.logEvent) {
      db.prepare(
        `INSERT INTO private_telemetry (brief_id, persona_mode, event_type, duration_ms, metadata_json)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        savedBrief?.id || null,
        constraints.personaMode,
        String(body.logEvent),
        Number(body.durationMs || 0),
        JSON.stringify({
          shortlistCount: evaluated.shortlist.length,
          passedCount: evaluated.passed.length,
          location: constraints.preferredLocation,
        })
      );
    }

    return NextResponse.json({
      constraints,
      coverageSummary: counts,
      claims,
      maxOfferResult,
      savedBrief,
      ...evaluated,
    });
  } catch (err) {
    console.error("POST /api/private/evaluate error:", err);
    return NextResponse.json({ error: "Evaluation failed" }, { status: 500 });
  }
}
