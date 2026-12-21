import crypto from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";
import { evaluatePrivateCandidates } from "@/lib/privateRanking";
import { PrivateBriefWorkspace } from "@/components/private/PrivateBriefWorkspace";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shared Private Brief | The House of Luxmi & Raadha",
  robots: { index: false, follow: false },
};

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export default async function PrivateBriefByIdPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  if (!isPrivateBriefEnabled()) {
    notFound();
  }

  const { id } = await params;
  const { token } = await searchParams;
  ensurePrivateSeeded();
  const db = getDb();

  const row = db
    .prepare("SELECT * FROM private_briefs WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!row) {
    notFound();
  }

  const isRevoked = Boolean(row.revoked_at);
  const isExpired = new Date(String(row.expires_at)).getTime() < Date.now();
  const isValidToken =
    Boolean(token) && hashToken(String(token)) === String(row.access_token_hash);

  if (isRevoked || isExpired || !isValidToken) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] px-4 py-16 text-[#111815]">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#111815]/15 bg-white p-6 shadow-sm">
          <Lock className="h-6 w-6 text-rose-700" />
          <h1 className="mt-3 text-xl font-bold">
            {isRevoked
              ? "Private Brief Link Revoked"
              : isExpired
                ? "Private Brief Link Expired"
                : "Access Token Required or Invalid"}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#4A5A53]">
            {isRevoked
              ? "The creator of this ₹4 Cr+ decision brief revoked this share token."
              : isExpired
                ? "This temporary brief link has passed its expiry date."
                : "Supply a valid revocable share token (?token=...) or start an anonymous brief on /private."}
          </p>
          <div className="mt-4 flex gap-3">
            <Link
              href="/private"
              className="rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white"
            >
              Open New Private Brief
            </Link>
            <Link
              href="/explore"
              className="rounded-xl border border-[#111815]/20 px-4 py-2 text-xs font-semibold"
            >
              Public Explorer
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

  const constraints: PrivateBuyerConstraints = {
    personaMode:
      row.persona_mode === "owner_occupier" ? "owner_occupier" : "investor",
    goal: (String(row.goal) as PrivateBuyerConstraints["goal"]) || "combination",
    allInBudgetPaise: Number(row.all_in_budget_paise),
    cashAvailablePaise: Number(row.cash_available_paise),
    emiCeilingPaise: Number(row.emi_ceiling_paise),
    holdingMonths: Number(row.holding_months),
    possessionDeadline: String(row.possession_deadline),
    preferredLocation: String(row.preferred_location),
    nonNegotiables: JSON.parse(String(row.non_negotiables_json || "[]")),
    exitFlexibility:
      (String(row.exit_flexibility) as PrivateBuyerConstraints["exitFlexibility"]) ||
      "liquid_resale_needed",
    targetXirrPct: Number(row.target_xirr_pct),
    opportunityCostPct: Number(row.opportunity_cost_pct),
    weights: JSON.parse(String(row.weights_json || "{}")),
  };

  let assumptions: Record<string, unknown> = {};
  try {
    assumptions = JSON.parse(String(row.assumptions_json || "{}"));
  } catch {
    assumptions = {};
  }

  const evaluated = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims,
    constraints,
    financingMode:
      (assumptions.financingMode as "buyer_loan" | "all_cash" | "staged_plan") ||
      "buyer_loan",
    loanLtvPct: Number(assumptions.loanLtvPct ?? 60),
    annualInterestPct: Number(assumptions.annualInterestPct ?? 8.5),
    tenureMonths: Number(assumptions.tenureMonths ?? 240),
    assumedGrowthPct: Number(assumptions.assumedGrowthPct ?? 6.0),
  });

  const questions = db
    .prepare("SELECT * FROM question_log WHERE brief_id = ? ORDER BY id DESC")
    .all(id)
    .map((q) => ({
      id: Number(q.id),
      property_slug: String(q.property_slug),
      question_text: String(q.question_text),
      answer_text: String(q.answer_text),
      citations_json: String(q.citations_json || "[]"),
      resolution_status: String(q.resolution_status),
      owner: String(q.owner),
      due_date: String(q.due_date || ""),
    }));

  const coverageSummary = {
    total: coverageRows.length,
    reviewed: coverageRows.filter((c) => c.reviewStatus === "reviewed").length,
    pending: coverageRows.filter((c) => c.reviewStatus === "pending").length,
    blocked: coverageRows.filter((c) => c.reviewStatus === "blocked").length,
  };

  return (
    <PrivateBriefWorkspace
      initialBriefId={id}
      initialToken={String(token)}
      initialData={{
        constraints,
        coverageSummary,
        coverageRegister: coverageRows,
        claims,
        questions,
        ...evaluated,
      }}
    />
  );
}
