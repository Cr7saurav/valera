import { calculateRoiProjection } from "./roi";
import type { Property } from "./types";

export interface AlphaPillar {
  label: string;
  score: number;
  max: number;
  detail: string;
}

export interface ValeraAlphaResult {
  totalScore: number;
  tierLabel: string;
  valueDiscountPct: number;
  pillars: AlphaPillar[];
}

export function computeValeraAlphaScore(property: Property): ValeraAlphaResult {
  const discountPct =
    property.marketBenchmarkInr > 0
      ? ((property.marketBenchmarkInr - property.entryRateInr) /
          property.marketBenchmarkInr) *
        100
      : 4;

  const spreadScore = Math.max(
    14,
    Math.min(25, Math.round(18 + discountPct * 0.7))
  );

  const catLower = `${property.catalystTag} ${property.microMarket}`.toLowerCase();
  let catalystScore = 24;
  if (
    catLower.includes("airport") ||
    catLower.includes("sez") ||
    catLower.includes("expressway") ||
    catLower.includes("sports city")
  ) {
    catalystScore = 28;
  }
  if (catLower.includes("metro") || catLower.includes("ganga")) {
    catalystScore = Math.min(30, catalystScore + 1);
  }

  const returnScore = Math.max(
    15,
    Math.min(
      25,
      Math.round((property.targetIrr / 22) * 23 + (property.rentalYieldPct > 4 ? 2 : 0))
    )
  );

  const titleLower = property.titleStatus.toLowerCase();
  let titleScore = 16;
  if (
    titleLower.includes("rera") ||
    titleLower.includes("authority") ||
    titleLower.includes("mdda")
  ) {
    titleScore = 19;
  } else if (titleLower.includes("clear") || titleLower.includes("freehold")) {
    titleScore = 18;
  }

  const totalScore = Math.min(
    99,
    spreadScore + catalystScore + returnScore + titleScore
  );

  const tierLabel =
    totalScore >= 88
      ? "AAA Sovereign Pick"
      : totalScore >= 82
      ? "AA+ Institutional"
      : "AA High-Conviction";

  return {
    totalScore,
    tierLabel,
    valueDiscountPct: Number(Math.max(0, discountPct).toFixed(1)),
    pillars: [
      {
        label: "Infra Catalyst",
        score: catalystScore,
        max: 30,
        detail: property.catalystTag,
      },
      {
        label: "Entry Spread",
        score: spreadScore,
        max: 25,
        detail: `${Math.max(0, discountPct).toFixed(1)}% vs portal avg`,
      },
      {
        label: "Return Engine",
        score: returnScore,
        max: 25,
        detail: `${property.targetIrr}% blended IRR`,
      },
      {
        label: "Title & Liquidity",
        score: titleScore,
        max: 20,
        detail: property.titleStatus.split("•")[0].trim(),
      },
    ],
  };
}

export interface RatePoint {
  year: number;
  rate: number;
  conservativeRate: number;
  bullRate: number;
  isProjected: boolean;
}

