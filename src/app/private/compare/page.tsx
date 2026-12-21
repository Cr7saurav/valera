import Link from "next/link";
import { notFound } from "next/navigation";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";
import { evaluatePrivateCandidates } from "@/lib/privateRanking";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Compare ₹4 Cr+ Options | Luxmi Raadha Private",
  robots: { index: false, follow: false },
};

function fmtCr(paise: number): string {
  return `₹${(paise / 1e9).toFixed(2)} Cr`;
}

function fmtRs(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export default function PrivateComparePage() {
  if (!isPrivateBriefEnabled()) {
    notFound();
  }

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

  const constraints: PrivateBuyerConstraints = {
    personaMode: "investor",
    goal: "combination",
    allInBudgetPaise: 5_75_00_000 * 100,
    cashAvailablePaise: 2_80_00_000 * 100,
    emiCeilingPaise: 3_10_000 * 100,
    holdingMonths: 24,
    possessionDeadline: "2028-12-31",
    preferredLocation: "Noida",
    nonNegotiables: ["RERA Registered"],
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

  const { ranked } = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims,
    constraints,
  });

  const candidates = ranked.filter((r) => r.property.city === "Noida").slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#111815]">
      <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/private" className="text-xs font-semibold text-[#047857] hover:underline">
              ← Back to 60-Second Private Brief
            </Link>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#111815] sm:text-3xl">
              Side-by-Side ₹4 Cr+ Noida Trade-Off Matrix
            </h1>
            <p className="text-xs text-[#4A5A53]">
              60% LTV, 8.5% nominal p.a., 240 months, Month 24 exit comparison (pre-tax). Missing evidence forces Investigate status.
            </p>
          </div>
          <a
            href="/api/private/coverage-csv"
            className="rounded-xl border border-[#111815]/20 bg-white px-4 py-2 text-xs font-semibold text-[#111815] hover:bg-[#EFECE5]"
          >
            Download 40-Project Coverage CSV
          </a>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#111815]/12 bg-white shadow-sm">
          <table className="num-tabular w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#111815]/12 bg-[#F9F8F5] text-[10px] uppercase text-[#52625B]">
                <th className="p-3.5">Project &amp; Unit</th>
                <th className="p-3.5">Verdict &amp; Parcel</th>
                <th className="p-3.5">Agreement Price</th>
                <th className="p-3.5">Cash Today</th>
                <th className="p-3.5">Monthly EMI</th>
                <th className="p-3.5">M24 Break-Even</th>
                <th className="p-3.5">Req. Growth</th>
                <th className="p-3.5">Main Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111815]/10">
              {candidates.map((c) => (
                <tr key={c.property.slug} className="hover:bg-[#F9F8F5]">
                  <td className="p-3.5">
                    <Link
                      href={`/properties/${c.property.slug}`}
                      className="font-bold text-[#111815] hover:text-[#047857]"
                    >
                      {c.property.title.split("—")[0].trim()}
                    </Link>
                    <div className="text-[11px] text-[#52625B]">{c.unitLabel}</div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${
                        c.verdict === "Shortlist"
                          ? "bg-[#047857]"
                          : c.verdict === "Investigate"
                            ? "bg-[#8C6211]"
                            : "bg-rose-700"
                      }`}
                    >
                      {c.verdict}
                    </span>
                    <div className="mt-0.5 text-[10px] text-[#52625B]">
                      {c.coverage.parcelVerificationStatus}
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold">{fmtCr(c.agreementPricePaise)}</td>
                  <td className="p-3.5 font-semibold">{fmtCr(c.finance.exitSummary.cashTodayPaise)}</td>
                  <td className="p-3.5">{fmtRs(c.finance.firstMonthEmiPaise)}</td>
                  <td className="p-3.5 font-bold text-[#047857]">
                    {fmtCr(c.finance.breakEven.leveredBreakEvenSalePaise)}
                  </td>
                  <td className="p-3.5 font-bold text-[#8C6211]">
                    {c.finance.breakEven.requiredAnnualPriceGrowthPct}%/yr
                  </td>
                  <td className="max-w-xs p-3.5 text-[11px] text-[#4A5A53]">
                    {c.mainDownsideEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
