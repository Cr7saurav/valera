import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { getDb, mapPropertyRow } = await jiti.import("../src/lib/db.ts");
const {
  AREA_DRIVER_PROFILES,
  buildProjectYearlyHistoryAndForecast,
  evaluatePaymentPlansForEntryExit,
} = await jiti.import("../src/lib/roiWealthEngine.ts");

test("Year-wise historical & forecast trajectory covers 2021-2031 continuously across all DB inventory", () => {
  const db = getDb();
  const properties = db.prepare("SELECT * FROM properties ORDER BY id ASC").all().map(mapPropertyRow);
  assert.ok(properties.length >= 35, `Expected full inventory, got ${properties.length}`);

  for (const prop of properties) {
    const res = buildProjectYearlyHistoryAndForecast(prop, prop.minInvestmentInr);
    assert.equal(res.points.length, 11);
    assert.equal(res.points[0].year, 2021);
    assert.equal(res.points[5].year, 2026);
    assert.equal(res.points[10].year, 2031);
    assert.equal(res.points[5].unitRateInr, prop.entryRateInr);
    assert.ok(res.points[10].unitRateInr > res.points[5].unitRateInr);
    assert.ok(res.points[5].unitRateInr > res.points[0].unitRateInr);
  }
});

test("Entry/exit payment plan engine recommends valid cashflow plan without NaN", () => {
  const db = getDb();
  const sample = mapPropertyRow(db.prepare("SELECT * FROM properties LIMIT 1").get());
  const evalShort = evaluatePaymentPlansForEntryExit({
    property: sample,
    ticketInr: sample.minInvestmentInr,
    cashReadyInr: Math.round(sample.minInvestmentInr * 0.35),
    comfortableMonthlyEmiInr: 90_000,
    exitYears: 3,
    goal: "short_term_exit",
  });

  assert.equal(evalShort.plans.length, 4);
  assert.equal(evalShort.plans.filter((p) => p.isRecommended).length, 1);
  for (const plan of evalShort.plans) {
    assert.ok(Number.isFinite(plan.netTakeHomeProfitInr));
    assert.ok(Number.isFinite(plan.upfrontCashNeededInr));
    assert.ok(plan.whyEn.length > 10 && plan.whyHi.length > 10);
  }
  assert.ok(AREA_DRIVER_PROFILES.length >= 6);
});
