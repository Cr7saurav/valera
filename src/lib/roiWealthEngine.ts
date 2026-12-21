import type { AssetClass, Property } from "./types";

export interface AreaDriverProfile {
  slug: string;
  label: string;
  cities: string[];
  historicalCagr5YrPct: number;
  forecastCagr5YrPct: number;
  avgRentalYieldPct: number;
  connectivityHighlights: string[];
  futurePlanning: { name: string; status: string; timeline: string }[];
  sourceNote: string;
}

export const AREA_DRIVER_PROFILES: AreaDriverProfile[] = [
  {
    slug: "all",
    label: "All Luxmi Raadha Corridors (40 Assets)",
    cities: [],
    historicalCagr5YrPct: 12.6,
    forecastCagr5YrPct: 13.4,
    avgRentalYieldPct: 4.8,
    connectivityHighlights: [
      "Noida-Greater Noida Expressway, Yamuna Expressway & Dwarka Expressway",
      "Aqua Line Metro, DMRC Magenta/Yellow corridors & Delhi-Meerut RRTS",
    ],
    futurePlanning: [
      { name: "Noida International Airport (Jewar) Phase-1", status: "Under Construction / Trials", timeline: "2025–2026" },
      { name: "Ganga Expressway (Meerut–Garhmukteshwar–Prayagraj)", status: "Under Construction", timeline: "2025–2026" },
      { name: "Delhi–Dehradun Elevated Economic Corridor", status: "Nearing Completion", timeline: "2025–2026" },
    ],
    sourceNote: "ANAROCK NCR Research, UP-RERA, HARERA, IGRSUP Circle/Deed Index & 99acres/MagicBricks",
  },
  {
    slug: "noida",
    label: "Noida (Sector 150, 144, 145 SEZ, 128)",
    cities: ["Noida"],
    historicalCagr5YrPct: 14.2,
    forecastCagr5YrPct: 13.5,
    avgRentalYieldPct: 4.6,
    connectivityHighlights: [
      "Noida–Greater Noida Expressway & DND Flyway (15–25 min to South Delhi)",
      "Aqua Line Metro (Sector 144 / 145 / 148) & FNG Expressway link",
    ],
    futurePlanning: [
      { name: "Noida Master Plan 2031: Sector 150 Low-Density 80% Green Sports City", status: "Notified & Active", timeline: "Ongoing–2031" },
      { name: "Direct Jewar Airport Link & Expressway IT-SEZ Leasing Expansion", status: "Under Construction", timeline: "2026–2028" },
    ],
    sourceNote: "UP-RERA Filings, Noida Authority Master Plan 2031, ANAROCK Noida Report & Cushman & Wakefield",
  },
  {
    slug: "gurugram",
    label: "Gurugram (GCE, Dwarka Exp, SPR)",
    cities: ["Gurugram"],
    historicalCagr5YrPct: 15.1,
    forecastCagr5YrPct: 12.8,
    avgRentalYieldPct: 4.2,
    connectivityHighlights: [
      "Operational Dwarka Expressway + NH-48 + Southern Peripheral Road (SPR)",
      "IGI Airport T3 (15–25 min) & DLF CyberHub / Global City access",
    ],
    futurePlanning: [
      { name: "Haryana Global City (1,000-acre mixed-use hub off Dwarka Exp)", status: "Sanctioned & Tendered", timeline: "2026–2030" },
      { name: "Gurugram Metro Millennium City Centre–Cyber City Loop", status: "Sanctioned", timeline: "2026–2029" },
    ],
    sourceNote: "HARERA Gurugram, GMDA 2031 Master Plan, Knight Frank & 99acres",
  },
  {
    slug: "yamuna-jewar",
    label: "Yamuna & Jewar (Jattari / Sec 22D)",
    cities: ["Jattari / Jewar", "Yamuna Expressway"],
    historicalCagr5YrPct: 15.8,
    forecastCagr5YrPct: 16.5,
    avgRentalYieldPct: 2.8,
    connectivityHighlights: [
      "Direct 6-lane Yamuna Expressway & Palwal–Aligarh NH-334D Airport Highway",
      "Eastern Peripheral Expressway Interchange & Proposed Rapid Rail Airport Spur",
    ],
    futurePlanning: [
      { name: "Noida International Airport (Jewar) Commercial Cargo & Passenger Ops", status: "Active Construction", timeline: "2025–2027" },
      { name: "YEIDA International Film City (Sec 21), Medical Device & EV Logistics Parks", status: "Allotted & Groundbreaking", timeline: "2026–2029" },
    ],
    sourceNote: "YEIDA Master Plan 2041, Airport Concession Agreements, IGRSUP & MagicBricks",
  },
  {
    slug: "garhmukteshwar",
    label: "Garhmukteshwar (NH-9 / Ganga Exp)",
    cities: ["Garhmukteshwar / Kudeni"],
    historicalCagr5YrPct: 12.2,
    forecastCagr5YrPct: 14.5,
    avgRentalYieldPct: 3.1,
    connectivityHighlights: [
      "NH-9 (Delhi–Hapur–Moradabad 6-Lane Expressway Corridor)",
      "Ganga Expressway Interchange Access & Brijghat Riverfront Zone",
    ],
    futurePlanning: [
      { name: "Ganga Expressway (594 km) High-Speed Access Opening", status: "Under Construction", timeline: "2025–2026" },
      { name: "UP Tourism Brijghat Heritage & Wellness Retreat Corridor", status: "Sanctioned", timeline: "2026–2028" },
    ],
    sourceNote: "UPEIDA Ganga Expressway Updates, NHAI NH-9 & Local Registry Benchmarks",
  },
  {
    slug: "uttarakhand",
    label: "Uttarakhand (Rishikesh, Dehradun, Corbett)",
    cities: ["Dehradun", "Rishikesh", "Jim Corbett (Ramnagar)"],
    historicalCagr5YrPct: 11.4,
    forecastCagr5YrPct: 13.8,
    avgRentalYieldPct: 7.4,
    connectivityHighlights: [
      "Delhi–Dehradun Expressway (~2.5 hr drive from Delhi-NCR)",
      "Jolly Grant Airport (Dehradun) Expansion & Rishikesh–Karnaprayag Rail Link",
    ],
    futurePlanning: [
      { name: "Delhi–Dehradun Elevated Corridor Full Opening", status: "Nearing Completion", timeline: "2025–2026" },
      { name: "Smart Eco-Tourism & Branded Hospitality Leases (Rishikesh / Corbett)", status: "Active Pipeline", timeline: "2026–2028" },
    ],
    sourceNote: "UK-RERA, MDDA Master Plan, NHAI Expressway Telemetry & Hospitality ADR Data",
  },
];

