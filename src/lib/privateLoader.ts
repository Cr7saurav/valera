import { getDb, mapPropertyRow } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";
import { evaluatePrivateCandidates } from "@/lib/privateRanking";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";

/**
 * Loads the initial ₹4 Cr+ Private Decision Brief state from SQLite,
 * computing candidate evaluations and coverage summary metrics.
 */
export function loadInitialPrivateBriefData() {
  ensurePrivateSeeded();
  const db = getDb();

  const properties = db
    .prepare("SELECT * FROM properties ORDER BY id ASC")
    .all()
    .map(mapPropertyRow);

  const coverageRows: CoverageRegisterRecord[] = db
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

  const claims: EvidenceClaimRecord[] = db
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

  const constraints: PrivateBuyerConstraints = {
    personaMode: "investor",
    goal: "combination",
    allInBudgetPaise: 4_75_00_000 * 100,
    cashAvailablePaise: 2_30_00_000 * 100,
    emiCeilingPaise: 2_60_000 * 100,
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

  const evaluated = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims,
    constraints,
  });

  const coverageSummary = {
    total: coverageRows.length,
    reviewed: coverageRows.filter((c) => c.reviewStatus === "reviewed").length,
    pending: coverageRows.filter((c) => c.reviewStatus === "pending").length,
    blocked: coverageRows.filter((c) => c.reviewStatus === "blocked").length,
  };

  return {
    constraints,
    coverageSummary,
    coverageRegister: coverageRows,
    claims,
    ...evaluated,
  };
}
