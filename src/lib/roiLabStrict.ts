/**
 * Auditable integer-paise ROI & break-even engine implementing the buyer-facing ROI Lab contract.
 * Rules:
 * - Zero LLM math; deterministic decimal/integer-paise arithmetic.
 * - Separates unlevered asset cash flows from levered equity cash flows.
 * - Never assumes land earns rent or qualifies for residential home loans.
 * - Never substitutes 0 for missing required purchase price or unresolved cost assumptions.
 */

export type ProvenanceTag =
  | "documented"
  | "seller_quoted"
  | "buyer_entered"
  | "calculated"
  | "missing";

export interface StrictRoiInputs {
  purchasePriceInr: number | null;
  entryCostsInr: number | null; // Stamp duty, registration, legal, brokerage
  holdingCostsAnnualInr: number; // Recurring annual taxes/CAM/upkeep
  holdingCostsAtExitInr: number; // One-time holding settlements paid at exit (e.g., pending dues/transfer)
  fixedSellingCostsInr: number; // Fixed exit admin/advocate costs
  sellingFeePct: number; // Proportional selling fee e.g. 2 means 2% of gross exit
  holdingYears: number; // Expected holding duration in years
  exitDelayMonths?: number; // Stress test exit delay
  targetExitPriceInr?: number | null; // Buyer target exit price (null triggers flat-price or annualRatePct)
  annualChangePct?: number; // Synced annual % appreciation/decline assumption (user entered)
  annualRentNetInr?: number; // Only valid for income-generating assets; 0 for non-yielding land
  loanPrincipalInr?: number; // Optional debt
  loanRateAnnualPct?: number; // Annual interest rate (supports 0%)
  loanTenureYears?: number; // Amortization tenure
  assumptionDate: string; // ISO date e.g. "2026-12-19"
  assetCategory?: "Land" | "Commercial" | "Residential";
  missingMaterialItems?: string[];
}

export interface MonthlyCashRow {
  month: number;
  dateLabel: string;
  outflowInr: number;
  inflowInr: number;
  netCashFlowInr: number;
  cumulativeCashFlowInr: number;
  loanBalanceInr: number;
}

export interface StrictRoiResult {
  isWithheld: boolean;
  withholdReason: string | null;
  assumptionDate: string;
  isHypothetical: true;
  preTaxLabel: "Nominal Pre-Tax";
  cashNeededToBuyInr: number | null;
  costToHoldSelectedPeriodInr: number | null;
  breakEvenGrossSalePriceInr: number | null;
  projectedGrossExitPriceInr: number | null;
  netReceiptAtExitInr: number | null;
  netCashProfitInr: number | null;
  cagrPct: number | null;
  xirrPct: number | null;
  xirrUnavailableReason: string | null;
  noiYieldPct: number | null;
  noiDenominatorNote: string | null;
  flatStressTest: {
    grossExitInr: number;
    netReceiptInr: number;
    netProfitOrLossInr: number;
    verdictText: string;
  } | null;
  downsideCase: { grossExitInr: number; netProfitInr: number } | null;
  upsideCase: { grossExitInr: number; netProfitInr: number } | null;
  components: {
    label: string;
    amountInr: number | null;
    provenance: ProvenanceTag;
    note: string;
  }[];
  exclusions: string[];
  monthlySchedule: MonthlyCashRow[];
}

function roundRs(paise: number): number {
  return Math.round(paise / 100);
}

function computeMonthlyEmiPaise(
  principalPaise: number,
  annualRatePct: number,
  totalMonths: number
): number {
  if (principalPaise <= 0 || totalMonths <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (r <= 0) return Math.round(principalPaise / totalMonths);
  const f = Math.pow(1 + r, totalMonths);
  return Math.round((principalPaise * r * f) / (f - 1));
}

function solveSimpleXirrPct(flows: { dayOffset: number; amount: number }[]): {
  xirrPct: number | null;
  reason: string | null;
} {
  const hasPos = flows.some((f) => f.amount > 0);
  const hasNeg = flows.some((f) => f.amount < 0);
  if (!hasPos || !hasNeg) {
    return {
      xirrPct: null,
      reason: "XIRR unavailable: cash flows must include both outflows and inflows.",
    };
  }
  const npv = (rate: number) =>
    flows.reduce(
      (s, f) => s + f.amount / Math.pow(1 + rate, f.dayOffset / 365),
      0
    );

  let lo = -0.95;
  let hi = 5.0;
  let fLo = npv(lo);
  let fHi = npv(hi);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) {
    return {
      xirrPct: null,
      reason: "XIRR unavailable: no unique real solution within [-95%, +500%].",
    };
  }
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-4) {
      return { xirrPct: Number((mid * 100).toFixed(2)), reason: null };
    }
    if (fLo * fMid <= 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return {
    xirrPct: Number((((lo + hi) / 2) * 100).toFixed(2)),
    reason: null,
  };
}