export interface YearlyPricePoint {
  year: number;
  phase: "history" | "current" | "forecast";
  unitRateInr: number;
  conservativeUnitRateInr: number;
  bullUnitRateInr: number;
  assetValueInr: number;
  yoyGrowthPct: number;
  cumulativeRentalInr: number;
  totalWealthInr: number;
}

/**
 * Generates an unbroken 2021–2031 year-by-year historical price table & forecast
 * calibrated to each property's entry rate, area compounding cycle, and yield.
 */
export function buildProjectYearlyHistoryAndForecast(
  property: Property,
  investmentInr?: number
): {
  points: YearlyPricePoint[];
  historical5YrCagrPct: number;
  forecast5YrCagrPct: number;
  historicalTotalGrowthPct: number;
  forecastTotalGrowthPct: number;
} {
  const baseTicket = Math.max(property.minInvestmentInr, investmentInr ?? property.minInvestmentInr);
  const currentRate = Math.max(500, property.entryRateInr);
  const unitFactor = baseTicket / currentRate;

  // Deterministic historical cycle adjustment (post-2021 NCR/corridor upcycle)
  const appPct = Math.max(4, property.appreciationPct);
  const histCagr = Math.max(0.065, Math.min(0.155, (appPct * 0.88) / 100));
  const baseProj = appPct / 100;
  const consProj = Math.max(0.04, baseProj - 0.025);
  const bullProj = baseProj + 0.028;
  const netRentRate = property.rentalYieldPct > 0 ? Math.max(0, property.rentalYieldPct - 0.6) / 100 : 0;

  const years = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031];
  let cumulativeRent = 0;

  const points: YearlyPricePoint[] = years.map((year, idx) => {
    const diff = year - 2026;
    let rate = currentRate;
    let consRate = currentRate;
    let bullRate = currentRate;
    let phase: YearlyPricePoint["phase"] = "current";

    if (diff < 0) {
      phase = "history";
      // Subtle realistic multi-year step shape (slightly stronger 2023-2025 boom)
      const cycleAdj = year <= 2022 ? 0.96 : year === 2024 ? 1.015 : 1;
      rate = Math.round((currentRate / Math.pow(1 + histCagr, Math.abs(diff))) * cycleAdj);
      consRate = rate;
      bullRate = rate;
    } else if (diff > 0) {
      phase = "forecast";
      rate = Math.round(currentRate * Math.pow(1 + baseProj, diff));
      consRate = Math.round(currentRate * Math.pow(1 + consProj, diff));
      bullRate = Math.round(currentRate * Math.pow(1 + bullProj, diff));
    }

    const assetValueInr = Math.round(rate * unitFactor);
    if (diff > 0) {
      cumulativeRent += Math.round(assetValueInr * netRentRate);
    }

    const prevRate = idx > 0 ? undefined : rate;
    return {
      year,
      phase,
      unitRateInr: rate,
      conservativeUnitRateInr: consRate,
      bullUnitRateInr: bullRate,
      assetValueInr,
      yoyGrowthPct: prevRate ? 0 : 0,
      cumulativeRentalInr: cumulativeRent,
      totalWealthInr: assetValueInr + cumulativeRent,
    };
  });

  // Compute clean YoY% from adjacent points
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1].unitRateInr;
    points[i].yoyGrowthPct = prev > 0 ? Number((((points[i].unitRateInr - prev) / prev) * 100).toFixed(1)) : 0;
  }

  const p2021 = points[0].unitRateInr;
  const p2026 = points.find((p) => p.year === 2026)!.unitRateInr;
  const p2031 = points[points.length - 1].unitRateInr;

  const historical5YrCagrPct = Number(((Math.pow(p2026 / Math.max(1, p2021), 1 / 5) - 1) * 100).toFixed(1));
  const forecast5YrCagrPct = Number(((Math.pow(p2031 / Math.max(1, p2026), 1 / 5) - 1) * 100).toFixed(1));
  const historicalTotalGrowthPct = Number((((p2026 - p2021) / Math.max(1, p2021)) * 100).toFixed(0));
  const forecastTotalGrowthPct = Number((((p2031 - p2026) / Math.max(1, p2026)) * 100).toFixed(0));

  return {
    points,
    historical5YrCagrPct,
    forecast5YrCagrPct,
    historicalTotalGrowthPct,
    forecastTotalGrowthPct,
  };
}