export function buildUnitRateTrajectory(
  currentRate: number,
  appreciationPct: number
): RatePoint[] {
  const safeRate = Math.max(1000, currentRate);
  // Historical NCR/Sector 150 compounding (2019-2026) reflects actual ~12-14% post-COVID cycle
  const histRate = Math.max(0.06, Math.min(0.145, (appreciationPct * 0.95) / 100));
  const projRate = Math.max(0.05, appreciationPct / 100);
  const consProjRate = Math.max(0.04, projRate - 0.025);
  const bullProjRate = projRate + 0.03;
  const currentYear = 2026;

  const years = [2019, 2021, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
  return years.map((y) => {
    const diff = y - currentYear;
    if (diff < 0) {
      const rate = Math.round(safeRate / Math.pow(1 + histRate, Math.abs(diff)));
      return {
        year: y,
        rate,
        conservativeRate: rate,
        bullRate: rate,
        isProjected: false,
      };
    }
    if (diff === 0) {
      return {
        year: y,
        rate: safeRate,
        conservativeRate: safeRate,
        bullRate: safeRate,
        isProjected: false,
      };
    }
    return {
      year: y,
      rate: Math.round(safeRate * Math.pow(1 + projRate, diff)),
      conservativeRate: Math.round(safeRate * Math.pow(1 + consProjRate, diff)),
      bullRate: Math.round(safeRate * Math.pow(1 + bullProjRate, diff)),
      isProjected: true,
    };
  });
}

export interface BenchmarkSeries {
  conservative: ReturnType<typeof calculateRoiProjection>;
  base: ReturnType<typeof calculateRoiProjection>;
  bull: ReturnType<typeof calculateRoiProjection>;
  fixedDepositValues: number[];
  niftyValues: number[];
}

export function computeBenchmarkComparison(params: {
  principal: number;
  years: number;
  rentalYieldPct: number;
  appreciationPct: number;
  reinvestYield: boolean;
  includeStampDuty?: boolean;
}): BenchmarkSeries {
  const conservative = calculateRoiProjection({
    ...params,
    rentalYieldPct: Math.max(0, params.rentalYieldPct - 0.8),
    appreciationPct: Math.max(3, params.appreciationPct - 3.0),
  });
  const base = calculateRoiProjection(params);
  const bull = calculateRoiProjection({
    ...params,
    rentalYieldPct: params.rentalYieldPct + 0.8,
    appreciationPct: params.appreciationPct + 3.2,
  });

  const outlay = base.totalCashOutlayInr;
  const fixedDepositValues: number[] = [];
  const niftyValues: number[] = [];
  for (let y = 1; y <= base.years; y++) {
    fixedDepositValues.push(Math.round(outlay * Math.pow(1.07, y)));
    niftyValues.push(Math.round(outlay * Math.pow(1.12, y)));
  }

  return {
    conservative,
    base,
    bull,
    fixedDepositValues,
    niftyValues,
  };
}

export type AllocationGoal = "balanced" | "income" | "growth";

export interface BudgetRecommendationItem {
  property: Property;
  allocatedAmount: number;
  weightPct: number;
  monthlyRentalInr: number;
  annualAppreciationInr: number;
  projected5YWealth: number;
}

export interface BudgetAllocationPlan {
  budgetInr: number;
  goal: AllocationGoal;
  items: BudgetRecommendationItem[];
  totalMonthlyRental: number;
  totalAnnualRental: number;
  total5YWealth: number;
  blendedIrrPct: number;
}

/**
 * Recommends an optimal 1-to-3 asset portfolio mix for a customer's budget and goal,
 * computing exact monthly rental income, appreciation, and 5-year wealth projection.
 */
export function buildBudgetAllocationPlan(
  properties: Property[],
  budgetInr: number,
  goal: AllocationGoal
): BudgetAllocationPlan {
  const eligible = properties.filter((p) => p.minInvestmentInr <= budgetInr);
  const pool =
    eligible.length > 0
      ? eligible
      : [...properties].sort((a, b) => a.minInvestmentInr - b.minInvestmentInr).slice(0, 1);

  const scored = [...pool].sort((a, b) => {
    if (goal === "income") {
      return b.rentalYieldPct - a.rentalYieldPct || b.targetIrr - a.targetIrr;
    }
    if (goal === "growth") {
      return b.appreciationPct - a.appreciationPct || b.targetIrr - a.targetIrr;
    }
    const alphaA = computeValeraAlphaScore(a).totalScore + a.rentalYieldPct * 1.1;
    const alphaB = computeValeraAlphaScore(b).totalScore + b.rentalYieldPct * 1.1;
    return alphaB - alphaA;
  });

  // Pick up to 3 diversified assets that fit the budget
  const chosen: Property[] = [];
  let remainingMin = 0;
  for (const cand of scored) {
    if (chosen.length >= 3) break;
    // Encourage asset-class diversity in balanced mode
    if (
      goal === "balanced" &&
      chosen.length > 0 &&
      chosen.some((c) => c.assetClass === cand.assetClass) &&
      scored.some((s) => !chosen.some((c) => c.assetClass === s.assetClass) && remainingMin + s.minInvestmentInr <= budgetInr)
    ) {
      continue;
    }
    if (remainingMin + cand.minInvestmentInr <= budgetInr || chosen.length === 0) {
      chosen.push(cand);
      remainingMin += cand.minInvestmentInr;
    }
  }

  const rawWeights =
    chosen.length === 3
      ? [0.45, 0.3, 0.25]
      : chosen.length === 2
      ? [0.6, 0.4]
      : [1.0];

  // Ensure each leg satisfies its minInvestmentInr
  const allocations = chosen.map((p, idx) =>
    Math.max(p.minInvestmentInr, Math.round(budgetInr * rawWeights[idx]))
  );
  const allocSum = allocations.reduce((s, v) => s + v, 0);
  const normalized = allocations.map((amt) =>
    Math.round((amt / Math.max(1, allocSum)) * budgetInr)
  );

  const items: BudgetRecommendationItem[] = chosen.map((property, idx) => {
    const allocatedAmount = normalized[idx];
    const weightPct = Math.round((allocatedAmount / Math.max(1, budgetInr)) * 100);
    const annualRental = (allocatedAmount * property.rentalYieldPct) / 100;
    const monthlyRentalInr = Math.round(annualRental / 12);
    const annualAppreciationInr = Math.round(
      (allocatedAmount * property.appreciationPct) / 100
    );
    const proj = calculateRoiProjection({
      principal: allocatedAmount,
      years: 5,
      rentalYieldPct: property.rentalYieldPct,
      appreciationPct: property.appreciationPct,
      reinvestYield: true,
    });

    return {
      property,
      allocatedAmount,
      weightPct,
      monthlyRentalInr,
      annualAppreciationInr,
      projected5YWealth: proj.finalTotalWealth,
    };
  });

  const totalMonthlyRental = items.reduce((s, i) => s + i.monthlyRentalInr, 0);
  const totalAnnualRental = totalMonthlyRental * 12;
  const total5YWealth = items.reduce((s, i) => s + i.projected5YWealth, 0);
  const blendedIrrPct =
    budgetInr > 0
      ? Number(
          (
            items.reduce(
              (s, i) => s + i.allocatedAmount * i.property.targetIrr,
              0
            ) / budgetInr
          ).toFixed(1)
        )
      : 0;

  return {
    budgetInr,
    goal,
    items,
    totalMonthlyRental,
    totalAnnualRental,
    total5YWealth,
    blendedIrrPct,
  };
}
