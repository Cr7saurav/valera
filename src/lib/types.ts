export const ASSET_CLASSES = [
  "Residential",
  "Plot",
  "Agriculture Land",
  "Commercial",
  "Warehouse",
] as const;

export type AssetClass = (typeof ASSET_CLASSES)[number];

export type RiskTier = "Core" | "Core-Plus" | "Value-Add" | "Opportunistic";

export interface ConnectivityPoint {
  label: string;
  distance: string;
}

export interface UpcomingCatalyst {
  name: string;
  timeline: string;
  impact: string;
}

export interface PropertyGalleryAngle {
  angle: "Frontage" | "Aerial" | "Approach Road" | "Site Map" | "Floor Plan" | "Lobby / Interior";
  url: string;
  caption: string;
  provenance: string;
}

export interface FloorPlanVariant {
  label: string;
  area: string;
  priceInr: number;
  monthlyRentRange: string;
  yieldPct: number;
  layoutImageUrl: string;
  bestFor: string;
}

export interface Property {
  id: number;
  slug: string;
  title: string;
  assetClass: AssetClass;
  city: string;
  state: string;
  microMarket: string;
  latitude: number;
  longitude: number;
  areaDisplay: string;
  unitLabel: string;
  entryRateInr: number;
  marketBenchmarkInr: number;
  catalystTag: string;
  sourceBenchmark: string;
  nearbyProjects: string[];
  developerName: string;
  developerSlug: string;
  projectStatus: string;
  projectTheme: string;
  reraOrApprovalId: string;
  unitConfigurations: string;
  allInChargesNote: string;
  projectUniqueness: string;
  investorVerdict: string;
  floorPlans: FloorPlanVariant[];
  currentRentalInfo: string;
  appreciationThesis: string;
  connectivity: ConnectivityPoint[];
  upcomingProjects: UpcomingCatalyst[];
  totalValuationInr: number;
  minInvestmentInr: number;
  targetIrr: number;
  rentalYieldPct: number;
  appreciationPct: number;
  holdingPeriodYears: number;
  occupancyPct: number;
  fundedPct: number;
  riskTier: RiskTier;
  titleStatus: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  isFeatured: boolean;
  publishStatus?: PublishStatus;
  parcelSubtype?: string;
  checkedDate?: string;
  uncertaintyNote?: string;
  gallery?: PropertyGalleryAngle[];
  siteMapUrl?: string;
  submittedByUserId?: number | null;
  ownerOrBrokerOrg?: string;
  createdAt: string;
}

export type PublishStatus =
  | "draft"
  | "review"
  | "published"
  | "stale"
  | "sold"
  | "withdrawn";

export interface SeedPropertyInput {
  slug: string;
  title: string;
  assetClass: AssetClass;
  city: string;
  state: string;
  microMarket: string;
  latitude: number;
  longitude: number;
  areaDisplay: string;
  unitLabel: string;
  entryRateInr: number;
  marketBenchmarkInr: number;
  catalystTag: string;
  sourceBenchmark: string;
  nearbyProjects: string[];
  developerName: string;
  developerSlug?: string;
  projectStatus?: string;
  projectTheme?: string;
  reraOrApprovalId: string;
  unitConfigurations: string;
  allInChargesNote: string;
  projectUniqueness: string;
  investorVerdict: string;
  floorPlans: FloorPlanVariant[];
  currentRentalInfo: string;
  appreciationThesis: string;
  connectivity: ConnectivityPoint[];
  upcomingProjects: UpcomingCatalyst[];
  totalValuationInr: number;
  minInvestmentInr: number;
  targetIrr: number;
  rentalYieldPct: number;
  appreciationPct: number;
  holdingPeriodYears: number;
  occupancyPct: number;
  fundedPct: number;
  riskTier: RiskTier;
  titleStatus: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  isFeatured: boolean;
}

export interface BuilderProfile {
  slug: string;
  rank: number;
  name: string;
  shortName: string;
  tagline: string;
  headquarters: string;
  established: string;
  deliveredSqFt: string;
  ratingLabel: string;
  reraTrackRecord: string;
  themeColor: string;
  themeGradient: string;
  badgeBg: string;
  signatureStyle: string;
  description: string;
  corridors: string[];
  isTopTen: boolean;
}

export interface LocationHub {
  slug: string;
  label: string;
  shortLabel: string;
  stateLabel: string;
  headline: string;
  catalyst: string;
  cities: string[];
  lat: number;
  lng: number;
  zoom: number;
}

export type UserRole = "investor" | "admin" | "crm" | "broker" | "owner";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  role: UserRole;
  createdAt: string;
}

export interface Investment {
  id: number;
  userId: number;
  propertyId: number;
  amountInr: number;
  holdingYears: number;
  reinvestYield: boolean;
  projectedValueInr: number;
  status: "Active" | "Reserved";
  createdAt: string;
  property?: Property;
}

export interface Inquiry {
  id: number;
  userId: number | null;
  propertyId: number | null;
  name: string;
  email: string;
  phone: string;
  city?: string;
  investmentBudget: string;
  investmentGoal?: string;
  financingMode?: string;
  preferredConfig?: string;
  visitSlot?: string;
  message: string;
  status: string;
  adminNotes?: string;
  leadScore?: number;
  createdAt: string;
  propertyTitle?: string | null;
}

export interface RoiYearRow {
  year: number;
  investedCapital: number;
  annualRentalIncome: number;
  cumulativeRentalIncome: number;
  propertyValue: number;
  totalWealth: number;
  netGain: number;
}

export interface RoiProjection {
  principal: number;
  closingCostsInr: number;
  totalCashOutlayInr: number;
  years: number;
  rentalYieldPct: number;
  netRentalYieldPct: number;
  appreciationPct: number;
  effectiveIrrPct: number;
  realInflationAdjIrrPct: number;
  finalPropertyValue: number;
  totalRentalEarned: number;
  finalTotalWealth: number;
  netProfit: number;
  wealthMultiple: number;
  yearlyBreakdown: RoiYearRow[];
}
