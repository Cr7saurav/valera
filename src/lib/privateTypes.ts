export type PersonaMode = "investor" | "owner_occupier";
export type BriefGoal = "growth" | "income" | "luxury_living" | "combination";
export type VerdictStatus = "Shortlist" | "Investigate" | "Pass";
export type ClaimType =
  | "official_record"
  | "independently_verified"
  | "seller_claim"
  | "user_assumption"
  | "calculation"
  | "model_estimate"
  | "unknown";
export type EvidenceStatus = "verified" | "pending" | "conflicted" | "blocked";
export type CoverageReviewStatus = "reviewed" | "pending" | "blocked";

export interface RateResetEvent {
  month: number; // 1-based month when new nominal annual rate applies
  annualRatePct: number;
  mode: "recalculate_emi" | "extend_tenure";
}

export interface PartPaymentEvent {
  month: number;
  amountPaise: number;
}

export interface PrivateCostLineItems {
  agreementPricePaise: number;
  parkingAndClubPaise: number;
  fitOutPaise: number;
  brokeragePct: number;
  legalFeePaise: number;
  gstPct: number;
  stampDutyPct: number;
  registrationPct: number;
  maintenanceDepositPaise: number; // refundable/withheld deposit
  lenderProcessingFeePaise: number;
  reservePaise: number; // buyer liquidity reserve
  sellingCostPct: number;
  annualOperatingCostPaise: number;
  effectiveCapitalGainsTaxPct: number; // optional pre-tax if 0/unset
  includeTaxEstimate: boolean;
}

export interface FinancingPlanInput {
  mode: "all_cash" | "buyer_loan" | "staged_plan";
  loanPrincipalPaise: number;
  lenderValuationPaise?: number;
  eligibleLoanPaise?: number;
  nominalAnnualRatePct: number;
  tenureMonths: number;
  disbursementSchedule?: { month: number; pctOfPurchase: number; pctOfLoan: number }[];
  preEmiInterestOnlyDuringConstruction?: boolean;
  possessionMonth: number; // 1 = ready now; >1 = under construction
  leaseCommencementMonth: number; // rent only starts >= possessionMonth & leaseCommencementMonth
  monthlyGrossRentPaise: number;
  vacancyPct: number;
  rateResets?: RateResetEvent[];
  partPayments?: PartPaymentEvent[];
}

export interface MonthlyLedgerRow {
  month: number;
  dateIso: string;
  openingBalancePaise: number;
  loanDrawPaise: number;
  scheduledEmiPaise: number;
  interestPaise: number;
  principalRepaidPaise: number;
  partPaymentPaise: number;
  closingBalancePaise: number;
  purchaseInstallmentPaise: number;
  entryCostPaise: number;
  operatingCostPaise: number;
  grossRentPaise: number;
  unleveredCashFlowPaise: number;
  leveredCashFlowPaise: number;
  cumulativeOutlayPaise: number;
  activeRatePct: number;
}

export interface ExitSummary {
  horizonMonths: number;
  exitDateIso: string;
  salePricePaise: number;
  sellingCostPaise: number;
  loanPayoffPaise: number;
  exitTaxPaise: number;
  netSaleProceedsPaise: number;
  totalCashInvestedPaise: number; // sum of negative levered cash flows + upfront
  totalRentCollectedPaise: number;
  totalInterestPaidPaise: number;
  totalPrincipalRepaidPaise: number;
  peakMonthlyOutflowPaise: number;
  peakMonthlyOutflowMonth: number;
  cashTodayPaise: number;
  cashLaterBeforeExitPaise: number;
  netProfitPaise: number;
  unleveredNetProfitPaise: number;
  equityMultiple: number;
  noiYieldPct: number | null;
  noiDenominatorLabel: string;
  xirrPct: number | null;
  xirrExplanation: string;
  unleveredXirrPct: number | null;
  opportunityCostNpvPaise: number | null;
  isPreTax: boolean;
}

export interface BreakEvenResult {
  horizonMonths: number;
  leveredBreakEvenSalePaise: number;
  allCashBreakEvenSalePaise: number;
  requiredAnnualPriceGrowthPct: number;
  allCashRequiredAnnualGrowthPct: number;
  targetXirrBreakEvenSalePaise: number | null;
  targetXirrPct: number;
  maxFeasibleOfferPaise: number | null;
  maxOfferExplanation: string;
}

export interface FinanceModelOutput {
  formulaVersion: string;
  schedule: MonthlyLedgerRow[];
  firstMonthEmiPaise: number;
  exitSummary: ExitSummary;
  breakEven: BreakEvenResult;
  cashGapPaise: number;
}

export interface EvidenceClaimRecord {
  id: number;
  entityId: string;
  fieldName: string;
  valueText: string;
  unit: string;
  areaBasis: string;
  sourceUrl: string;
  docId: string;
  pageSection: string;
  publisher: string;
  observationDate: string;
  retrievalDate: string;
  geography: string;
  validityNote: string;
  usageRights: string;
  reviewer: string;
  conflictsText: string;
  claimType: ClaimType;
  status: EvidenceStatus;
  formulaVersion: string;
  inputsJson: string;
  version: number;
}

export interface CoverageRegisterRecord {
  entityId: string;
  propertyId: number;
  slug: string;
  marketingName: string;
  legalDeveloper: string;
  phaseLabel: string;
  registrationId: string;
  plotOrParcel: string;
  district: string;
  towerRange: string;
  unitRange: string;
  assetClass: string;
  reviewStatus: CoverageReviewStatus;
  statusReason: string;
  parcelVerificationStatus: "verified" | "pending_survey" | "ambiguous_conflict";
  crsCode: string;
  alignmentResidualM: number | null;
  footprintRights: string;
  sourceDate: string;
  reviewer: string;
  version: number;
}

export interface PrivateBuyerConstraints {
  personaMode: PersonaMode;
  goal: BriefGoal;
  allInBudgetPaise: number;
  cashAvailablePaise: number;
  emiCeilingPaise: number;
  holdingMonths: number;
  possessionDeadline: string; // e.g. "2028-12-31" or "ready"
  preferredLocation: string;
  nonNegotiables: string[];
  exitFlexibility: "liquid_resale_needed" | "can_hold_5y_plus" | "end_use_primary";
  targetXirrPct: number;
  opportunityCostPct: number;
  weights: {
    downsideProtection: number;
    liquidity: number;
    income: number;
    entryValue: number;
    locationCommute: number;
  };
}
