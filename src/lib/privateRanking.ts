import type { Property } from "./types";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  FinanceModelOutput,
  PrivateBuyerConstraints,
  PrivateCostLineItems,
  VerdictStatus,
} from "./privateTypes";
import { runAuditableFinanceModel } from "./privateFinance";
import { buildValuationAssessment } from "./privateValuation";

export interface EvaluatedPrivateCandidate {
  property: Property;
  unitLabel: string;
  unitArea: string;
  agreementPricePaise: number;
  coverage: CoverageRegisterRecord;
  verdict: VerdictStatus;
  verdictReasonsEn: string[];
  verdictReasonsHi: string[];
  disqualifyingReasons: string[];
  missingEvidence: string[];
  whatFlipsVerdict: string[];
  mainDownsideEn: string;
  mainDownsideHi: string;
  finance: FinanceModelOutput;
  costs: PrivateCostLineItems;
  valuation: ReturnType<typeof buildValuationAssessment>;
  weightedScore: number; // 0-100 transparent weighted metric when eligible
  dominatedByTitle: string | null;
  scoreBreakdown: {
    downsideScore: number;
    liquidityScore: number;
    incomeScore: number;
    entryValueScore: number;
    locationScore: number;
  };
}

function parsePossessionMonth(property: Property): {
  possessionMonth: number;
  possessionDateApprox: string;
} {
  const s = `${property.projectStatus} ${property.reraOrApprovalId} ${property.titleStatus}`.toLowerCase();
  if (s.includes("ready to move") || s.includes("completed oc") || s.includes("oc received") || s.includes("freehold")) {
    return { possessionMonth: 1, possessionDateApprox: "2026-12-31" };
  }
  if (s.includes("2026")) return { possessionMonth: 3, possessionDateApprox: "2027-03-31" };
  if (s.includes("2027")) return { possessionMonth: 12, possessionDateApprox: "2027-12-31" };
  if (s.includes("2028")) return { possessionMonth: 24, possessionDateApprox: "2028-12-31" };
  if (s.includes("2029")) return { possessionMonth: 36, possessionDateApprox: "2029-12-31" };
  if (s.includes("2030")) return { possessionMonth: 48, possessionDateApprox: "2030-11-30" };
  return { possessionMonth: 18, possessionDateApprox: "2028-06-30" };
}

function pickBestUnitFor4Cr(property: Property, budgetPaise: number): {
  unitLabel: string;
  unitArea: string;
  agreementPricePaise: number;
  monthlyRentPaise: number;
} {
  if (property.floorPlans && property.floorPlans.length > 0) {
    // Prefer units >= ₹3.8 Cr within or nearest to buyer's all-in budget
    const sorted = [...property.floorPlans].sort(
      (a, b) =>
        Math.abs(a.priceInr * 100 - budgetPaise * 0.88) -
        Math.abs(b.priceInr * 100 - budgetPaise * 0.88)
    );
    const chosen =
      property.floorPlans.find(
        (fp) => fp.priceInr >= 38_000_000 && fp.priceInr * 100 <= budgetPaise
      ) ||
      property.floorPlans.find((fp) => fp.priceInr >= 38_000_000) ||
      sorted[0];

    const rentFromYield =
      property.assetClass === "Plot"
        ? 0
        : Math.round((chosen.priceInr * (property.rentalYieldPct / 100)) / 12) * 100;
    return {
      unitLabel: chosen.label,
      unitArea: chosen.area,
      agreementPricePaise: chosen.priceInr * 100,
      monthlyRentPaise: rentFromYield,
    };
  }

  const pricePaise = property.minInvestmentInr * 100;
  const rentPaise =
    property.assetClass === "Plot" || property.assetClass === "Agriculture Land"
      ? 0
      : Math.round((property.minInvestmentInr * (property.rentalYieldPct / 100)) / 12) * 100;
  return {
    unitLabel: property.unitConfigurations || property.areaDisplay,
    unitArea: property.areaDisplay,
    agreementPricePaise: pricePaise,
    monthlyRentPaise: rentPaise,
  };
}

