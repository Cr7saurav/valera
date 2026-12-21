import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { isPrivateBriefEnabled } = await jiti.import("../src/lib/featureFlags.ts");
const { getDb, mapPropertyRow } = await jiti.import("../src/lib/db.ts");
const { ensurePrivateSeeded } = await jiti.import("../src/lib/privateSeed.ts");
const { evaluatePrivateCandidates } = await jiti.import("../src/lib/privateRanking.ts");

test("Default feature flag restores prior behavior when unset or false", () => {
  const prev1 = process.env.VALERA_PRIVATE_BRIEF;
  const prev2 = process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF;
  delete process.env.VALERA_PRIVATE_BRIEF;
  delete process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF;
  assert.equal(isPrivateBriefEnabled(), false);

  process.env.VALERA_PRIVATE_BRIEF = "false";
  assert.equal(isPrivateBriefEnabled(), false);

  process.env.VALERA_PRIVATE_BRIEF = "true";
  assert.equal(isPrivateBriefEnabled(), true);

  if (prev1 !== undefined) process.env.VALERA_PRIVATE_BRIEF = prev1;
  else delete process.env.VALERA_PRIVATE_BRIEF;
  if (prev2 !== undefined) process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF = prev2;
  else delete process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF;
});

test("Coverage register reconciles total = reviewed + pending + blocked across all 40 properties", () => {
  ensurePrivateSeeded();
  const db = getDb();
  const propCount = db.prepare("SELECT COUNT(*) as cnt FROM properties").get().cnt;
  const covRows = db.prepare("SELECT * FROM coverage_register").all();
  assert.equal(covRows.length, propCount);
  assert.equal(propCount, 40);

  const reviewed = covRows.filter((r) => r.review_status === "reviewed").length;
  const pending = covRows.filter((r) => r.review_status === "pending").length;
  const blocked = covRows.filter((r) => r.review_status === "blocked").length;
  assert.equal(reviewed + pending + blocked, covRows.length);

  // Pilot Prateek Canary must be reviewed with UPRERAPRJ591510
  const canary = covRows.find((r) => r.slug === "prateek-canary-sector-150-noida");
  assert.ok(canary);
  assert.equal(canary.review_status, "reviewed");
  assert.ok(canary.registration_id.includes("UPRERAPRJ591510"));
  assert.equal(canary.parcel_verification_status, "verified");
});

test("Validation gates suppress forecasts (<15 deeds) and route pending records to Investigate / incompatible to Pass", () => {
  ensurePrivateSeeded();
  const db = getDb();
  const properties = db.prepare("SELECT * FROM properties ORDER BY id ASC").all().map(mapPropertyRow);
  const coverageRows = db.prepare("SELECT * FROM coverage_register ORDER BY property_id ASC").all().map((r) => ({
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
    reviewStatus: String(r.review_status),
    statusReason: String(r.status_reason),
    parcelVerificationStatus: String(r.parcel_verification_status),
    crsCode: String(r.crs_code),
    alignmentResidualM: r.alignment_residual_m !== null ? Number(r.alignment_residual_m) : null,
    footprintRights: String(r.footprint_rights),
    sourceDate: String(r.source_date),
    reviewer: String(r.reviewer),
    version: Number(r.version),
  }));

  const evalRes = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims: [],
    constraints: {
      personaMode: "investor",
      goal: "combination",
      allInBudgetPaise: 4_75_00_000 * 100,
      cashAvailablePaise: 2_30_00_000 * 100,
      emiCeilingPaise: 2_60_000 * 100,
      holdingMonths: 24,
      possessionDeadline: "2028-12-31",
      preferredLocation: "Noida",
      nonNegotiables: ["RERA Registered"],
      exitFlexibility: "liquid_resale_needed",
      targetXirrPct: 12,
      opportunityCostPct: 7.5,
      weights: {
        downsideProtection: 0.3,
        liquidity: 0.25,
        income: 0.15,
        entryValue: 0.15,
        locationCommute: 0.15,
      },
    },
  });

  // Ensure every candidate suppresses automated price forecasts (<15 comps)
  for (const r of evalRes.ranked) {
    assert.equal(r.valuation.validationGate.forecastPermitted, false);
  }
  // Pending phase-split record (e.g. ATS Le Grandiose) must NOT get Shortlist
  const grandiose = evalRes.ranked.find((r) => r.property.slug === "ats-le-grandiose-sector-150-noida");
  assert.ok(grandiose && grandiose.verdict !== "Shortlist");

  // Impossible cash constraint returns 0 shortlist matches
  const noMatch = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims: [],
    constraints: {
      personaMode: "investor",
      goal: "growth",
      allInBudgetPaise: 4_75_00_000 * 100,
      cashAvailablePaise: 10_00_000 * 100, // ₹10L impossible for ₹4Cr
      emiCeilingPaise: 2_60_000 * 100,
      holdingMonths: 24,
      possessionDeadline: "2028-12-31",
      preferredLocation: "Noida",
      nonNegotiables: [],
      exitFlexibility: "liquid_resale_needed",
      targetXirrPct: 12,
      opportunityCostPct: 7.5,
      weights: {
        downsideProtection: 0.3,
        liquidity: 0.25,
        income: 0.15,
        entryValue: 0.15,
        locationCommute: 0.15,
      },
    },
  });
  assert.equal(noMatch.shortlist.length, 0);
});
