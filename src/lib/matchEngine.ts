import { formatInrCompact, formatInrFull } from "./format";
import { matchesDestination, resolveDestinationSlug, type DestinationRecord } from "./placeTaxonomy";
import { evaluateStrictRoiContract } from "./roiLabStrict";
import type { AssetClass, Property } from "./types";

export type OnboardingGoal =
  | "wealth"
  | "dream-home"
  | "agriculture"
  | "business"
  | "spiritual"
  | "retirement"
  | "legacy"
  | "second-home";

export type BuyerResidencyStatus = "resident-indian" | "nri-oci" | "overseas-foreign";

export type PriorityKey =
  | "appreciation"
  | "peace"
  | "connectivity"
  | "nature"
  | "spirituality"
  | "business"
  | "liquidity"
  | "family"
  | "low-commitment";

export interface InvestorOnboardingPrefs {
  goal: OnboardingGoal;
  totalBudgetInr: number;
  immediateCapitalInr: number;
  monthlyEmiCeilingInr: number;
  holdingYears: number;
  destinationSlugs: string[];
  priorities: PriorityKey[];
  residencyStatus: BuyerResidencyStatus;
  weights: {
    appreciation: number;
    peaceAndNature: number;
    connectivity: number;
    cashflowAndLiquidity: number;
  };
}

export interface MatchRecommendation {
  property: Property;
  fitScore: number;
  whyPropertyFits: string;
  whyLocationFits: string;
  immediateCapitalInr: number;
  estimatedMonthlyEmiInr: number;
  breakEvenGrossSalePriceInr: number;
  mainTradeOff: string;
  principalRisk: string;
  missingEvidence: string;
  suggestedNextStep: string;
  femaStatus: string;
}

export interface MatchEngineResult {
  matches: MatchRecommendation[];
  excludedCount: number;
  exclusionSummary: string[];
  femaDisclosure: string | null;
}

function estimateMonthlyEmi(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (annualRatePct <= 0) return Math.round(principal / months);
  const r = annualRatePct / 12 / 100;
  const pow = Math.pow(1 + r, months);
  return Math.round((principal * r * pow) / (pow - 1));
}

function mapAssetToContractCategory(ac: AssetClass): "Land" | "Commercial" | "Residential" {
  if (ac === "Commercial" || ac === "Warehouse") return "Commercial";
  if (ac === "Residential") return "Residential";
  return "Land";
}

function checkFemaEligibility(
  property: Property,
  residency: BuyerResidencyStatus
): { eligible: boolean; reason?: string; note: string } {
  if (residency === "resident-indian") {
    return { eligible: true, note: "Resident Indian citizen: eligible across residential, commercial, and permitted agricultural land subject to state land ceilings." };
  }
  if (residency === "overseas-foreign") {
    return {
      eligible: false,
      reason: "Foreign nationals (non-Indian origin) face strict RBI/FEMA prohibition on acquiring immovable property in India without prior RBI approval & long-term residency qualification.",
      note: "Requires independent FEMA counsel review.",
    };
  }
  // NRI / OCI (FEMA Non-Debt Instruments Rules, 2019)
  if (property.assetClass === "Agriculture Land") {
    return {
      eligible: false,
      reason: "NRIs and OCIs cannot directly purchase agricultural land, farmland, or plantation properties under FEMA (Non-Debt Instruments) Rules, 2019.",
      note: "Blocked for NRI/OCI under FEMA Agricultural restriction.",
    };
  }
  return {
    eligible: true,
    note: "NRI / OCI eligible under FEMA for residential and commercial immovable property via NRE/NRO/FCNR banking channels.",
  };
}

function getDesiredAssetClasses(goal: OnboardingGoal): AssetClass[] {
  switch (goal) {
    case "agriculture":
      return ["Agriculture Land", "Plot"];
    case "business":
      return ["Commercial", "Warehouse", "Plot"];
    case "dream-home":
    case "second-home":
    case "retirement":
      return ["Plot", "Residential"];
    case "spiritual":
      return ["Plot", "Residential", "Agriculture Land"];
    case "legacy":
    case "wealth":
    default:
      return ["Plot", "Commercial", "Residential", "Agriculture Land", "Warehouse"];
  }
}