export function evaluateStrictRoiContract(inputs: StrictRoiInputs): StrictRoiResult {
  const missingList = [...(inputs.missingMaterialItems ?? [])];
  if (inputs.purchasePriceInr === null || !Number.isFinite(inputs.purchasePriceInr) || inputs.purchasePriceInr <= 0) {
    missingList.unshift("Asking / Purchase Price (₹)");
  }
  if (inputs.entryCostsInr === null || !Number.isFinite(inputs.entryCostsInr) || inputs.entryCostsInr < 0) {
    missingList.push("Acquisition Entry Costs (Stamp Duty, Registration & Legal Fees)");
  }

  const invalidDate = Number.isNaN(Date.parse(inputs.assumptionDate));
  if (invalidDate) {
    return {
      isWithheld: true,
      withholdReason: "Invalid assumption date. Enter a valid YYYY-MM-DD date.",
      assumptionDate: inputs.assumptionDate,
      isHypothetical: true,
      preTaxLabel: "Nominal Pre-Tax",
      cashNeededToBuyInr: null,
      costToHoldSelectedPeriodInr: null,
      breakEvenGrossSalePriceInr: null,
      projectedGrossExitPriceInr: null,
      netReceiptAtExitInr: null,
      netCashProfitInr: null,
      cagrPct: null,
      xirrPct: null,
      xirrUnavailableReason: "Withheld due to invalid date.",
      noiYieldPct: null,
      noiDenominatorNote: null,
      flatStressTest: null,
      downsideCase: null,
      upsideCase: null,
      components: [],
      exclusions: ["Income tax / capital gains tax", "Personal opportunity cost"],
      monthlySchedule: [],
    };
  }

  if (
    inputs.purchasePriceInr === null ||
    inputs.purchasePriceInr <= 0 ||
    inputs.entryCostsInr === null ||
    inputs.entryCostsInr < 0
  ) {
    return {
      isWithheld: true,
      withholdReason: `Calculation withheld: missing required inputs (${missingList.join(", ")}). Enter or confirm missing costs to calculate break-even.`,
      assumptionDate: inputs.assumptionDate,
      isHypothetical: true,
      preTaxLabel: "Nominal Pre-Tax",
      cashNeededToBuyInr: null,
      costToHoldSelectedPeriodInr: null,
      breakEvenGrossSalePriceInr: null,
      projectedGrossExitPriceInr: null,
      netReceiptAtExitInr: null,
      netCashProfitInr: null,
      cagrPct: null,
      xirrPct: null,
      xirrUnavailableReason: "Required price or entry cost is missing.",
      noiYieldPct: null,
      noiDenominatorNote: null,
      flatStressTest: null,
      downsideCase: null,
      upsideCase: null,
      components: missingList.map((m) => ({
        label: m,
        amountInr: null,
        provenance: "missing" as const,
        note: "Required before break-even can be asserted.",
      })),
      exclusions: ["Income tax / capital gains tax", "Unquoted society/authority charges"],
      monthlySchedule: [],
    };
  }

  const purchasePaise = Math.round(inputs.purchasePriceInr * 100);
  const entryPaise = Math.round(inputs.entryCostsInr * 100);
  const annualHoldPaise = Math.round(Math.max(0, inputs.holdingCostsAnnualInr) * 100);
  const exitHoldPaise = Math.round(Math.max(0, inputs.holdingCostsAtExitInr) * 100);
  const fixedSellPaise = Math.round(Math.max(0, inputs.fixedSellingCostsInr) * 100);
  const feeRatio = Math.max(0, Math.min(0.25, inputs.sellingFeePct / 100));

  const holdingYears = Math.max(0.25, Math.min(30, inputs.holdingYears));
  const delayMonths = Math.max(0, Math.min(60, Math.round(inputs.exitDelayMonths ?? 0)));
  const totalMonths = Math.max(1, Math.round(holdingYears * 12) + delayMonths);
  const effectiveYears = totalMonths / 12;

  const isLand = inputs.assetCategory === "Land";
  const loanPrincipalPaise = isLand
    ? Math.round(Math.max(0, inputs.loanPrincipalInr ?? 0) * 100) // Allowed only if explicitly passed (e.g., plot loan), defaults 0
    : Math.round(Math.max(0, inputs.loanPrincipalInr ?? 0) * 100);
  const loanRatePct = Math.max(0, inputs.loanRateAnnualPct ?? 0);
  const loanTenureMonths = Math.max(12, Math.round((inputs.loanTenureYears ?? 15) * 12));
  const emiPaise = computeMonthlyEmiPaise(loanPrincipalPaise, loanRatePct, loanTenureMonths);

  // Land never assumes rental income
  const annualRentNetPaise = isLand
    ? 0
    : Math.round(Math.max(0, inputs.annualRentNetInr ?? 0) * 100);

  // Simulate month-by-month levered cash flows cleanly without double counting
  const startDate = new Date(inputs.assumptionDate);
  const monthlySchedule: MonthlyCashRow[] = [];
  const xirrFlows: { dayOffset: number; amount: number }[] = [];

  const cashNeededToBuyPaise = purchasePaise - loanPrincipalPaise + entryPaise;
  let cumulativePaise = -cashNeededToBuyPaise;
  xirrFlows.push({ dayOffset: 0, amount: -cashNeededToBuyPaise });

  let loanBalPaise = loanPrincipalPaise;
  let totalInterestPaise = 0;
  let totalEmiPaidPaise = 0;
  let totalMonthlyHoldPaise = 0;
  let totalRentCollectedPaise = 0;

  const monthlyHoldPaise = Math.round(annualHoldPaise / 12);
  const monthlyRentPaise = Math.round(annualRentNetPaise / 12);
  const rMonthly = loanRatePct / 12 / 100;

  for (let m = 1; m <= totalMonths; m++) {
    const d = new Date(startDate);
    d.setMonth(d.getMonth() + m);
    const dayOffset = Math.round((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    let emiThisMonthPaise = 0;
    if (loanBalPaise > 0) {
      const interestPaise = Math.round(loanBalPaise * rMonthly);
      const principalPart = Math.min(loanBalPaise, Math.max(0, emiPaise - interestPaise));
      emiThisMonthPaise = interestPaise + principalPart;
      loanBalPaise = Math.max(0, loanBalPaise - principalPart);
      totalInterestPaise += interestPaise;
      totalEmiPaidPaise += emiThisMonthPaise;
    }

    totalMonthlyHoldPaise += monthlyHoldPaise;
    totalRentCollectedPaise += monthlyRentPaise;

    const outflow = monthlyHoldPaise + emiThisMonthPaise;
    const inflow = monthlyRentPaise;
    const netFlow = inflow - outflow;
    cumulativePaise += netFlow;

    if (netFlow !== 0) {
      xirrFlows.push({ dayOffset, amount: netFlow });
    }

    monthlySchedule.push({
      month: m,
      dateLabel: d.toISOString().slice(0, 7),
      outflowInr: roundRs(outflow),
      inflowInr: roundRs(inflow),
      netCashFlowInr: roundRs(netFlow),
      cumulativeCashFlowInr: roundRs(cumulativePaise),
      loanBalanceInr: roundRs(loanBalPaise),
    });
  }

  // Cost to hold over selected period = recurring holding + interest/exit holding + debt service if levered (excluding initial principal already accounted)
  const costToHoldPaise =
    totalMonthlyHoldPaise + exitHoldPaise + (loanPrincipalPaise > 0 ? totalInterestPaise : 0);

  // Target Gross Exit Price
  let grossExitPaise: number;
  if (inputs.targetExitPriceInr !== undefined && inputs.targetExitPriceInr !== null) {
    grossExitPaise = Math.round(Math.max(0, inputs.targetExitPriceInr) * 100);
  } else if (inputs.annualChangePct !== undefined) {
    grossExitPaise = Math.round(
      purchasePaise * Math.pow(1 + inputs.annualChangePct / 100, effectiveYears)
    );
  } else {
    // Default explicitly to flat resale price (0% growth) rather than invented appreciation
    grossExitPaise = purchasePaise;
  }

  const calcNetReceiptPaise = (grossPaise: number) =>
    grossPaise -
    Math.round(grossPaise * feeRatio) -
    fixedSellPaise -
    exitHoldPaise -
    loanBalPaise;

  const netReceiptPaise = calcNetReceiptPaise(grossExitPaise);
  const netProfitPaise =
    netReceiptPaise + totalRentCollectedPaise - totalMonthlyHoldPaise - totalEmiPaidPaise - cashNeededToBuyPaise;

  // Break-even exact formula: C ÷ (1 - f) for unlevered cash purchase, or total equity cash outflow + payoff ÷ (1 - f)
  const cTotalPaise =
    cashNeededToBuyPaise +
    totalMonthlyHoldPaise +
    totalEmiPaidPaise +
    exitHoldPaise +
    fixedSellPaise +
    loanBalPaise -
    totalRentCollectedPaise;

  const breakEvenPaise = Math.round(cTotalPaise / (1 - feeRatio));

  // Append final exit cashflow for XIRR
  const exitDate = new Date(startDate);
  exitDate.setMonth(exitDate.getMonth() + totalMonths);
  const exitDayOffset = Math.round((exitDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const xirrEval = solveSimpleXirrPct([
    ...xirrFlows,
    { dayOffset: exitDayOffset, amount: netReceiptPaise },
  ]);

  // CAGR strictly when single initial outlay & final receipt with zero interim cash flows
  const hasInterimFlows =
    totalMonthlyHoldPaise > 0 || totalRentCollectedPaise > 0 || totalEmiPaidPaise > 0;
  let cagrPct: number | null = null;
  if (!hasInterimFlows && cashNeededToBuyPaise > 0 && netReceiptPaise > 0 && effectiveYears > 0) {
    cagrPct = Number(
      ((Math.pow(netReceiptPaise / cashNeededToBuyPaise, 1 / effectiveYears) - 1) * 100).toFixed(2)
    );
  }

  // Flat resale stress test (sale at original purchase price)
  const flatNetReceiptPaise = calcNetReceiptPaise(purchasePaise);
  const flatNetProfitPaise =
    flatNetReceiptPaise + totalRentCollectedPaise - totalMonthlyHoldPaise - totalEmiPaidPaise - cashNeededToBuyPaise;
  const flatLossRs = Math.abs(roundRs(flatNetProfitPaise));
  const flatVerdict =
    flatNetProfitPaise < 0
      ? `Loss of ₹${flatLossRs.toLocaleString("en-IN")}`
      : `Surplus of ₹${flatLossRs.toLocaleString("en-IN")}`;

  // Downside (-10% vs target exit) & Upside (+10% vs target exit)
  const downsideGross = Math.round(grossExitPaise * 0.9);
  const upsideGross = Math.round(grossExitPaise * 1.1);
  const profitForGross = (gPaise: number) =>
    roundRs(
      calcNetReceiptPaise(gPaise) +
        totalRentCollectedPaise -
        totalMonthlyHoldPaise -
        totalEmiPaidPaise -
        cashNeededToBuyPaise
    );

  const noiYieldPct =
    !isLand && annualRentNetPaise > 0
      ? Number(((annualRentNetPaise / (purchasePaise + entryPaise)) * 100).toFixed(2))
      : null;

  return {
    isWithheld: false,
    withholdReason: null,
    assumptionDate: inputs.assumptionDate,
    isHypothetical: true,
    preTaxLabel: "Nominal Pre-Tax",
    cashNeededToBuyInr: roundRs(cashNeededToBuyPaise),
    costToHoldSelectedPeriodInr: roundRs(costToHoldPaise),
    breakEvenGrossSalePriceInr: roundRs(breakEvenPaise),
    projectedGrossExitPriceInr: roundRs(grossExitPaise),
    netReceiptAtExitInr: roundRs(netReceiptPaise),
    netCashProfitInr: roundRs(netProfitPaise),
    cagrPct,
    xirrPct: xirrEval.xirrPct,
    xirrUnavailableReason: xirrEval.reason,
    noiYieldPct,
    noiDenominatorNote:
      noiYieldPct !== null
        ? "NOI / (Purchase Price + Acquisition Entry Costs)"
        : null,
    flatStressTest: {
      grossExitInr: roundRs(purchasePaise),
      netReceiptInr: roundRs(flatNetReceiptPaise),
      netProfitOrLossInr: roundRs(flatNetProfitPaise),
      verdictText: flatVerdict,
    },
    downsideCase: {
      grossExitInr: roundRs(downsideGross),
      netProfitInr: profitForGross(downsideGross),
    },
    upsideCase: {
      grossExitInr: roundRs(upsideGross),
      netProfitInr: profitForGross(upsideGross),
    },
    components: [
      {
        label: "Purchase Price",
        amountInr: roundRs(purchasePaise),
        provenance: "seller_quoted",
        note: "Base agreement value excluding statutory stamp/registration.",
      },
      {
        label: "Entry Costs (Stamp, Reg, Legal)",
        amountInr: roundRs(entryPaise),
        provenance: "buyer_entered",
        note: "Included once in Cash Needed to Buy.",
      },
      {
        label: "Holding Costs Over Horizon",
        amountInr: roundRs(totalMonthlyHoldPaise + exitHoldPaise),
        provenance: "buyer_entered",
        note: delayMonths > 0 ? `Includes ${delayMonths}m exit delay.` : "Includes periodic & exit-settled holding dues.",
      },
      {
        label: "Selling Costs (Fixed + % Fee)",
        amountInr: roundRs(fixedSellPaise + Math.round(grossExitPaise * feeRatio)),
        provenance: "calculated",
        note: `${inputs.sellingFeePct}% proportional fee + ₹${roundRs(fixedSellPaise).toLocaleString("en-IN")} fixed.`,
      },
    ],
    exclusions: [
      "Income Tax / Long-Term Capital Gains (LTCG)",
      "Personal capital opportunity cost",
      ...(missingList.length > 0 ? missingList : []),
    ],
    monthlySchedule,
  };
}