export function evaluatePrivateCandidates(params: {
  properties: Property[];
  coverageRows: CoverageRegisterRecord[];
  claims: EvidenceClaimRecord[];
  constraints: PrivateBuyerConstraints;
  financingMode?: "buyer_loan" | "all_cash" | "staged_plan";
  loanLtvPct?: number;
  annualInterestPct?: number;
  tenureMonths?: number;
  assumedGrowthPct?: number;
}): {
  ranked: EvaluatedPrivateCandidate[];
  shortlist: EvaluatedPrivateCandidate[];
  strongestAlternative: EvaluatedPrivateCandidate | null;
  passed: EvaluatedPrivateCandidate[];
} {
  const { properties, coverageRows, constraints } = params;
  const covMap = new Map(coverageRows.map((c) => [c.slug, c]));

  const financingMode = params.financingMode ?? "buyer_loan";
  const ltv = financingMode === "all_cash" ? 0 : (params.loanLtvPct ?? 60) / 100;
  const annualRatePct = params.annualInterestPct ?? 8.5;
  const tenureMonths = params.tenureMonths ?? 240;
  const assumedGrowthPct = params.assumedGrowthPct ?? 6.0;

  // Normalize weights to sum cleanly to 1.0
  const wSum =
    constraints.weights.downsideProtection +
      constraints.weights.liquidity +
      constraints.weights.income +
      constraints.weights.entryValue +
      constraints.weights.locationCommute || 1;
  const w = {
    downsideProtection: constraints.weights.downsideProtection / wSum,
    liquidity: constraints.weights.liquidity / wSum,
    income: constraints.weights.income / wSum,
    entryValue: constraints.weights.entryValue / wSum,
    locationCommute: constraints.weights.locationCommute / wSum,
  };

  const results: EvaluatedPrivateCandidate[] = [];

  for (const property of properties) {
    const coverage = covMap.get(property.slug) || {
      entityId: `VAL-${property.id}`,
      propertyId: property.id,
      slug: property.slug,
      marketingName: property.title,
      legalDeveloper: property.developerName,
      phaseLabel: property.projectStatus,
      registrationId: property.reraOrApprovalId,
      plotOrParcel: property.microMarket,
      district: property.city,
      towerRange: "Standard",
      unitRange: property.areaDisplay,
      assetClass: property.assetClass,
      reviewStatus: "pending",
      statusReason: "Coverage record missing; default pending.",
      parcelVerificationStatus: "pending_survey",
      crsCode: "EPSG:4326",
      alignmentResidualM: null,
      footprintRights: "Pending",
      sourceDate: "2026-12-19",
      reviewer: "Pipeline",
      version: 1,
    };

    const unit = pickBestUnitFor4Cr(property, constraints.allInBudgetPaise);
    const { possessionMonth, possessionDateApprox } = parsePossessionMonth(property);

    // State-specific statutory rate: UP (Noida) = 7% stamp + 1% reg; Haryana (Gurugram) = 6% avg + 1% reg
    const isUp = property.state.toLowerCase().includes("uttar pradesh");
    const stampDutyPct = isUp ? 7.0 : 6.0;
    const registrationPct = 1.0;

    const costs: PrivateCostLineItems = {
      agreementPricePaise: unit.agreementPricePaise,
      parkingAndClubPaise: property.assetClass === "Plot" ? 0 : 8_50_000 * 100, // ₹8.5L club/parking placeholder (flagged if seller quote pending)
      fitOutPaise: 0,
      brokeragePct: 0,
      legalFeePaise: 75_000 * 100, // ₹75k independent title diligence
      gstPct:
        property.assetClass === "Residential" && possessionMonth > 1 ? 5.0 : 0, // 5% GST on under-construction residential
      stampDutyPct,
      registrationPct,
      maintenanceDepositPaise: property.assetClass === "Plot" ? 0 : 3_00_000 * 100, // refundable/IFMS reserve
      lenderProcessingFeePaise: financingMode === "all_cash" ? 0 : 50_000 * 100,
      reservePaise: 0,
      sellingCostPct: 1.0,
      annualOperatingCostPaise:
        property.assetClass === "Plot" ? 45_000 * 100 : 1_80_000 * 100,
      effectiveCapitalGainsTaxPct: 0,
      includeTaxEstimate: false, // Pre-tax unless tax inputs provided
    };

    const loanPrincipalPaise =
      property.assetClass === "Agriculture Land"
        ? 0 // Never assume residential housing loan for agricultural land
        : Math.round(unit.agreementPricePaise * ltv);

    const finance = runAuditableFinanceModel({
      startDateIso: "2026-12-19",
      costs,
      financing: {
        mode:
          property.assetClass === "Agriculture Land"
            ? "all_cash"
            : financingMode,
        loanPrincipalPaise,
        nominalAnnualRatePct: annualRatePct,
        tenureMonths,
        possessionMonth,
        leaseCommencementMonth: possessionMonth + 2,
        monthlyGrossRentPaise: unit.monthlyRentPaise,
        vacancyPct: 10,
      },
      horizonMonths: constraints.holdingMonths,
      projectedAnnualAppreciationPct: assumedGrowthPct,
      targetXirrPct: constraints.targetXirrPct,
      opportunityCostAnnualPct: constraints.opportunityCostPct,
    });

    const valuation = buildValuationAssessment(property, coverage);

    // Evaluate HARD CONSTRAINTS & EVIDENCE GATES first
    const disqualifyingReasons: string[] = [];
    const missingEvidence: string[] = [];

    if (
      constraints.preferredLocation &&
      constraints.preferredLocation !== "All" &&
      property.city.toLowerCase() !== constraints.preferredLocation.toLowerCase()
    ) {
      disqualifyingReasons.push(
        `Outside preferred city (${property.city} vs ${constraints.preferredLocation}).`
      );
    }

    // Must sit in the ₹4 Cr+ decision bracket (or max unit >= ₹3.8 Cr) unless user sets lower
    const maxPropPricePaise = Math.max(
      unit.agreementPricePaise,
      ...(property.floorPlans?.map((f) => f.priceInr * 100) || [0])
    );
    if (maxPropPricePaise < 3_80_00_000 * 100) {
      disqualifyingReasons.push(
        `Sub-₹4 Cr ticket (largest unit ₹${(maxPropPricePaise / 1e9).toFixed(2)} Cr) below ₹4 Cr+ mandate.`
      );
    }

    if (unit.agreementPricePaise + Math.round(unit.agreementPricePaise * 0.08) > constraints.allInBudgetPaise * 1.08) {
      disqualifyingReasons.push(
        `All-in outlay exceeds buyer budget ceiling (₹${(constraints.allInBudgetPaise / 1e9).toFixed(2)} Cr).`
      );
    }

    if (finance.exitSummary.cashTodayPaise > constraints.cashAvailablePaise) {
      disqualifyingReasons.push(
        `Cash today required (₹${(finance.exitSummary.cashTodayPaise / 1e9).toFixed(2)} Cr) exceeds available cash (₹${(constraints.cashAvailablePaise / 1e9).toFixed(2)} Cr).`
      );
    }

    if (finance.firstMonthEmiPaise > constraints.emiCeilingPaise) {
      disqualifyingReasons.push(
        `Monthly EMI (₹${Math.round(finance.firstMonthEmiPaise / 100).toLocaleString("en-IN")}) exceeds ceiling (₹${Math.round(constraints.emiCeilingPaise / 100).toLocaleString("en-IN")}).`
      );
    }

    if (
      constraints.possessionDeadline !== "flexible" &&
      possessionDateApprox > constraints.possessionDeadline
    ) {
      disqualifyingReasons.push(
        `Estimated handover (${possessionDateApprox}) misses possession deadline (${constraints.possessionDeadline}).`
      );
    }

    if (
      constraints.exitFlexibility === "liquid_resale_needed" &&
      property.assetClass === "Agriculture Land"
    ) {
      disqualifyingReasons.push(
        "Agricultural land cannot meet liquid secondary resale or residential financing requirements."
      );
    }

    if (coverage.reviewStatus === "blocked") {
      disqualifyingReasons.push(coverage.statusReason);
    }

    // Missing critical evidence -> blocks Shortlist (routes to Investigate)
    if (coverage.reviewStatus === "pending") {
      missingEvidence.push(coverage.statusReason);
    }
    if (coverage.parcelVerificationStatus !== "verified") {
      missingEvidence.push(
        `Parcel boundary status: ${coverage.parcelVerificationStatus} (${coverage.footprintRights}).`
      );
    }
    missingEvidence.push(
      "Seller unit-specific all-in quote sheet (club/PLC/IFMS) with live timestamp",
      "Sub-phase registered sale-deed extract (>=15 comps gate) & unit title/NOC check"
    );

    let verdict: VerdictStatus = "Shortlist";
    if (disqualifyingReasons.length > 0) {
      verdict = "Pass";
    } else if (coverage.reviewStatus !== "reviewed" || coverage.parcelVerificationStatus !== "verified") {
      verdict = "Investigate";
    } else {
      verdict = "Shortlist";
    }

    // Score only clean comparable metrics (never reward missing data!)
    const reqGrowth = finance.breakEven.requiredAnnualPriceGrowthPct;
    const downsideScore = Math.max(0, Math.min(100, 100 - Math.max(0, reqGrowth) * 6.5));
    const liquidityScore =
      coverage.reviewStatus === "reviewed"
        ? property.projectStatus.toLowerCase().includes("ready")
          ? 85
          : 66
        : 30; // Unverified / pending never receives high score
    const incomeScore =
      property.assetClass === "Plot" || property.assetClass === "Agriculture Land"
        ? 10
        : Math.min(100, property.rentalYieldPct * 18);
    const entryValueScore =
      property.marketBenchmarkInr > 0
        ? Math.max(
            0,
            Math.min(
              100,
              65 + ((property.marketBenchmarkInr - property.entryRateInr) / property.marketBenchmarkInr) * 180
            )
          )
        : 40;
    const locationScore =
      property.city === constraints.preferredLocation ? 88 : 55;

    const weightedScore = Number(
      (
        downsideScore * w.downsideProtection +
        liquidityScore * w.liquidity +
        incomeScore * w.income +
        entryValueScore * w.entryValue +
        locationScore * w.locationCommute
      ).toFixed(1)
    );

    const isSec150 = property.microMarket.toLowerCase().includes("150");
    const mainDownsideEn =
      disqualifyingReasons[0] ||
      (isSec150
        ? `Break-even requires ${reqGrowth}%/yr price growth; verify unit sub-lease registry clearance (SC relief vs legacy Sports City CBI inquiry) & 2027 handover timing.`
        : `Break-even at Month ${constraints.holdingMonths} requires ${reqGrowth}%/yr growth; flat prices yield ₹${Math.round(
            Math.abs(finance.exitSummary.cashTodayPaise * 0.08) / 1e7
          )} L+ interest & stamp drag.`);

    const mainDownsideHi =
      disqualifyingReasons[0] ||
      (isSec150
        ? `Break-even ke liye ${reqGrowth}% saalana growth chahiye; lene se pehle is unit ka exact registry clearance (Sports City SC order) aur possession date verify karein.`
        : `Month ${constraints.holdingMonths} par paisa nikalne ke liye ${reqGrowth}% saalana growth zaroori hai; flat market me stamp duty aur loan interest ka nuksaan hoga.`);

    const verdictReasonsEn =
      verdict === "Shortlist"
        ? [
            `Fits Cash Today (₹${(finance.exitSummary.cashTodayPaise / 1e9).toFixed(2)} Cr) and EMI (₹${Math.round(
              finance.firstMonthEmiPaise / 100
            ).toLocaleString("en-IN")}/mo) ceilings.`,
            `Verified UP/HARERA ID (${coverage.registrationId.split("•")[0].trim()}) & parcel boundary matched.`,
            `Month ${constraints.holdingMonths} break-even sale: ₹${(
              finance.breakEven.leveredBreakEvenSalePaise / 1e9
            ).toFixed(2)} Cr (${reqGrowth}%/yr growth).`,
          ]
        : verdict === "Investigate"
          ? [
              `Financials fit budget, but moved to Investigate because critical phase/parcel verification is pending.`,
              ...missingEvidence.slice(0, 2),
            ]
          : disqualifyingReasons;

    const verdictReasonsHi =
      verdict === "Shortlist"
        ? [
            `Aapke Cash Today (₹${(finance.exitSummary.cashTodayPaise / 1e9).toFixed(2)} Cr) aur EMI limit ke andar fit baith-ta hai.`,
            `RERA ID (${coverage.registrationId.split("•")[0].trim()}) aur parcel boundary verified hai.`,
            `Month ${constraints.holdingMonths} par break-even ₹${(
              finance.breakEven.leveredBreakEvenSalePaise / 1e9
            ).toFixed(2)} Cr (${reqGrowth}%/yr growth) par aata hai.`,
          ]
        : verdict === "Investigate"
          ? [
              `Budget me fit hai, par phase/parcel verification adhura hone se abhi Investigate par hai.`,
              ...missingEvidence.slice(0, 1),
            ]
          : disqualifyingReasons;

    const whatFlipsVerdict = [
      verdict === "Pass"
        ? "Increasing available cash/EMI ceiling or relaxing possession deadline could re-qualify this asset."
        : "If seller live quote raises all-in cost >8% or floating loan rate resets +1.5%, required break-even growth increases.",
      "Uploading an official sub-registrar deed sample (>=15 comps) or builder OC certificate changes Investigate -> Shortlist or updates confidence.",
    ];

    results.push({
      property,
      unitLabel: unit.unitLabel,
      unitArea: unit.unitArea,
      agreementPricePaise: unit.agreementPricePaise,
      coverage,
      verdict,
      verdictReasonsEn,
      verdictReasonsHi,
      disqualifyingReasons,
      missingEvidence,
      whatFlipsVerdict,
      mainDownsideEn,
      mainDownsideHi,
      finance,
      costs,
      valuation,
      weightedScore,
      dominatedByTitle: null,
      scoreBreakdown: {
        downsideScore: Number(downsideScore.toFixed(1)),
        liquidityScore: Number(liquidityScore.toFixed(1)),
        incomeScore: Number(incomeScore.toFixed(1)),
        entryValueScore: Number(entryValueScore.toFixed(1)),
        locationScore: Number(locationScore.toFixed(1)),
      },
    });
  }

  // Sort eligible candidates first (Shortlist > Investigate > Pass), then weightedScore desc
  const orderRank: Record<VerdictStatus, number> = {
    Shortlist: 0,
    Investigate: 1,
    Pass: 2,
  };
  results.sort((a, b) => {
    if (orderRank[a.verdict] !== orderRank[b.verdict]) {
      return orderRank[a.verdict] - orderRank[b.verdict];
    }
    return b.weightedScore - a.weightedScore;
  });

  // Check simple dominance within comparable class (worse cash today AND worse break-even growth AND worse score)
  const eligible = results.filter((r) => r.verdict !== "Pass");
  for (let i = 0; i < eligible.length; i++) {
    for (let j = 0; j < eligible.length; j++) {
      if (i === j) continue;
      const cand = eligible[i];
      const other = eligible[j];
      if (
        cand.property.assetClass === other.property.assetClass &&
        other.verdict === "Shortlist" &&
        other.finance.exitSummary.cashTodayPaise < cand.finance.exitSummary.cashTodayPaise &&
        other.finance.breakEven.requiredAnnualPriceGrowthPct <
          cand.finance.breakEven.requiredAnnualPriceGrowthPct &&
        other.weightedScore > cand.weightedScore + 5
      ) {
        cand.dominatedByTitle = other.property.title;
        break;
      }
    }
  }

  const nonDominatedEligible = eligible.filter((e) => !e.dominatedByTitle);
  const shortlist = nonDominatedEligible.slice(0, 3);
  const strongestAlternative =
    nonDominatedEligible[1] || eligible[1] || results.find((r) => r.verdict === "Investigate") || null;
  const passed = results.filter((r) => r.verdict === "Pass");

  return {
    ranked: results,
    shortlist,
    strongestAlternative,
    passed,
  };
}
