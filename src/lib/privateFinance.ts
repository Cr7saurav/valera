import type {
  BreakEvenResult,
  ExitSummary,
  FinanceModelOutput,
  FinancingPlanInput,
  MonthlyLedgerRow,
  PrivateCostLineItems,
} from "./privateTypes";

export const FINANCE_FORMULA_VERSION = "valera-paise-v1.0.0";

/**
 * Computes exact periodic EMI using unrounded floating math and returns paise/float.
 * EMI = P * r / (1 - (1 + r)^(-n)), or P / n when r === 0.
 */
export function computeExactEmiFloat(
  principalPaise: number,
  nominalAnnualRatePct: number,
  remainingMonths: number
): number {
  if (principalPaise <= 0 || remainingMonths <= 0) return 0;
  const r = nominalAnnualRatePct / 100 / 12;
  if (r <= 0) {
    return principalPaise / remainingMonths;
  }
  const factor = Math.pow(1 + r, -remainingMonths);
  return (principalPaise * r) / (1 - factor);
}

function addMonthsIso(startIso: string, monthsToAdd: number): string {
  const base = new Date(startIso);
  const year = base.getUTCFullYear();
  const month = base.getUTCMonth() + monthsToAdd;
  const day = Math.min(28, base.getUTCDate());
  const d = new Date(Date.UTC(year, month, day));
  return d.toISOString().slice(0, 10);
}

function daysBetween(startIso: string, endIso: string): number {
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  return ms / (1000 * 60 * 60 * 24);
}

/**
 * Dated XIRR solver using Newton-Raphson with bracketed bisection fallback.
 * Returns null with explanation if cash flows do not change sign or no unique solution exists.
 */
export function computeDatedXirr(
  cashFlows: { dateIso: string; amountPaise: number }[]
): { xirrPct: number | null; explanation: string } {
  const nonZero = cashFlows.filter((c) => Math.abs(c.amountPaise) >= 1);
  if (nonZero.length < 2) {
    return { xirrPct: null, explanation: "Insufficient dated cash flows for XIRR." };
  }
  const hasNeg = nonZero.some((c) => c.amountPaise < 0);
  const hasPos = nonZero.some((c) => c.amountPaise > 0);
  if (!hasNeg || !hasPos) {
    return {
      xirrPct: null,
      explanation: "Cash flows never change sign (no recovery/exit inflow or no initial outlay).",
    };
  }

  const t0 = nonZero[0].dateIso;
  const points = nonZero.map((c) => ({
    tYears: daysBetween(t0, c.dateIso) / 365,
    cf: c.amountPaise / 100,
  }));

  const npv = (rate: number): number => {
    if (rate <= -0.9999) return Number.NaN;
    let sum = 0;
    for (const p of points) {
      sum += p.cf / Math.pow(1 + rate, p.tYears);
    }
    return sum;
  };

  const dNpv = (rate: number): number => {
    let sum = 0;
    for (const p of points) {
      if (p.tYears === 0) continue;
      sum -= (p.tYears * p.cf) / Math.pow(1 + rate, p.tYears + 1);
    }
    return sum;
  };

  // Check sign changes across [-0.95, 5.0] to detect multiple roots or unbounded behavior
  const grid = [-0.95, -0.75, -0.5, -0.25, -0.1, 0, 0.08, 0.15, 0.3, 0.6, 1.2, 2.5, 5.0];
  let signChanges = 0;
  let bracket: [number, number] | null = null;
  for (let i = 0; i < grid.length - 1; i++) {
    const f1 = npv(grid[i]);
    const f2 = npv(grid[i + 1]);
    if (Number.isFinite(f1) && Number.isFinite(f2) && f1 * f2 <= 0) {
      signChanges++;
      if (!bracket) bracket = [grid[i], grid[i + 1]];
    }
  }

  if (signChanges === 0) {
    return {
      xirrPct: null,
      explanation: "No real XIRR root in [-95%, +500%] annualized return range.",
    };
  }
  if (signChanges > 1) {
    return {
      xirrPct: null,
      explanation: "Multiple IRR sign changes detected; ununique XIRR suppressed.",
    };
  }

  // Newton-Raphson first
  let r = 0.1;
  for (let iter = 0; iter < 50; iter++) {
    const f = npv(r);
    const df = dNpv(r);
    if (!Number.isFinite(f) || !Number.isFinite(df) || Math.abs(df) < 1e-9) break;
    const next = r - f / df;
    if (next <= -0.99 || next > 10) break;
    if (Math.abs(next - r) < 1e-9) {
      return {
        xirrPct: Number((next * 100).toFixed(2)),
        explanation: "Exact dated XIRR (ACT/365).",
      };
    }
    r = next;
  }

  // Bisection fallback inside unique bracket
  if (bracket) {
    let [lo, hi] = bracket;
    let fLo = npv(lo);
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      const fMid = npv(mid);
      if (Math.abs(fMid) < 1e-6 || Math.abs(hi - lo) < 1e-9) {
        return {
          xirrPct: Number((mid * 100).toFixed(2)),
          explanation: "Exact dated XIRR (ACT/365 bracketed).",
        };
      }
      if (fLo * fMid <= 0) {
        hi = mid;
      } else {
        lo = mid;
        fLo = fMid;
      }
    }
    return {
      xirrPct: Number((((lo + hi) / 2) * 100).toFixed(2)),
      explanation: "Exact dated XIRR (ACT/365 bisection).",
    };
  }

  return { xirrPct: null, explanation: "XIRR solver did not converge cleanly." };
}