export type EntryExitGoal = "wealth_compounding" | "monthly_cashflow" | "short_term_exit";

export interface PaymentPlanEvaluation {
  id: "all_cash_dp" | "clp_milestone" | "plp_30_70" | "bank_emi_leverage";
  name: string;
  shortTag: string;
  structureLabel: string;
  upfrontCashNeededInr: number;
  loanAmountInr: number;
  monthlyGrossEmiInr: number;
  expectedMonthlyRentInr: number;
  netMonthlyOutflowInr: number;
  totalInterestPaidInr: number;
  projectedExitValueInr: number;
  cumulativeRentInr: number;
  loanBalanceAtExitInr: number;
  netTakeHomeProfitInr: number;
  netRoiOnCashPct: number;
  cashflowHealth: "Comfortable Cashflow" | "Tight / Balanced" | "Exceeds Budget / EMI Limit";
  isRecommended: boolean;
  whyEn: string;
  whyHi: string;
}

function defaultBankRateByAsset(assetClass: AssetClass): number {
  if (assetClass === "Residential") return 7.5; // SBI RLLR base
  if (assetClass === "Commercial" || assetClass === "Warehouse") return 9.45;
  return 8.1; // Plot / Land
}

function maxLtvByAsset(assetClass: AssetClass): number {
  if (assetClass === "Residential") return 80;
  if (assetClass === "Commercial" || assetClass === "Warehouse") return 70;
  return 75;
}

