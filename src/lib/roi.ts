import type { RoiProjection, RoiYearRow } from "./types";

/**
 * Computes multi-year research-grade real estate ROI accounting for:
 * - Optional UP Stamp Duty & Registry closing costs (default 7%)
 * - Net rental yield after property management & maintenance reserve (0.6% if yield > 0)
 * - Inflation-adjusted real IRR assuming 5.5% India long-term CPI
 */
export function calculateRoiProjection(params: {
  principal: number;
  years: number;
  rentalYieldPct: number;
  appreciationPct: number;
  reinvestYield: boolean;
  includeStampDuty?: boolean;
  stampDutyPct?: number;
}): RoiProjection {
  const principal = Math.max(100_000, params.principal);
  const years = Math.max(1, Math.min(20, Math.round(params.years)));
  const grossRentalPct = Math.max(0, params.rentalYieldPct);
  // Institutional deduction: ~0.6% maintenance/management reserve on income-yielding assets
  const netRentalYieldPct =
    grossRentalPct > 0 ? Number(Math.max(0, grossRentalPct - 0.6).toFixed(2)) : 0;
  const rentalRate = netRentalYieldPct / 100;
  const appRate = Math.max(0, params.appreciationPct) / 100;

  const stampPct = params.includeStampDuty ? params.stampDutyPct ?? 7 : 0;
  const closingCostsInr = Math.round(principal * (stampPct / 100));
  const totalCashOutlayInr = principal + closingCostsInr;

  let propertyValue = principal;
  let reinvestedPool = 0;
  let cumulativeRentalIncome = 0;
  const yearlyBreakdown: RoiYearRow[] = [];

  for (let year = 1; year <= years; year++) {
    propertyValue = propertyValue * (1 + appRate);
    const baseRental = propertyValue * rentalRate;
    const poolReturn = params.reinvestYield
      ? reinvestedPool * (rentalRate + appRate * 0.75)
      : 0;
    const annualRentalIncome = baseRental + poolReturn;

    cumulativeRentalIncome += annualRentalIncome;
    if (params.reinvestYield) {
      reinvestedPool += annualRentalIncome;
    }

    const totalWealth = params.reinvestYield
      ? propertyValue + reinvestedPool
      : propertyValue + cumulativeRentalIncome;

    yearlyBreakdown.push({
      year,
      investedCapital: totalCashOutlayInr,
      annualRentalIncome: Math.round(annualRentalIncome),
      cumulativeRentalIncome: Math.round(cumulativeRentalIncome),
      propertyValue: Math.round(propertyValue),
      totalWealth: Math.round(totalWealth),
      netGain: Math.round(totalWealth - totalCashOutlayInr),
    });
  }

  const last = yearlyBreakdown[yearlyBreakdown.length - 1];
  const wealthMultiple = last.totalWealth / totalCashOutlayInr;
  const effectiveIrrPct = (Math.pow(wealthMultiple, 1 / years) - 1) * 100;
  const realInflationAdjIrrPct = ((1 + effectiveIrrPct / 100) / 1.055 - 1) * 100;

  return {
    principal,
    closingCostsInr,
    totalCashOutlayInr,
    years,
    rentalYieldPct: grossRentalPct,
    netRentalYieldPct,
    appreciationPct: params.appreciationPct,
    effectiveIrrPct: Number(effectiveIrrPct.toFixed(2)),
    realInflationAdjIrrPct: Number(realInflationAdjIrrPct.toFixed(2)),
    finalPropertyValue: last.propertyValue,
    totalRentalEarned: last.cumulativeRentalIncome,
    finalTotalWealth: last.totalWealth,
    netProfit: last.netGain,
    wealthMultiple: Number(wealthMultiple.toFixed(2)),
    yearlyBreakdown,
  };
}