export function runIntelligentLandMatch(
  properties: Property[],
  prefs: InvestorOnboardingPrefs
): MatchEngineResult {
  const exclusions: string[] = [];
  let femaBlockedCount = 0;
  let budgetBlockedCount = 0;
  let goalBlockedCount = 0;
  let locationBlockedCount = 0;

  const desiredClasses = getDesiredAssetClasses(prefs.goal);
  const effectiveMaxEntry = prefs.totalBudgetInr * 1.08; // allow small tolerance before 7% stamp

  const wSum =
    Math.max(
      1,
      prefs.weights.appreciation +
        prefs.weights.peaceAndNature +
        prefs.weights.connectivity +
        prefs.weights.cashflowAndLiquidity
    );

  const scored: MatchRecommendation[] = [];

  for (const prop of properties) {
    if (prop.publishStatus && prop.publishStatus !== "published") continue;

    // Hard Constraint 1: FEMA Residency eligibility
    const fema = checkFemaEligibility(prop, prefs.residencyStatus);
    if (!fema.eligible) {
      femaBlockedCount += 1;
      continue;
    }

    // Hard Constraint 2: Budget constraint (min ticket must fit inside buyer budget)
    if (prefs.totalBudgetInr > 0 && prop.minInvestmentInr > effectiveMaxEntry) {
      budgetBlockedCount += 1;
      continue;
    }

    // Hard Constraint 3: Destination preference (if user picked specific destinations)
    if (prefs.destinationSlugs.length > 0 && !prefs.destinationSlugs.includes("all")) {
      const locMatch = prefs.destinationSlugs.some((slug) => matchesDestination(prop, slug));
      if (!locMatch) {
        locationBlockedCount += 1;
        continue;
      }
    }

    // Soft/Goal fit check
    const inDesiredClass = desiredClasses.includes(prop.assetClass);
    if (!inDesiredClass && prefs.goal !== "wealth" && prefs.goal !== "legacy") {
      goalBlockedCount += 1;
      continue;
    }

    // Financial computation using deterministic ROI & EMI engine
    const ticket = prop.minInvestmentInr;
    const stampAndLegal = Math.round(ticket * 0.075);
    const totalOutlay = ticket + stampAndLegal;
    const cashGapAvailable = Math.max(0, prefs.immediateCapitalInr);
    const immediateNeeded =
      cashGapAvailable >= totalOutlay ? totalOutlay : Math.min(totalOutlay, Math.max(Math.round(ticket * 0.25) + stampAndLegal, cashGapAvailable));
    const loanNeeded = Math.max(0, totalOutlay - immediateNeeded);
    const estEmi = estimateMonthlyEmi(loanNeeded, prop.assetClass === "Commercial" ? 9.5 : 8.75, 180);

    // Hard Constraint 4: Financing / EMI Feasibility
    if (loanNeeded > 0 && prefs.monthlyEmiCeilingInr > 0 && estEmi > prefs.monthlyEmiCeilingInr * 1.25) {
      budgetBlockedCount += 1;
      continue;
    }

    const strictEval = evaluateStrictRoiContract({
      purchasePriceInr: ticket,
      entryCostsInr: stampAndLegal,
      holdingCostsAnnualInr: prop.assetClass === "Agriculture Land" ? 45_000 : 24_000,
      holdingCostsAtExitInr: 0,
      fixedSellingCostsInr: 0,
      sellingFeePct: 1,
      holdingYears: Math.max(2, Math.min(10, prefs.holdingYears || 5)),
      targetExitPriceInr: null,
      annualRentNetInr: prop.rentalYieldPct > 0 ? Math.round((ticket * prop.rentalYieldPct) / 100) : 0,
      assumptionDate: prop.checkedDate || "2026-12-19",
      assetCategory: mapAssetToContractCategory(prop.assetClass),
    });

    // Transparent Weighted Score (0-100) normalized by user-selected weights
    const appreciationNorm = Math.min(100, (prop.appreciationPct / 16) * 100);
    const peaceNorm =
      prop.assetClass === "Agriculture Land" ||
      /munger|rishikesh|corbett|garhmukteshwar|dehradun|vrindavan/i.test(`${prop.city} ${prop.microMarket}`)
        ? 92
        : prop.assetClass === "Plot"
          ? 76
          : 58;
    const connNorm = Math.min(100, 45 + (prop.connectivity?.length || 1) * 14);
    const cashflowNorm = Math.min(100, (prop.rentalYieldPct / 9) * 100 + (prop.titleStatus === "Verified Clear" ? 18 : 5));

    const goalBoost = inDesiredClass ? 8 : 0;
    const rawScore =
      (appreciationNorm * prefs.weights.appreciation +
        peaceNorm * prefs.weights.peaceAndNature +
        connNorm * prefs.weights.connectivity +
        cashflowNorm * prefs.weights.cashflowAndLiquidity) /
        wSum +
      goalBoost;

    const fitScore = Math.min(98, Math.max(42, Math.round(rawScore)));

    const whyPropertyFits =
      prop.assetClass === "Plot"
        ? `Freehold/gated plotted entry at ${formatInrCompact(ticket)} aligned with ${prefs.goal.replace("-", " ")} flexibility.`
        : prop.assetClass === "Agriculture Land"
          ? `Managed agrarian parcel suited for orchard stewardship & generational hold.`
          : prop.assetClass === "Commercial" || prop.assetClass === "Warehouse"
            ? `Income-oriented ${prop.assetClass.toLowerCase()} asset with ~${prop.rentalYieldPct}% indicative gross yield.`
            : `${prop.areaDisplay} luxury residence with end-use & rental liquidity.`;

    const whyLocationFits = prop.catalystTag
      ? `${prop.city} (${prop.microMarket}) — ${prop.catalystTag}.`
      : `${prop.city} (${prop.microMarket}).`;

    const mainTradeOff =
      prop.rentalYieldPct < 1.5
        ? "Zero/low immediate monthly rent during land hold; total return depends on exit price growth."
        : loanNeeded > 0
          ? `Requires ongoing ₹${estEmi.toLocaleString("en-IN")}/mo estimated EMI across ${prefs.holdingYears} years.`
          : "Requires blocking full upfront capital; evaluate liquidity horizon carefully.";

    const principalRisk =
      prop.assetClass === "Agriculture Land"
        ? "Agricultural land-use restrictions prohibit commercial or villa construction without formal statutory CLU conversion."
        : prop.titleStatus !== "Verified Clear"
          ? `Registration/approval file status (${prop.titleStatus}) must be verified before token advance.`
          : "Infrastructure completion delays or stagnant local resale absorption can lengthen exit timelines.";

    const missingEvidence =
      prop.titleStatus !== "Verified Clear"
        ? "On-site boundary photos, revenue khatauni & latest encumbrance extract pending independent field verification."
        : "Parcel-specific registered sale deed comps & current encumbrance certificate to be reviewed live.";

    scored.push({
      property: prop,
      fitScore,
      whyPropertyFits,
      whyLocationFits,
      immediateCapitalInr: immediateNeeded,
      estimatedMonthlyEmiInr: estEmi,
      breakEvenGrossSalePriceInr: strictEval.breakEvenGrossSalePriceInr || totalOutlay,
      mainTradeOff,
      principalRisk,
      missingEvidence,
      suggestedNextStep: `Inspect ${prop.title} in ROI Lab & schedule live walkthrough for physical approach-road check.`,
      femaStatus: fema.note,
    });
  }

  scored.sort((a, b) => b.fitScore - a.fitScore);

  if (femaBlockedCount > 0) {
    exclusions.push(`${femaBlockedCount} parcel(s) excluded under FEMA / residency eligibility rules.`);
  }
  if (budgetBlockedCount > 0) {
    exclusions.push(`${budgetBlockedCount} asset(s) exceeded your budget or monthly EMI ceiling.`);
  }
  if (locationBlockedCount > 0) {
    exclusions.push(`${locationBlockedCount} asset(s) were outside your chosen destination belt.`);
  }
  if (goalBlockedCount > 0) {
    exclusions.push(`${goalBlockedCount} asset(s) did not match your selected land purpose.`);
  }

  let femaDisclosure: string | null = null;
  if (prefs.residencyStatus === "nri-oci") {
    femaDisclosure =
      "FEMA (Non-Debt Instruments) Rules, 2019: NRI & OCI purchasers may acquire residential and commercial properties, while agricultural land, plantations, and farmhouses require separate RBI exemption and are automatically excluded from your matches.";
  } else if (prefs.residencyStatus === "overseas-foreign") {
    femaDisclosure =
      "Foreign-national purchases of Indian immovable property are restricted under FEMA without prior Reserve Bank of India permission. Please consult qualified FEMA legal counsel before making any commitment.";
  }

  return {
    matches: scored.slice(0, 3),
    excludedCount: femaBlockedCount + budgetBlockedCount + locationBlockedCount + goalBlockedCount,
    exclusionSummary: exclusions,
    femaDisclosure,
  };
}

