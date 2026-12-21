import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const {
  computeExactEmiFloat,
  computeDatedXirr,
  runAuditableFinanceModel,
  solveMaxFeasibleOffer,
} = await jiti.import("../src/lib/privateFinance.ts");

function baseFixtureCosts(overrides = {}) {
  return {
    agreementPricePaise: 4_00_00_000 * 100, // ₹4 Cr
    parkingAndClubPaise: 0,
    fitOutPaise: 0,
    brokeragePct: 0,
    legalFeePaise: 0,
    gstPct: 0,
    stampDutyPct: 6, // 6% entry cost on purchase
    registrationPct: 0,
    maintenanceDepositPaise: 0,
    lenderProcessingFeePaise: 0,
    reservePaise: 0,
    sellingCostPct: 1, // 1% sale cost
    annualOperatingCostPaise: 0,
    effectiveCapitalGainsTaxPct: 0,
    includeTaxEstimate: false,
    ...overrides,
  };
}

function baseFixtureFinancing(overrides = {}) {
  return {
    mode: "buyer_loan",
    loanPrincipalPaise: 2_40_00_000 * 100, // ₹2.40 Cr
    nominalAnnualRatePct: 8.5,
    tenureMonths: 240,
    possessionMonth: 1,
    leaseCommencementMonth: 1,
    monthlyGrossRentPaise: 0,
    vacancyPct: 0,
    ...overrides,
  };
}

test("Exact Prompt Regression Fixture: ₹4 Cr / ₹2.40 Cr loan / 8.5% / 240m / 6% entry / 1% sale / Month 24 exit", () => {
  const out = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing(),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: 8,
  });

  // Allow ₹2 (200 paise) rounding tolerance using unrounded internal schedules
  const diff = (actualPaise, expectedRupees) =>
    Math.abs(actualPaise / 100 - expectedRupees);

  assert.ok(
    diff(out.exitSummary.cashTodayPaise, 1_84_00_000) <= 2,
    `Cash today expected ₹1,84,00,000 got ₹${out.exitSummary.cashTodayPaise / 100}`
  );
  assert.ok(
    diff(out.firstMonthEmiPaise, 208277.58) <= 2,
    `EMI expected ₹2,08,277.58 got ₹${out.firstMonthEmiPaise / 100}`
  );
  assert.ok(
    diff(out.exitSummary.loanPayoffPaise, 2_30_02_469.63) <= 2,
    `Outstanding after EMI 24 expected ₹2,30,02,469.63 got ₹${out.exitSummary.loanPayoffPaise / 100}`
  );
  assert.ok(
    diff(out.exitSummary.totalInterestPaidPaise, 40_01_131.46) <= 2,
    `Total interest expected ₹40,01,131.46 got ₹${out.exitSummary.totalInterestPaidPaise / 100}`
  );
  assert.ok(
    diff(out.breakEven.leveredBreakEvenSalePaise, 4_68_69_829.75) <= 2,
    `Levered break-even expected ₹4,68,69,829.75 got ₹${out.breakEven.leveredBreakEvenSalePaise / 100}`
  );
  assert.ok(
    diff(out.breakEven.allCashBreakEvenSalePaise, 4_28_28_282.83) <= 2,
    `All-cash break-even expected ₹4,28,28,282.83 got ₹${out.breakEven.allCashBreakEvenSalePaise / 100}`
  );
});

test("Zero interest rate EMI equals P / n cleanly", () => {
  const emi = computeExactEmiFloat(2_40_00_000 * 100, 0, 240);
  assert.equal(Math.round(emi), 1_00_000 * 100);
});

test("Flat and falling prices show negative net profit & negative XIRR", () => {
  const flat = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing(),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: 0,
  });
  assert.ok(flat.exitSummary.netProfitPaise < 0);
  assert.ok(flat.exitSummary.xirrPct !== null && flat.exitSummary.xirrPct < 0);

  const falling = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing(),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: -6,
  });
  assert.ok(falling.exitSummary.netProfitPaise < flat.exitSummary.netProfitPaise);
});