/**
 * Full deterministic integer-paise cash-flow engine for Valera private briefs.
 * Separates agreement price, taxes/fees, refundable deposits, lender valuation gaps,
 * unlevered property ledger, and levered investor ledger.
 */
export function runAuditableFinanceModel(params: {
  startDateIso: string;
  costs: PrivateCostLineItems;
  financing: FinancingPlanInput;
  horizonMonths: number;
  projectedAnnualAppreciationPct: number;
  overrideSalePricePaise?: number;
  targetXirrPct?: number;
  opportunityCostAnnualPct?: number;
}): FinanceModelOutput {
  const { startDateIso, costs, financing } = params;
  const horizonMonths = Math.max(1, Math.round(params.horizonMonths));

  const baseAcquisitionPaise =
    costs.agreementPricePaise + costs.parkingAndClubPaise + costs.fitOutPaise;

  const totalEntryFeesPaise = Math.round(
    costs.agreementPricePaise *
      ((costs.stampDutyPct +
        costs.registrationPct +
        costs.gstPct +
        costs.brokeragePct) /
        100) +
      costs.legalFeePaise +
      (financing.mode !== "all_cash" ? costs.lenderProcessingFeePaise : 0)
  );

  // Refundable deposit & buyer liquidity reserve are tracked explicitly without duplicating true costs
  const depositsAndReservePaise = costs.maintenanceDepositPaise + costs.reservePaise;

  const requestedLoanPaise =
    financing.mode === "all_cash" ? 0 : Math.max(0, Math.round(financing.loanPrincipalPaise));
  const eligibleLoanPaise =
    financing.eligibleLoanPaise !== undefined
      ? Math.max(0, Math.round(financing.eligibleLoanPaise))
      : requestedLoanPaise;
  const effectiveLoanPaise = Math.min(requestedLoanPaise, eligibleLoanPaise);
  const cashGapPaise = Math.max(0, requestedLoanPaise - effectiveLoanPaise);

  // Build draw schedule (default: 100% at month 0)
  const scheduleByMonth = new Map<number, { purchasePct: number; loanPct: number }>();
  if (financing.disbursementSchedule && financing.disbursementSchedule.length > 0) {
    for (const item of financing.disbursementSchedule) {
      scheduleByMonth.set(item.month, {
        purchasePct: item.pctOfPurchase,
        loanPct: item.pctOfLoan,
      });
    }
  } else {
    scheduleByMonth.set(0, { purchasePct: 100, loanPct: 100 });
  }

  const m0 = scheduleByMonth.get(0) ?? { purchasePct: 100, loanPct: 100 };
  const m0PurchasePaise = Math.round(baseAcquisitionPaise * (m0.purchasePct / 100));
  const m0LoanDrawPaise = Math.round(effectiveLoanPaise * (m0.loanPct / 100));

  // Cash today = upfront purchase installment - upfront loan draw + entry costs + refundable deposits & reserve
  const cashTodayPaise =
    m0PurchasePaise - m0LoanDrawPaise + totalEntryFeesPaise + depositsAndReservePaise;

  // Use unrounded floating balance internally to satisfy <= ₹2 cumulative schedule precision
  let balanceFloat = m0LoanDrawPaise;
  let activeAnnualRate = financing.nominalAnnualRatePct;
  let remainingTenure = Math.max(1, Math.round(financing.tenureMonths));
  let currentEmiFloat =
    balanceFloat > 0
      ? computeExactEmiFloat(balanceFloat, activeAnnualRate, remainingTenure)
      : 0;

  const schedule: MonthlyLedgerRow[] = [];
  let totalInterestFloat = 0;
  let totalPrincipalRepaidFloat = 0;
  let totalRentCollectedPaise = 0;
  let cumulativeOutlayPaise = cashTodayPaise;
  let peakMonthlyOutflowPaise = 0;
  let peakMonthlyOutflowMonth = 0;
  let cashLaterBeforeExitPaise = 0;

  const leveredCashFlows: { dateIso: string; amountPaise: number }[] = [
    { dateIso: startDateIso, amountPaise: -cashTodayPaise },
  ];
  const unleveredCashFlows: { dateIso: string; amountPaise: number }[] = [
    {
      dateIso: startDateIso,
      amountPaise: -(m0PurchasePaise + totalEntryFeesPaise + depositsAndReservePaise),
    },
  ];

  const resetMap = new Map<number, { annualRatePct: number; mode: "recalculate_emi" | "extend_tenure" }>();
  for (const rst of financing.rateResets || []) {
    resetMap.set(rst.month, { annualRatePct: rst.annualRatePct, mode: rst.mode });
  }

  const partPayMap = new Map<number, number>();
  for (const pp of financing.partPayments || []) {
    partPayMap.set(pp.month, (partPayMap.get(pp.month) || 0) + Math.max(0, pp.amountPaise));
  }

  let firstMonthEmiPaise = Math.round(currentEmiFloat);

  for (let m = 1; m <= horizonMonths; m++) {
    const dateIso = addMonthsIso(startDateIso, m);
    const openingFloat = balanceFloat;

    // Apply scheduled disbursement draws if staged
    const drawEvent = scheduleByMonth.get(m);
    const purchaseInstallmentPaise = drawEvent
      ? Math.round(baseAcquisitionPaise * (drawEvent.purchasePct / 100))
      : 0;
    const loanDrawPaise = drawEvent
      ? Math.round(effectiveLoanPaise * (drawEvent.loanPct / 100))
      : 0;

    if (loanDrawPaise > 0) {
      balanceFloat += loanDrawPaise;
      currentEmiFloat = computeExactEmiFloat(
        balanceFloat,
        activeAnnualRate,
        remainingTenure
      );
    }

    // Apply floating/fixed rate reset if scheduled on this month
    const resetEvent = resetMap.get(m);
    if (resetEvent) {
      activeAnnualRate = resetEvent.annualRatePct;
      if (resetEvent.mode === "recalculate_emi" && balanceFloat > 0) {
        currentEmiFloat = computeExactEmiFloat(
          balanceFloat,
          activeAnnualRate,
          remainingTenure
        );
      }
      // If mode === "extend_tenure", keep currentEmiFloat steady unless interest exceeds EMI
    }

    const monthlyRate = activeAnnualRate / 100 / 12;
    const interestFloat = balanceFloat * monthlyRate;

    let scheduledPaymentFloat = 0;
    let principalFloat = 0;
    if (balanceFloat > 0.001) {
      const isPreEmi =
        Boolean(financing.preEmiInterestOnlyDuringConstruction) &&
        m < financing.possessionMonth;
      if (isPreEmi) {
        scheduledPaymentFloat = interestFloat;
        principalFloat = 0;
      } else {
        // Ensure EMI at least covers interest on tenure extension mode
        const effEmi =
          currentEmiFloat > interestFloat || activeAnnualRate === 0
            ? currentEmiFloat
            : interestFloat;
        scheduledPaymentFloat = Math.min(balanceFloat + interestFloat, effEmi);
        principalFloat = Math.max(0, scheduledPaymentFloat - interestFloat);
      }
    }

    balanceFloat = Math.max(0, balanceFloat - principalFloat);
    if (m === 1 && firstMonthEmiPaise === 0 && scheduledPaymentFloat > 0) {
      firstMonthEmiPaise = Math.round(scheduledPaymentFloat);
    }

    const partPaymentRequested = partPayMap.get(m) || 0;
    const actualPartPayFloat = Math.min(balanceFloat, partPaymentRequested);
    balanceFloat = Math.max(0, balanceFloat - actualPartPayFloat);

    if (actualPartPayFloat > 0 && balanceFloat > 0 && remainingTenure > 1) {
      currentEmiFloat = computeExactEmiFloat(
        balanceFloat,
        activeAnnualRate,
        remainingTenure - 1
      );
    }
    remainingTenure = Math.max(1, remainingTenure - 1);

    totalInterestFloat += interestFloat;
    totalPrincipalRepaidFloat += principalFloat + actualPartPayFloat;

    // No rent before possession AND lease commencement
    const canCollectRent =
      m >= financing.possessionMonth && m >= financing.leaseCommencementMonth;
    const effectiveRentPaise = canCollectRent
      ? Math.round(financing.monthlyGrossRentPaise * (1 - financing.vacancyPct / 100))
      : 0;
    const operatingCostPaise =
      m >= financing.possessionMonth
        ? Math.round(costs.annualOperatingCostPaise / 12)
        : 0;

    totalRentCollectedPaise += effectiveRentPaise;

    const debtServicePaise = Math.round(scheduledPaymentFloat + actualPartPayFloat);
    const unleveredCfPaise =
      effectiveRentPaise - purchaseInstallmentPaise - operatingCostPaise;
    const leveredCfPaise =
      loanDrawPaise +
      effectiveRentPaise -
      purchaseInstallmentPaise -
      operatingCostPaise -
      debtServicePaise;

    if (leveredCfPaise < 0) {
      const absOutflow = -leveredCfPaise;
      cashLaterBeforeExitPaise += absOutflow;
      cumulativeOutlayPaise += absOutflow;
      if (absOutflow > peakMonthlyOutflowPaise) {
        peakMonthlyOutflowPaise = absOutflow;
        peakMonthlyOutflowMonth = m;
      }
    }

    leveredCashFlows.push({ dateIso, amountPaise: leveredCfPaise });
    unleveredCashFlows.push({ dateIso, amountPaise: unleveredCfPaise });

    schedule.push({
      month: m,
      dateIso,
      openingBalancePaise: Math.round(openingFloat),
      loanDrawPaise,
      scheduledEmiPaise: Math.round(scheduledPaymentFloat),
      interestPaise: Math.round(interestFloat),
      principalRepaidPaise: Math.round(principalFloat),
      partPaymentPaise: Math.round(actualPartPayFloat),
      closingBalancePaise: Math.round(balanceFloat),
      purchaseInstallmentPaise,
      entryCostPaise: 0,
      operatingCostPaise,
      grossRentPaise: effectiveRentPaise,
      unleveredCashFlowPaise: unleveredCfPaise,
      leveredCashFlowPaise: leveredCfPaise,
      cumulativeOutlayPaise,
      activeRatePct: activeAnnualRate,
    });
  }

  const exitDateIso = addMonthsIso(startDateIso, horizonMonths);
  const years = horizonMonths / 12;
  const modeledSaleFloat =
    params.overrideSalePricePaise !== undefined
      ? params.overrideSalePricePaise
      : costs.agreementPricePaise *
        Math.pow(1 + params.projectedAnnualAppreciationPct / 100, years);
  const salePricePaise = Math.max(0, Math.round(modeledSaleFloat));
  const sellingCostPaise = Math.round(salePricePaise * (costs.sellingCostPct / 100));
  const loanPayoffPaise = Math.round(balanceFloat);

  // Deposit recovery (maintenance deposit assumed recoverable on transfer; buyer reserve kept)
  const recoverableDepositsPaise = costs.maintenanceDepositPaise + costs.reservePaise;

  const grossCapitalGainPaise = Math.max(
    0,
    salePricePaise - sellingCostPaise - baseAcquisitionPaise - totalEntryFeesPaise
  );
  const exitTaxPaise = costs.includeTaxEstimate
    ? Math.round(grossCapitalGainPaise * (costs.effectiveCapitalGainsTaxPct / 100))
    : 0;

  const netSaleProceedsPaise =
    salePricePaise -
    sellingCostPaise -
    loanPayoffPaise -
    exitTaxPaise +
    recoverableDepositsPaise;

  const totalCashInvestedPaise = cumulativeOutlayPaise;

  // Net profit = sum of all levered inflows (exit proceeds + net rent collected before exit) minus outlays
  const sumLeveredMonthlyInflows = schedule.reduce(
    (acc, row) => acc + (row.leveredCashFlowPaise > 0 ? row.leveredCashFlowPaise : 0),
    0
  );
  const leveredNetProfitPaise =
    netSaleProceedsPaise + sumLeveredMonthlyInflows - totalCashInvestedPaise;

  const totalUnleveredCashOutPaise =
    m0PurchasePaise +
    totalEntryFeesPaise +
    depositsAndReservePaise +
    schedule.reduce(
      (acc, r) => acc + (r.unleveredCashFlowPaise < 0 ? -r.unleveredCashFlowPaise : 0),
      0
    );
  const totalUnleveredMonthlyInPaise = schedule.reduce(
    (acc, r) => acc + (r.unleveredCashFlowPaise > 0 ? r.unleveredCashFlowPaise : 0),
    0
  );
  const unleveredNetProfitPaise =
    salePricePaise -
    sellingCostPaise -
    exitTaxPaise +
    recoverableDepositsPaise +
    totalUnleveredMonthlyInPaise -
    totalUnleveredCashOutPaise;

  const xirrLeveredFlows = [...leveredCashFlows];
  xirrLeveredFlows[xirrLeveredFlows.length - 1] = {
    dateIso: exitDateIso,
    amountPaise:
      xirrLeveredFlows[xirrLeveredFlows.length - 1].amountPaise + netSaleProceedsPaise,
  };
  const leveredXirr = computeDatedXirr(xirrLeveredFlows);

  const xirrUnleveredFlows = [...unleveredCashFlows];
  xirrUnleveredFlows[xirrUnleveredFlows.length - 1] = {
    dateIso: exitDateIso,
    amountPaise:
      xirrUnleveredFlows[xirrUnleveredFlows.length - 1].amountPaise +
      (salePricePaise - sellingCostPaise - exitTaxPaise + recoverableDepositsPaise),
  };
  const unleveredXirr = computeDatedXirr(xirrUnleveredFlows);

  // Annualized NOI Yield on Total All-In Unlevered Outlay
  const annualRentGross = Math.round(
    financing.monthlyGrossRentPaise * 12 * (1 - financing.vacancyPct / 100)
  );
  const annualNoiPaise = Math.max(0, annualRentGross - costs.annualOperatingCostPaise);
  const allInBasisPaise = baseAcquisitionPaise + totalEntryFeesPaise;
  const noiYieldPct =
    allInBasisPaise > 0 && financing.possessionMonth <= 12
      ? Number(((annualNoiPaise / allInBasisPaise) * 100).toFixed(2))
      : null;

  let oppNpvPaise: number | null = null;
  if (
    params.opportunityCostAnnualPct !== undefined &&
    params.opportunityCostAnnualPct > 0
  ) {
    const discRate = params.opportunityCostAnnualPct / 100;
    const t0 = xirrLeveredFlows[0].dateIso;
    oppNpvPaise = Math.round(
      xirrLeveredFlows.reduce((sum, cf) => {
        const yrs = daysBetween(t0, cf.dateIso) / 365;
        return sum + cf.amountPaise / Math.pow(1 + discRate, yrs);
      }, 0)
    );
  }

  // Exact Break-Even Sale Price Solver (zero nominal profit, pre-tax unless tax enabled)
  // Solve S such that S*(1 - sellingPct) - loanPayoff - tax(S) + recoveries + positiveMonthlyInflows - totalCashInvested === 0
  const sellFactor = 1 - costs.sellingCostPct / 100;
  const leveredCashDeficitFloat =
    totalCashInvestedPaise -
    sumLeveredMonthlyInflows -
    recoverableDepositsPaise +
    balanceFloat;
  let leveredBreakEvenSalePaise =
    sellFactor > 0 ? Math.round(leveredCashDeficitFloat / sellFactor) : 0;

  if (costs.includeTaxEstimate && costs.effectiveCapitalGainsTaxPct > 0) {
    // Binary search exact break-even including tax
    let lo = 0;
    let hi = Math.max(leveredBreakEvenSalePaise * 2, costs.agreementPricePaise * 3);
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const sc = mid * (costs.sellingCostPct / 100);
      const gain = Math.max(0, mid - sc - baseAcquisitionPaise - totalEntryFeesPaise);
      const tx = gain * (costs.effectiveCapitalGainsTaxPct / 100);
      const profit = mid - sc - balanceFloat - tx + recoverableDepositsPaise + sumLeveredMonthlyInflows - totalCashInvestedPaise;
      if (profit >= 0) hi = mid;
      else lo = mid;
    }
    leveredBreakEvenSalePaise = Math.round((lo + hi) / 2);
  }

  // All-Cash Break-Even Sale Price (unlevered, zero loan, zero loan processing fee)
  const unleveredEntryNoLoanFeePaise = Math.round(
    costs.agreementPricePaise *
      ((costs.stampDutyPct +
        costs.registrationPct +
        costs.gstPct +
        costs.brokeragePct) /
        100) +
      costs.legalFeePaise
  );
  const netUnleveredOperatingCostOrRent =
    schedule.reduce((acc, r) => acc + r.operatingCostPaise - r.grossRentPaise, 0);
  const allCashRequiredNetProceeds =
    baseAcquisitionPaise +
    unleveredEntryNoLoanFeePaise +
    netUnleveredOperatingCostOrRent;
  const allCashBreakEvenSalePaise =
    sellFactor > 0 ? Math.round(allCashRequiredNetProceeds / sellFactor) : 0;

  const requiredAnnualPriceGrowthPct =
    costs.agreementPricePaise > 0 && leveredBreakEvenSalePaise > 0
      ? Number(
          (
            (Math.pow(leveredBreakEvenSalePaise / costs.agreementPricePaise, 1 / years) - 1) *
            100
          ).toFixed(2)
        )
      : 0;

  const allCashRequiredAnnualGrowthPct =
    costs.agreementPricePaise > 0 && allCashBreakEvenSalePaise > 0
      ? Number(
          (
            (Math.pow(allCashBreakEvenSalePaise / costs.agreementPricePaise, 1 / years) - 1) *
            100
          ).toFixed(2)
        )
      : 0;

  // Target XIRR Break-Even Sale Price solver
  const targetXirrPct = params.targetXirrPct ?? 12;
  let targetXirrBreakEvenSalePaise: number | null = null;
  if (targetXirrPct > -90) {
    const rTarget = targetXirrPct / 100;
    const t0 = leveredCashFlows[0].dateIso;
    let pvRequiredAtExit = 0;
    for (const cf of leveredCashFlows) {
      const yrsLeft = daysBetween(cf.dateIso, exitDateIso) / 365;
      pvRequiredAtExit += -cf.amountPaise * Math.pow(1 + rTarget, yrsLeft);
    }
    const netExitTarget = pvRequiredAtExit;
    let lo = 0;
    let hi = Math.max(costs.agreementPricePaise * 5, 1_000_000_000);
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const sc = mid * (costs.sellingCostPct / 100);
      const gain = Math.max(0, mid - sc - baseAcquisitionPaise - totalEntryFeesPaise);
      const tx = costs.includeTaxEstimate
        ? gain * (costs.effectiveCapitalGainsTaxPct / 100)
        : 0;
      const exitNet = mid - sc - balanceFloat - tx + recoverableDepositsPaise;
      if (exitNet >= netExitTarget) hi = mid;
      else lo = mid;
    }
    targetXirrBreakEvenSalePaise = Math.round((lo + hi) / 2);
  }

  const equityMultiple =
    totalCashInvestedPaise > 0
      ? Number(
          ((netSaleProceedsPaise + sumLeveredMonthlyInflows) / totalCashInvestedPaise).toFixed(2)
        )
      : 0;

  const exitSummary: ExitSummary = {
    horizonMonths,
    exitDateIso,
    salePricePaise,
    sellingCostPaise,
    loanPayoffPaise,
    exitTaxPaise,
    netSaleProceedsPaise,
    totalCashInvestedPaise,
    totalRentCollectedPaise,
    totalInterestPaidPaise: Math.round(totalInterestFloat),
    totalPrincipalRepaidPaise: Math.round(totalPrincipalRepaidFloat),
    peakMonthlyOutflowPaise,
    peakMonthlyOutflowMonth,
    cashTodayPaise,
    cashLaterBeforeExitPaise,
    netProfitPaise: leveredNetProfitPaise,
    unleveredNetProfitPaise,
    equityMultiple,
    noiYieldPct,
    noiDenominatorLabel: "All-In Unlevered Acquisition Basis (Incl. Stamp & Closing Costs)",
    xirrPct: leveredXirr.xirrPct,
    xirrExplanation: leveredXirr.explanation,
    unleveredXirrPct: unleveredXirr.xirrPct,
    opportunityCostNpvPaise: oppNpvPaise,
    isPreTax: !costs.includeTaxEstimate,
  };

  const breakEven: BreakEvenResult = {
    horizonMonths,
    leveredBreakEvenSalePaise,
    allCashBreakEvenSalePaise,
    requiredAnnualPriceGrowthPct,
    allCashRequiredAnnualGrowthPct,
    targetXirrBreakEvenSalePaise,
    targetXirrPct,
    maxFeasibleOfferPaise: null,
    maxOfferExplanation: "Call solveMaxFeasibleOffer() with buyer cash & EMI ceilings.",
  };

  return {
    formulaVersion: FINANCE_FORMULA_VERSION,
    schedule,
    firstMonthEmiPaise,
    exitSummary,
    breakEven,
    cashGapPaise,
  };
}