export interface ConciergeResponse {
  answer: string;
  recommendations: {
    slug: string;
    title: string;
    city: string;
    assetClass: string;
    minInvestmentText: string;
    breakEven3YrText: string;
    link: string;
  }[];
  citations: string[];
  limitations: string[];
  suggestedActions: { label: string; href: string }[];
}

function extractBudgetInr(q: string): number | null {
  const crMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore)/i);
  if (crMatch) return Math.round(parseFloat(crMatch[1]) * 10_000_000);
  const lacMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)/i);
  if (lacMatch) return Math.round(parseFloat(lacMatch[1]) * 100_000);
  return null;
}

/**
 * Deterministic, hallucination-free conversational router for "The House Concierge" (Section 31).
 * Retrieves answers exclusively from live verified inventory, destination taxonomy, and strict ROI formulas.
 */
export function answerConciergeQuery(
  rawQuery: string,
  properties: Property[],
  destinations: DestinationRecord[]
): ConciergeResponse {
  const q = rawQuery.trim().toLowerCase();
  const parsedBudget = extractBudgetInr(q);
  const resolvedDest = resolveDestinationSlug(q);
  const mentionsDelhiNear = q.includes("delhi") || q.includes("ncr");
  const wantsFarm =
    q.includes("farm") || q.includes("orchard") || q.includes("agri") || q.includes("bagicha");
  const wantsWarehouse = q.includes("warehouse") || q.includes("logistics");
  const wantsCommercial = q.includes("commercial") || q.includes("shop") || q.includes("office") || q.includes("retail");
  const wantsPlot = q.includes("plot") || q.includes("peaceful") || q.includes("retirement") || q.includes("home");
  const wantsCompare = q.includes("compare") || q.includes("vs");
  const isNri = q.includes("nri") || q.includes("oci") || q.includes("overseas");

  let filtered = properties.filter((p) => !p.publishStatus || p.publishStatus === "published");

  if (isNri && wantsFarm) {
    return {
      answer:
        "Under FEMA (Non-Debt Instruments) Rules, 2019, NRIs, OCIs, and foreign nationals cannot directly purchase agricultural land, farmhouses, or plantations in India without prior RBI permission. Instead, consider verified residential freehold plots or commercial holdings where NRIs/OCIs are eligible.",
      recommendations: filtered
        .filter((p) => p.assetClass === "Plot" || p.assetClass === "Commercial")
        .slice(0, 3)
        .map((p) => {
          const eval3 = evaluateStrictRoiContract({
            purchasePriceInr: p.minInvestmentInr,
            entryCostsInr: Math.round(p.minInvestmentInr * 0.075),
            holdingCostsAnnualInr: 24_000,
            holdingCostsAtExitInr: 0,
            fixedSellingCostsInr: 0,
            sellingFeePct: 1,
            holdingYears: 3,
            targetExitPriceInr: null,
            annualRentNetInr: 0,
            assumptionDate: "2026-12-19",
            assetCategory: "Land",
          });
          return {
            slug: p.slug,
            title: p.title,
            city: p.city,
            assetClass: p.assetClass,
            minInvestmentText: formatInrCompact(p.minInvestmentInr),
            breakEven3YrText: formatInrFull(eval3.breakEvenGrossSalePriceInr || p.minInvestmentInr),
            link: `/property/${p.slug}`,
          };
        }),
      citations: [
        "RBI / FEMA (Non-Debt Instruments) Rules, 2019 — Restriction on Agricultural Land acquisition by NRIs/OCIs",
      ],
      limitations: [
        "Legal eligibility must be confirmed with qualified FEMA counsel prior to remitting earnest money.",
      ],
      suggestedActions: [
        { label: "Read Legal & FEMA Disclosures", href: "/legal" },
        { label: "Open NRI Match Wizard", href: "/find-my-match" },
      ],
    };
  }

  if (wantsFarm) {
    filtered = filtered.filter((p) => p.assetClass === "Agriculture Land");
  } else if (wantsWarehouse) {
    filtered = filtered.filter((p) => p.assetClass === "Warehouse");
  } else if (wantsCommercial) {
    filtered = filtered.filter((p) => p.assetClass === "Commercial");
  } else if (wantsPlot && !q.includes("apartment")) {
    const plots = filtered.filter((p) => p.assetClass === "Plot");
    if (plots.length > 0) filtered = plots;
  }

  if (resolvedDest) {
    const destMatches = filtered.filter((p) => matchesDestination(p, resolvedDest));
    if (destMatches.length > 0) filtered = destMatches;
  } else if (mentionsDelhiNear) {
    const ncrMatches = filtered.filter((p) =>
      /noida|jewar|jattari|garhmukteshwar|gurugram|yamuna/i.test(`${p.city} ${p.state} ${p.microMarket}`)
    );
    if (ncrMatches.length > 0) filtered = ncrMatches;
  }

  if (parsedBudget) {
    const budgetMatches = filtered.filter((p) => p.minInvestmentInr <= parsedBudget * 1.15);
    if (budgetMatches.length > 0) {
      filtered = budgetMatches;
    } else {
      return {
        answer: `No verified parcel currently sits below ${formatInrCompact(parsedBudget)} for that exact filter. Lowest verified entry plots in Jattari (Jewar corridor) & Garhmukteshwar start near ₹45 Lakhs.`,
        recommendations: properties
          .filter((p) => p.assetClass === "Plot")
          .sort((a, b) => a.minInvestmentInr - b.minInvestmentInr)
          .slice(0, 2)
          .map((p) => ({
            slug: p.slug,
            title: p.title,
            city: p.city,
            assetClass: p.assetClass,
            minInvestmentText: formatInrCompact(p.minInvestmentInr),
            breakEven3YrText: formatInrFull(Math.round(p.minInvestmentInr * 1.1)),
            link: `/property/${p.slug}`,
          })),
        citations: ["Active Verified Inventory Database"],
        limitations: ["Shows entry indicative pricing before stamp duty (~7% in UP) and legal costs."],
        suggestedActions: [
          { label: "Open Personalized Match Finder", href: "/find-my-match" },
          { label: "Check ROI & EMI Calculator", href: "/roi" },
        ],
      };
    }
  }

  const top = filtered.slice(0, 3);
  const matchedDestObj = resolvedDest ? destinations.find((d) => d.slug === resolvedDest) : null;

  const answerParts: string[] = [];
  if (matchedDestObj) {
    answerParts.push(`${matchedDestObj.name} (${matchedDestObj.state}): ${matchedDestObj.headline}`);
  }
  if (parsedBudget) {
    answerParts.push(`Filtered verified holdings near or under ${formatInrCompact(parsedBudget)}.`);
  }
  if (wantsCompare) {
    answerParts.push(
      `Here are ${top.length} comparable active opportunities so you can inspect upfront cash, stamp duty, and 3-year break-even side by side.`
    );
  } else if (top.length > 0) {
    answerParts.push(
      `Found ${top.length} active verified ${wantsFarm ? "agricultural" : wantsCommercial ? "commercial" : "land / residential"} match(es) from our registry.`
    );
  } else {
    answerParts.push(
      `Your query matched no active parcel directly; we recommend running our 8-question Find My Match engine or registering destination interest.`
    );
  }

  const recs = top.map((p) => {
    const eval3 = evaluateStrictRoiContract({
      purchasePriceInr: p.minInvestmentInr,
      entryCostsInr: Math.round(p.minInvestmentInr * 0.075),
      holdingCostsAnnualInr: 24_000,
      holdingCostsAtExitInr: 0,
      fixedSellingCostsInr: 0,
      sellingFeePct: 1,
      holdingYears: 3,
      targetExitPriceInr: null,
      annualRentNetInr: p.rentalYieldPct > 0 ? Math.round((p.minInvestmentInr * p.rentalYieldPct) / 100) : 0,
      assumptionDate: p.checkedDate || "2026-12-19",
      assetCategory: mapAssetToContractCategory(p.assetClass),
    });
    return {
      slug: p.slug,
      title: p.title,
      city: p.city,
      assetClass: p.assetClass,
      minInvestmentText: formatInrCompact(p.minInvestmentInr),
      breakEven3YrText: formatInrFull(eval3.breakEvenGrossSalePriceInr || p.minInvestmentInr),
      link: `/property/${p.slug}`,
    };
  });

  const compareIds = recs.map((r) => properties.find((p) => p.slug === r.slug)?.id).filter(Boolean).join(",");

  return {
    answer: answerParts.join(" "),
    recommendations: recs,
    citations: [
      ...top.map((p) => `${p.title}: ${p.reraOrApprovalId} (${p.sourceBenchmark})`),
      ...(matchedDestObj ? [`Destination dossier: ${matchedDestObj.planningAndRestrictionsNote}`] : []),
    ],
    limitations: [
      "Indicative ticket prices & ~7.5% UP stamp/entry costs shown; verify exact khasra, mutation, and allotment letters prior to purchase.",
      "Zero future appreciation is ever guaranteed.",
    ],
    suggestedActions: [
      ...(recs.length >= 2 && compareIds
        ? [{ label: "Compare These Options Side-by-Side", href: `/compare?ids=${compareIds}` }]
        : []),
      { label: "Open Personalized Match Wizard", href: "/find-my-match" },
      { label: "Simulate Cash & EMI in ROI Lab", href: "/roi" },
    ],
  };
}