test("No rent collected before possession AND lease commencement", () => {
  const delayed = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing({
      possessionMonth: 19,
      leaseCommencementMonth: 21,
      monthlyGrossRentPaise: 1_50_000 * 100,
      vacancyPct: 10,
      preEmiInterestOnlyDuringConstruction: true,
    }),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: 6,
  });
  // Months 1..20 must have 0 rent
  for (let m = 0; m < 20; m++) {
    assert.equal(delayed.schedule[m].grossRentPaise, 0);
  }
  // Months 21..24 should have 90% of ₹1,50,000 = ₹1,35,000
  for (let m = 20; m < 24; m++) {
    assert.equal(delayed.schedule[m].grossRentPaise, 1_35_000 * 100);
  }
  // Pre-EMI months 1..18 should have principalRepaid === 0
  for (let m = 0; m < 18; m++) {
    assert.equal(delayed.schedule[m].principalRepaidPaise, 0);
  }
});

test("Floating rate reset increases interest & recalculates EMI or extends tenure", () => {
  const recalc = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing({
      rateResets: [{ month: 13, annualRatePct: 10.5, mode: "recalculate_emi" }],
    }),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: 6,
  });
  assert.ok(recalc.schedule[12].scheduledEmiPaise > recalc.schedule[0].scheduledEmiPaise);
  assert.equal(recalc.schedule[12].activeRatePct, 10.5);

  const extend = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing({
      rateResets: [{ month: 13, annualRatePct: 10.5, mode: "extend_tenure" }],
    }),
    horizonMonths: 24,
    projectedAnnualAppreciationPct: 6,
  });
  assert.equal(extend.schedule[12].scheduledEmiPaise, extend.schedule[0].scheduledEmiPaise);
  assert.ok(extend.exitSummary.loanPayoffPaise > recalc.exitSummary.loanPayoffPaise);
});

test("Early sale (Month 6) and Lender valuation cash gap are tracked cleanly", () => {
  const early = runAuditableFinanceModel({
    startDateIso: "2026-01-01",
    costs: baseFixtureCosts(),
    financing: baseFixtureFinancing({
      eligibleLoanPaise: 2_00_00_000 * 100, // bank sanctions ₹2.0 Cr vs ₹2.4 Cr requested
    }),
    horizonMonths: 6,
    projectedAnnualAppreciationPct: 8,
  });
  assert.equal(early.cashGapPaise, 40_00_000 * 100);
  assert.equal(early.schedule.length, 6);
  // Higher cash today due to ₹40L lender valuation gap
  assert.equal(early.exitSummary.cashTodayPaise, 2_24_00_000 * 100);
});

test("XIRR gracefully returns null with explanation on same-sign flows; Max Offer reports no feasible offer when impossible", () => {
  const sameSign = computeDatedXirr([
    { dateIso: "2026-01-01", amountPaise: -1_00_000 },
    { dateIso: "2027-01-01", amountPaise: -1_00_000 },
  ]);
  assert.equal(sameSign.xirrPct, null);
  assert.ok(sameSign.explanation.length > 0);

  const impossible = solveMaxFeasibleOffer({
    startDateIso: "2026-01-01",
    templateCosts: baseFixtureCosts(),
    ltvRatio: 0.6,
    nominalAnnualRatePct: 9.0,
    tenureMonths: 240,
    possessionMonth: 1,
    leaseCommencementMonth: 1,
    monthlyGrossRentPaise: 0,
    vacancyPct: 0,
    horizonMonths: 24,
    assumedExitGrowthAnnualPct: 4,
    cashAvailablePaise: 50_00_000 * 100, // only ₹50L cash
    emiCeilingPaise: 50_000 * 100, // only ₹50k EMI
    targetXirrPct: 20,
  });
  assert.equal(impossible.maxFeasibleOfferPaise, null);
});
