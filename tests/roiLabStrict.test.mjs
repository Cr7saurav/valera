import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { evaluateStrictRoiContract } = await jiti.import("../src/lib/roiLabStrict.ts");

test("Section 7 ₹50 Lakh exact synthetic test & 2% selling fee break-even", () => {
  // Base test: Purchase ₹50L, entry ₹4L, holding ₹1L at exit, gross exit ₹60L after 2 years, fixed selling ₹1L
  const base = evaluateStrictRoiContract({
    purchasePriceInr: 5_000_000,
    entryCostsInr: 400_000,
    holdingCostsAnnualInr: 0,
    holdingCostsAtExitInr: 100_000,
    fixedSellingCostsInr: 100_000,
    sellingFeePct: 0,
    holdingYears: 2,
    targetExitPriceInr: 6_000_000,
    assumptionDate: "2026-12-19",
    assetCategory: "Land",
  });

  assert.equal(base.isWithheld, false);
  assert.equal(base.cashNeededToBuyInr, 5_400_000);
  assert.equal(base.netReceiptAtExitInr, 5_800_000);
  assert.equal(base.netCashProfitInr, 400_000);
  assert.equal(base.breakEvenGrossSalePriceInr, 5_600_000);
  assert.ok(base.cagrPct !== null && Math.abs(base.cagrPct - 3.64) <= 0.02, `Expected ~3.64%, got ${base.cagrPct}`);

  // Flat resale price (₹50L) stress test -> Loss of ₹6,00,000
  assert.equal(base.flatStressTest?.netProfitOrLossInr, -600_000);
  assert.equal(base.flatStressTest?.verdictText, "Loss of ₹6,00,000");

  // With additional 2% proportional selling fee -> Break-even rounds to ₹57,14,286
  const withFee = evaluateStrictRoiContract({
    purchasePriceInr: 5_000_000,
    entryCostsInr: 400_000,
    holdingCostsAnnualInr: 0,
    holdingCostsAtExitInr: 100_000,
    fixedSellingCostsInr: 100_000,
    sellingFeePct: 2,
    holdingYears: 2,
    targetExitPriceInr: 6_000_000,
    assumptionDate: "2026-12-19",
    assetCategory: "Land",
  });
  assert.equal(withFee.breakEvenGrossSalePriceInr, 5_714_286);
});

test("Edge cases: zero interest, delayed exit, missing price, invalid date, land ignores rent", () => {
  const zeroLoan = evaluateStrictRoiContract({
    purchasePriceInr: 5_000_000,
    entryCostsInr: 350_000,
    holdingCostsAnnualInr: 24_000,
    holdingCostsAtExitInr: 0,
    fixedSellingCostsInr: 50_000,
    sellingFeePct: 1,
    holdingYears: 2,
    exitDelayMonths: 6,
    loanPrincipalInr: 2_000_000,
    loanRateAnnualPct: 0,
    loanTenureYears: 10,
    annualRentNetInr: 300_000, // Should be ignored for Land!
    assumptionDate: "2026-12-19",
    assetCategory: "Land",
  });
  assert.equal(zeroLoan.isWithheld, false);
  assert.equal(zeroLoan.monthlySchedule.length, 30); // 24 + 6m delay
  assert.equal(zeroLoan.noiYieldPct, null); // Land never assumes rent

  const missingPrice = evaluateStrictRoiContract({
    purchasePriceInr: null,
    entryCostsInr: null,
    holdingCostsAnnualInr: 0,
    holdingCostsAtExitInr: 0,
    fixedSellingCostsInr: 0,
    sellingFeePct: 1,
    holdingYears: 2,
    assumptionDate: "2026-12-19",
  });
  assert.equal(missingPrice.isWithheld, true);
  assert.equal(missingPrice.breakEvenGrossSalePriceInr, null);

  const badDate = evaluateStrictRoiContract({
    purchasePriceInr: 5_000_000,
    entryCostsInr: 300_000,
    holdingCostsAnnualInr: 0,
    holdingCostsAtExitInr: 0,
    fixedSellingCostsInr: 0,
    sellingFeePct: 0,
    holdingYears: 2,
    assumptionDate: "not-a-date",
  });
  assert.equal(badDate.isWithheld, true);
});