/**
 * Solves maximum feasible agreement price under buyer cash today ceiling,
 * monthly EMI ceiling, LTV constraint, and target XIRR under explicit exit growth assumption.
 * Recalculates price-linked fees (stamp duty, registration, GST, brokerage) on every step.
 */
export function solveMaxFeasibleOffer(params: {
  startDateIso: string;
  templateCosts: PrivateCostLineItems;
  ltvRatio: number; // e.g. 0.6 for 60% loan
  nominalAnnualRatePct: number;
  tenureMonths: number;
  possessionMonth: number;
  leaseCommencementMonth: number;
  monthlyGrossRentPaise: number;
  vacancyPct: number;
  horizonMonths: number;
  assumedExitGrowthAnnualPct: number;
  cashAvailablePaise: number;
  emiCeilingPaise: number;
  targetXirrPct: number;
}): { maxFeasibleOfferPaise: number | null; explanation: string } {
  const {
    cashAvailablePaise,
    emiCeilingPaise,
    ltvRatio,
    nominalAnnualRatePct,
    tenureMonths,
    targetXirrPct,
  } = params;

  const isFeasible = (offerPaise: number): boolean => {
    const loanPaise = Math.round(offerPaise * ltvRatio);
    const costs: PrivateCostLineItems = {
      ...params.templateCosts,
      agreementPricePaise: offerPaise,
    };
    const out = runAuditableFinanceModel({
      startDateIso: params.startDateIso,
      costs,
      financing: {
        mode: ltvRatio > 0 ? "buyer_loan" : "all_cash",
        loanPrincipalPaise: loanPaise,
        nominalAnnualRatePct,
        tenureMonths,
        possessionMonth: params.possessionMonth,
        leaseCommencementMonth: params.leaseCommencementMonth,
        monthlyGrossRentPaise: params.monthlyGrossRentPaise,
        vacancyPct: params.vacancyPct,
      },
      horizonMonths: params.horizonMonths,
      projectedAnnualAppreciationPct: params.assumedExitGrowthAnnualPct,
      targetXirrPct,
    });
    if (out.exitSummary.cashTodayPaise > cashAvailablePaise) return false;
    if (out.firstMonthEmiPaise > emiCeilingPaise) return false;
    if (out.exitSummary.xirrPct === null || out.exitSummary.xirrPct < targetXirrPct) {
      return false;
    }
    return true;
  };

  const minTest = 1_000_000_00; // ₹1 Cr floor check
  if (!isFeasible(minTest)) {
    return {
      maxFeasibleOfferPaise: null,
      explanation: `No feasible offer >= ₹1 Cr satisfies Cash <= ₹${(cashAvailablePaise / 1e7).toFixed(2)} Cr, EMI <= ₹${Math.round(emiCeilingPaise / 100).toLocaleString("en-IN")}, and >= ${targetXirrPct}% target XIRR under ${params.assumedExitGrowthAnnualPct}% assumed annual growth.`,
    };
  }

  let lo = minTest;
  let hi = Math.max(params.templateCosts.agreementPricePaise * 2, cashAvailablePaise * 4);
  for (let i = 0; i < 45; i++) {
    const mid = Math.round((lo + hi) / 2);
    if (isFeasible(mid)) lo = mid;
    else hi = mid;
  }

  return {
    maxFeasibleOfferPaise: Math.round(lo / 1000) * 1000,
    explanation: `Max offer recalculates stamp duty (${params.templateCosts.stampDutyPct}%), registration (${params.templateCosts.registrationPct}%), brokerage, and ${Math.round(ltvRatio * 100)}% LTV EMI against your ceilings assuming ${params.assumedExitGrowthAnnualPct}% annual exit growth.`,
  };
}