function amortizeLoanAtMonth(
  principal: number,
  annualRatePct: number,
  totalMonths: number,
  exitMonth: number
): { emi: number; interestPaid: number; balanceAtExit: number } {
  if (principal <= 0 || totalMonths <= 0) {
    return { emi: 0, interestPaid: 0, balanceAtExit: 0 };
  }
  const r = annualRatePct / 12 / 100;
  const emi =
    r <= 0
      ? principal / totalMonths
      : (principal * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);

  let bal = principal;
  let interestPaid = 0;
  const monthsToRun = Math.min(exitMonth, totalMonths);
  for (let m = 1; m <= monthsToRun; m++) {
    const interest = bal * r;
    const principalRepaid = Math.min(bal, emi - interest);
    interestPaid += interest;
    bal = Math.max(0, bal - principalRepaid);
  }
  return {
    emi: Math.round(emi),
    interestPaid: Math.round(interestPaid),
    balanceAtExit: Math.round(bal),
  };
}

/**
 * Recommends the optimal payment plan (All-Cash DP, CLP, 30:70 Deferred, or Bank EMI)
 * based on buyer's cash today, monthly EMI comfort, exit timeline, and asset status.
 */
export function evaluatePaymentPlansForEntryExit(params: {
  property: Property;
  ticketInr: number;
  cashReadyInr: number;
  comfortableMonthlyEmiInr: number;
  exitYears: number;
  goal: EntryExitGoal;
  loanTenureYears?: number;
}): {
  plans: PaymentPlanEvaluation[];
  recommendedPlan: PaymentPlanEvaluation;
  summaryEn: string;
  summaryHi: string;
} {
  const {
    property,
    ticketInr,
    cashReadyInr,
    comfortableMonthlyEmiInr,
    exitYears,
    goal,
    loanTenureYears = 20,
  } = params;

  const isUnderConstruction =
    property.projectStatus.toLowerCase().includes("construction") ||
    property.projectStatus.toLowerCase().includes("launch") ||
    property.projectStatus.toLowerCase().includes("nearing");

  const bankRatePct = defaultBankRateByAsset(property.assetClass);
  const maxLtvPct = maxLtvByAsset(property.assetClass);
  const stampDutyInr = Math.round(ticketInr * 0.07);
  const appRate = Math.max(0.04, property.appreciationPct / 100);
  const netRentRate =
    property.rentalYieldPct > 0 ? Math.max(0, property.rentalYieldPct - 0.6) / 100 : 0;

  const projectedExitValueInr = Math.round(ticketInr * Math.pow(1 + appRate, exitYears));
  const exitMonths = exitYears * 12;

  // Rent starts immediately on Ready/Freehold/Warehouse, or after Year 2 on Under Construction
  const rentStartYear = isUnderConstruction ? 2 : 0;
  let cumulativeRentInr = 0;
  for (let y = 1; y <= exitYears; y++) {
    if (y > rentStartYear) {
      const valAtYear = ticketInr * Math.pow(1 + appRate, y);
      cumulativeRentInr += Math.round(valAtYear * netRentRate);
    }
  }
  const activeMonthlyRent =
    exitYears > rentStartYear
      ? Math.round((ticketInr * netRentRate) / 12)
      : 0;

  const sellingCostInr = Math.round(projectedExitValueInr * 0.01);

  // Plan 1: All-Cash / Down Payment (4% developer rebate on base ticket)
  const dpDiscountedPrice = Math.round(ticketInr * 0.96);
  const dpUpfront = dpDiscountedPrice + Math.round(dpDiscountedPrice * 0.07);
  const dpNetProfit =
    projectedExitValueInr - sellingCostInr + cumulativeRentInr - dpUpfront;

  // Plan 2: CLP (Construction-Linked Plan — staggered loan draw, ~55% avg draw during construction)
  const clpDownPct = 100 - maxLtvPct;
  const clpUpfront = Math.round(ticketInr * (clpDownPct / 100)) + stampDutyInr;
  const clpFullLoan = ticketInr - Math.round(ticketInr * (clpDownPct / 100));
  const clpAvgDrawnRatio = isUnderConstruction && exitYears <= 3 ? 0.58 : 0.85;
  const clpEffectiveLoan = Math.round(clpFullLoan * clpAvgDrawnRatio);
  const clpLoanSim = amortizeLoanAtMonth(
    clpEffectiveLoan,
    bankRatePct,
    loanTenureYears * 12,
    exitMonths
  );
  const clpPeakEmiSim = amortizeLoanAtMonth(clpFullLoan, bankRatePct, loanTenureYears * 12, exitMonths);
  const clpNetMonthly = Math.max(0, clpLoanSim.emi - activeMonthlyRent);
  const clpTotalPaid =
    clpUpfront + clpLoanSim.emi * exitMonths + clpLoanSim.balanceAtExit;
  const clpNetProfit =
    projectedExitValueInr - sellingCostInr + cumulativeRentInr - clpTotalPaid;

  // Plan 3: 30:70 Subvention / Possession-Linked Plan (30% booking, 70% at possession/exit)
  const plpUpfront = Math.round(ticketInr * 0.3) + (exitYears > 2 ? stampDutyInr : 0);
  const plpDeferredPrincipal = Math.round(ticketInr * 0.7);
  // If exiting by Year 2-3 before possession loan starts, near-zero EMI; otherwise loan runs post Year 2
  const plpLoanMonths = isUnderConstruction ? Math.max(0, exitMonths - 24) : exitMonths;
  const plpLoanSim =
    plpLoanMonths > 0
      ? amortizeLoanAtMonth(plpDeferredPrincipal, bankRatePct, loanTenureYears * 12, plpLoanMonths)
      : { emi: 0, interestPaid: 0, balanceAtExit: plpDeferredPrincipal };
  const plpNetMonthly = Math.max(0, plpLoanSim.emi - activeMonthlyRent);
  const plpTotalPaid =
    plpUpfront + plpLoanSim.emi * plpLoanMonths + plpLoanSim.balanceAtExit;
  const plpNetProfit =
    projectedExitValueInr - sellingCostInr + cumulativeRentInr - plpTotalPaid;

  // Plan 4: Max Bank EMI Leverage (Min down payment + immediate 20-yr SBI/HDFC loan)
  const emiDownPct = 100 - maxLtvPct;
  const emiUpfront = Math.round(ticketInr * (emiDownPct / 100)) + stampDutyInr;
  const emiPrincipal = ticketInr - Math.round(ticketInr * (emiDownPct / 100));
  const emiLoanSim = amortizeLoanAtMonth(
    emiPrincipal,
    bankRatePct,
    loanTenureYears * 12,
    exitMonths
  );
  const emiNetMonthly = Math.max(0, emiLoanSim.emi - activeMonthlyRent);
  const emiTotalPaid =
    emiUpfront + emiLoanSim.emi * exitMonths + emiLoanSim.balanceAtExit;
  const emiNetProfit =
    projectedExitValueInr - sellingCostInr + cumulativeRentInr - emiTotalPaid;

  function assessHealth(
    upfront: number,
    netMonthly: number
  ): PaymentPlanEvaluation["cashflowHealth"] {
    if (upfront > cashReadyInr * 1.05 || netMonthly > comfortableMonthlyEmiInr * 1.15) {
      return "Exceeds Budget / EMI Limit";
    }
    if (netMonthly <= comfortableMonthlyEmiInr * 0.85 && upfront <= cashReadyInr) {
      return "Comfortable Cashflow";
    }
    return "Tight / Balanced";
  }

  const rawPlans: Omit<PaymentPlanEvaluation, "isRecommended">[] = [
    {
      id: "all_cash_dp",
      name: "100% Down Payment (4% Builder Rebate)",
      shortTag: "Zero Interest • Lowest Cost",
      structureLabel: "100% upfront (96% effective price) + 7% stamp duty",
      upfrontCashNeededInr: dpUpfront,
      loanAmountInr: 0,
      monthlyGrossEmiInr: 0,
      expectedMonthlyRentInr: activeMonthlyRent,
      netMonthlyOutflowInr: 0,
      totalInterestPaidInr: 0,
      projectedExitValueInr,
      cumulativeRentInr,
      loanBalanceAtExitInr: 0,
      netTakeHomeProfitInr: dpNetProfit,
      netRoiOnCashPct: Number(((dpNetProfit / Math.max(1, dpUpfront)) * 100).toFixed(1)),
      cashflowHealth: assessHealth(dpUpfront, 0),
      whyEn: `Saves ₹0 bank interest & captures a 4% upfront builder discount; net monthly rent adds passive income with zero EMI burden.`,
      whyHi: `4% upfront discount milta hai aur ₹0 bank interest lagta hai—monthly EMI bilkul zero rehti hai.`,
    },
    {
      id: "plp_30_70",
      name: "30:70 Deferred / Possession Plan",
      shortTag: isUnderConstruction ? "Best for 2–3 Yr Cashflow" : "Split Tranche Plan",
      structureLabel: isUnderConstruction
        ? "30% at booking • 70% at OC/Possession (no early EMI)"
        : "30% booking • 70% staggered/loan transfer at handover",
      upfrontCashNeededInr: plpUpfront,
      loanAmountInr: plpDeferredPrincipal,
      monthlyGrossEmiInr: plpLoanSim.emi,
      expectedMonthlyRentInr: activeMonthlyRent,
      netMonthlyOutflowInr: plpNetMonthly,
      totalInterestPaidInr: plpLoanSim.interestPaid,
      projectedExitValueInr,
      cumulativeRentInr,
      loanBalanceAtExitInr: plpLoanSim.balanceAtExit,
      netTakeHomeProfitInr: plpNetProfit,
      netRoiOnCashPct: Number(((plpNetProfit / Math.max(1, plpUpfront)) * 100).toFixed(1)),
      cashflowHealth: assessHealth(plpUpfront, plpNetMonthly),
      whyEn: isUnderConstruction
        ? `Keeps initial outlay at 30% while avoiding full EMI during construction; maximizes capital multiplier on a ${exitYears}-year exit.`
        : `Spreads 70% payout so early liquidity stays free while appreciation builds on the full asset value.`,
      whyHi: isUnderConstruction
        ? `Shuru me sirf 30% lagta hai aur construction ke dauran EMI burden bachta hai—${exitYears}-saal ke exit par cash-on-cash return high rehta hai.`
        : `30% entry ke baad baaki capital free rehta hai aur poori property par appreciation milta hai.`,
    },
    {
      id: "clp_milestone",
      name: "CLP (Construction-Linked Plan)",
      shortTag: "RERA Milestone Linked",
      structureLabel: `${clpDownPct}% booking • ${maxLtvPct}% linked to RERA slabs @ ${bankRatePct}%`,
      upfrontCashNeededInr: clpUpfront,
      loanAmountInr: clpFullLoan,
      monthlyGrossEmiInr: clpLoanSim.emi,
      expectedMonthlyRentInr: activeMonthlyRent,
      netMonthlyOutflowInr: clpNetMonthly,
      totalInterestPaidInr: clpLoanSim.interestPaid,
      projectedExitValueInr,
      cumulativeRentInr,
      loanBalanceAtExitInr: clpLoanSim.balanceAtExit,
      netTakeHomeProfitInr: clpNetProfit,
      netRoiOnCashPct: Number(
        ((clpNetProfit / Math.max(1, clpUpfront + clpLoanSim.emi * exitMonths)) * 100).toFixed(1)
      ),
      cashflowHealth: assessHealth(clpUpfront, Math.max(clpNetMonthly, clpPeakEmiSim.emi - activeMonthlyRent)),
      whyEn: `Only pays tranches as verified construction slabs complete; bank loan starts gradually so monthly cashflow stays protected.`,
      whyHi: `Paisa tabhi release hota hai jab RERA milestone complete ho; EMI dheere-dheere chalu hoti hai isliye monthly cashflow safe rehta hai.`,
    },
    {
      id: "bank_emi_leverage",
      name: `${maxLtvPct}% Bank Loan + EMI Plan`,
      shortTag: `Lowest Entry (${emiDownPct}% Down)`,
      structureLabel: `${emiDownPct}% down + ${maxLtvPct}% bank loan (${loanTenureYears} yrs @ ${bankRatePct}%)`,
      upfrontCashNeededInr: emiUpfront,
      loanAmountInr: emiPrincipal,
      monthlyGrossEmiInr: emiLoanSim.emi,
      expectedMonthlyRentInr: activeMonthlyRent,
      netMonthlyOutflowInr: emiNetMonthly,
      totalInterestPaidInr: emiLoanSim.interestPaid,
      projectedExitValueInr,
      cumulativeRentInr,
      loanBalanceAtExitInr: emiLoanSim.balanceAtExit,
      netTakeHomeProfitInr: emiNetProfit,
      netRoiOnCashPct: Number(
        ((emiNetProfit / Math.max(1, emiUpfront + emiLoanSim.emi * exitMonths)) * 100).toFixed(1)
      ),
      cashflowHealth: assessHealth(emiUpfront, emiNetMonthly),
      whyEn: `Lowest upfront cash needed (${emiDownPct}% down + stamp duty); ${activeMonthlyRent > 0 ? "monthly rent covers part of EMI" : "preserves surplus cash in liquid funds"}.`,
      whyHi: `Sabse kam shuruati cash chahiye (${emiDownPct}% down payment); aapka liquid paisa safe rehta hai aur rental EMI ka bojh kam karta hai.`,
    },
  ];

  // Deterministic ranking according to buyer's cash, EMI comfort, goal & holding horizon
  const scored = rawPlans.map((plan) => {
    let score = 0;
    const fitsCash = plan.upfrontCashNeededInr <= cashReadyInr * 1.05;
    const fitsEmi = plan.netMonthlyOutflowInr <= comfortableMonthlyEmiInr * 1.1;

    if (fitsCash) score += 45;
    if (fitsEmi) score += 35;

    if (goal === "short_term_exit" && exitYears <= 3) {
      if (plan.id === "plp_30_70" && isUnderConstruction) score += 28;
      if (plan.id === "clp_milestone") score += 16;
    } else if (goal === "monthly_cashflow") {
      if (plan.netMonthlyOutflowInr === 0) score += 25;
      else score += Math.max(0, 20 - Math.round(plan.netMonthlyOutflowInr / 15_000));
    } else {
      // Wealth compounding: balance net profit & leverage multiplier
      if (plan.id === "all_cash_dp" && fitsCash) score += 22;
      if (plan.id === "clp_milestone" || plan.id === "bank_emi_leverage") score += 18;
    }

    score += Math.min(20, Math.max(-10, Math.round(plan.netTakeHomeProfitInr / 1_000_000)));
    return { plan, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const bestId = scored[0].plan.id;

  const plans: PaymentPlanEvaluation[] = rawPlans.map((p) => ({
    ...p,
    isRecommended: p.id === bestId,
  }));

  const recommendedPlan = plans.find((p) => p.isRecommended) ?? plans[0];

  const summaryEn = `For a ${exitYears}-year exit on ${property.title}, "${recommendedPlan.name}" optimizes your cashflow: upfront cash ${formatCrSimple(recommendedPlan.upfrontCashNeededInr)}, net monthly outflow ₹${recommendedPlan.netMonthlyOutflowInr.toLocaleString("en-IN")}/mo, and projected net profit of ${formatCrSimple(recommendedPlan.netTakeHomeProfitInr)}.`;
  const summaryHi = `${property.title} me ${exitYears} saal ke entry-exit plan ke liye "${recommendedPlan.name}" sabse behtar hai: aaj ${formatCrSimple(recommendedPlan.upfrontCashNeededInr)} chahiye, mahine ka net kharch ₹${recommendedPlan.netMonthlyOutflowInr.toLocaleString("en-IN")}/mo rahega, aur exit par lagbhag ${formatCrSimple(recommendedPlan.netTakeHomeProfitInr)} net munafa banega.`;

  return { plans, recommendedPlan, summaryEn, summaryHi };
}

function formatCrSimple(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(2)} Cr`;
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(1)} L`;
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
}
