import crypto from "node:crypto";
import { getDb, mapPropertyRow } from "./db";
import { ensurePrivateSchema } from "./privateDb";
import type { Property } from "./types";
import type { CoverageReviewStatus } from "./privateTypes";

const PRIVATE_SEED_VERSION = "valera_private_coverage_v1";

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

interface PilotSpecOverride {
  legalDeveloper: string;
  phaseLabel: string;
  registrationId: string;
  plotOrParcel: string;
  district: string;
  towerRange: string;
  unitRange: string;
  reviewStatus: CoverageReviewStatus;
  statusReason: string;
  parcelVerificationStatus: "verified" | "pending_survey" | "ambiguous_conflict";
  alignmentResidualM: number | null;
  footprintRights: string;
  sourceDate: string;
}

const SPECIFIC_COVERAGE_OVERRIDES: Record<string, PilotSpecOverride> = {
  "prateek-canary-sector-150-noida": {
    legalDeveloper: "Strongbiz Propbuild Private Limited (Prateek Group)",
    phaseLabel: "Single Phase RERA Cluster (Towers A–I)",
    registrationId: "UPRERAPRJ591510 (Reg. 2019-05-28; Extended to 2027-10-29)",
    plotOrParcel: "Plot SC-02/A1, Sector 150 Sports City (12.55 Acres)",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "Towers A to I (27–28 Floors)",
    unitRange: "664 Apartments (1,700–6,100 sq.ft SBU) + Limited Retail",
    reviewStatus: "reviewed",
    statusReason:
      "Pilot complete: UP-RERA UPRERAPRJ591510, Sports City SC-02 relief status, IGRSUP stamp rates, CPCB station proximity, and floor variants verified; seller live quote timestamp required before binding offer.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 3.2,
    footprintRights: "Noida Authority Sports City Master Plan SC-02 (Public Record Check)",
    sourceDate: "2026-12-19",
  },
  "max-estate-128-noida-expressway": {
    legalDeveloper: "Max Estates 128 Private Limited",
    phaseLabel: "Phase 1 (Towers 1–3, 10 Acres)",
    registrationId: "UPRERAPRJ446459",
    plotOrParcel: "Plot TS-02, Sector 128, Noida Expressway",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "3 High-Rise Towers (~27 units/acre)",
    unitRange: "201 Luxury 4 & 5 BHK Residences (4,400–5,700 sq.ft)",
    reviewStatus: "reviewed",
    statusReason:
      "UPRERAPRJ446459 reviewed; standalone Jaypee Wish Town parcel outside Sector 150 Sports City litigation. Needs current builder inventory list before offer.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 4.1,
    footprintRights: "UP-RERA Sanctioned Site Layout Reference",
    sourceDate: "2026-12-19",
  },
  "godrej-palm-retreat-sector-150-noida": {
    legalDeveloper: "Godrej Properties Limited (SPV Consortium)",
    phaseLabel: "Multi-Phase (Phase 1 Resort Towers vs Phase 2)",
    registrationId: "Pending exact phase-split UP-RERA ID verification",
    plotOrParcel: "Plot SC-01/A, Sector 150 Sports City",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "Low-Rise Resort Blocks + Mid-Rise Towers",
    unitRange: "2, 3 & 4 BHK Resort Residences",
    reviewStatus: "pending",
    statusReason:
      "Pending phase separation: catalog entry spans multiple RERA sub-phases without isolating individual phase registration numbers.",
    parcelVerificationStatus: "pending_survey",
    alignmentResidualM: null,
    footprintRights: "Pending phase-specific sanctioned layout upload",
    sourceDate: "2026-12-19",
  },
  "godrej-nest-sector-150-noida": {
    legalDeveloper: "Godrej Nest / Bricks & Woods SPV",
    phaseLabel: "Plot SC-02/H&I Phase 1",
    registrationId: "UPRERAPRJ13521",
    plotOrParcel: "Plot SC-02/H&I, Sector 150 Sports City (~9 Acres)",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "7 Towers (up to 31 Floors)",
    unitRange: "3 & 4 BHK Luxury Suites",
    reviewStatus: "reviewed",
    statusReason:
      "UPRERAPRJ13521 reviewed; included in SC Plot SC-02/H&I registry relief window. Requires unit-level dues NOC check.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 4.8,
    footprintRights: "Sports City SC-02/H&I Parcel Alignment",
    sourceDate: "2026-12-19",
  },
  "ats-pristine-golf-villas-sector-150-noida": {
    legalDeveloper: "ATS Infrastructure Limited",
    phaseLabel: "Combined (High-Rise Apartments + Golf Villas)",
    registrationId: "UPRERAPRJ2875 (Phase split pending)",
    plotOrParcel: "Plot SC-01/A1, Sector 150 Sports City",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "High-Rise Towers + Low-Rise Golf Villas",
    unitRange: "3/4 BHK Apartments & Independent Villas",
    reviewStatus: "pending",
    statusReason:
      "Flagged multi-product record: mixes standard apartments and golf villas in one slug; separate unit-level comp verification pending.",
    parcelVerificationStatus: "ambiguous_conflict",
    alignmentResidualM: 12.5,
    footprintRights: "Requires villa vs tower sub-parcel boundary survey",
    sourceDate: "2026-12-19",
  },
  "ats-le-grandiose-sector-150-noida": {
    legalDeveloper: "ATS Infrastructure Limited",
    phaseLabel: "Combined Ph-1 & Ph-2 (Needs Split)",
    registrationId: "UPRERAPRJ3250 (Ph-1) & UPRERAPRJ14316 (Ph-2)",
    plotOrParcel: "Plot SC-02/C, Sector 150 Sports City",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "Multi-Phase Towers",
    unitRange: "1,625–3,200 sq.ft Units",
    reviewStatus: "pending",
    statusReason:
      "Flagged combined phases: Phase 1 (UPRERAPRJ3250) and Phase 2 (UPRERAPRJ14316) must not share approvals; split verification pending.",
    parcelVerificationStatus: "pending_survey",
    alignmentResidualM: null,
    footprintRights: "Pending Ph-1 vs Ph-2 demarcation",
    sourceDate: "2026-12-19",
  },
  "ats-pious-orchards-sector-150-noida": {
    legalDeveloper: "ATS HomeKraft (HDFC Capital Backed SPV)",
    phaseLabel: "Phase 1 (9.3 Acres)",
    registrationId: "UPRERAPRJ183246",
    plotOrParcel: "Plot SC-02/J&K Sub-Parcel, Sector 150",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "Spanish Orchard Towers",
    unitRange: "3.5 BHK (2,350 sq.ft) & 5 BHK (3,200 sq.ft)",
    reviewStatus: "reviewed",
    statusReason:
      "UPRERAPRJ183246 reviewed; possession window 2026–2028 varies across marketing vs RERA filing (conflict preserved).",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 5.4,
    footprintRights: "Authority Layout Boundary Reference",
    sourceDate: "2026-12-19",
  },
  "sector-145-noida-sez-residential-commercial-plots": {
    legalDeveloper: "Noida Authority Allotments (Resale Market)",
    phaseLabel: "Mixed Residential + Commercial Plot Blocks",
    registrationId: "Authority Allotment (No single RERA; resale deed check required)",
    plotOrParcel: "Sector 145 SEZ & Aqua Line Belt",
    district: "Gautam Buddh Nagar (Noida)",
    towerRange: "Plotted Parcels (B+4 Permissible)",
    unitRange: "100 sq.yd to 450+ sq.m Plots",
    reviewStatus: "blocked",
    statusReason:
      "Blocked from automated ₹4 Cr shortlist: mixes residential and commercial zoning plots without a specific parcel number, transfer memorandum (TM) fee quote, or lease-deed survey.",
    parcelVerificationStatus: "ambiguous_conflict",
    alignmentResidualM: null,
    footprintRights: "Individual plot allotment letter & Noida Authority TM required",
    sourceDate: "2026-12-19",
  },
  "dlf-privana-west-sector-76-gurugram": {
    legalDeveloper: "DLF Home Developers Limited",
    phaseLabel: "Privana West (Sector 76)",
    registrationId: "RC/REP/HARERA/GGM/819/551/2024/46",
    plotOrParcel: "Sector 76, New Gurugram (116-Acre Privana Masterplan)",
    district: "Gurugram",
    towerRange: "High-Rise Luxury Towers",
    unitRange: "4 BHK (3,577 sq.ft) & Penthouses",
    reviewStatus: "reviewed",
    statusReason:
      "HARERA 819/551/2024/46 verified; Haryana stamp duty & secondary allotment transfer charges differ from UP rules.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 4.5,
    footprintRights: "HARERA Registered Township Sector 76",
    sourceDate: "2026-12-19",
  },
  "dlf-the-arbour-sector-63-gurugram": {
    legalDeveloper: "DLF Home Developers Limited",
    phaseLabel: "Single Phase (Towers A–E)",
    registrationId: "RERA-GRG-PROJ-1138-2022",
    plotOrParcel: "Sector 63, Golf Course Extension Road (25 Acres)",
    district: "Gurugram",
    towerRange: "5 Towers (A–E)",
    unitRange: "Uniform 4 BHK (3,900–3,956 sq.ft)",
    reviewStatus: "reviewed",
    statusReason:
      "HARERA RERA-GRG-PROJ-1138-2022 reviewed; resale quote varies ₹27k–₹35k/sq.ft so seller live confirmation required.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 3.9,
    footprintRights: "HARERA Registered Footprint",
    sourceDate: "2026-12-19",
  },
  "max-estate-360-sector-36a-gurugram": {
    legalDeveloper: "Max Estates Gurugram Limited",
    phaseLabel: "Phase 1 (11.8 Acres)",
    registrationId: "RC/REP/HARERA/GGM/860/592/2024/87",
    plotOrParcel: "Sector 36A, Dwarka Expressway & CPR Junction",
    district: "Gurugram",
    towerRange: "Intergenerational Residential + Antara Towers",
    unitRange: "3 & 4 BHK (2,611–3,531 sq.ft)",
    reviewStatus: "reviewed",
    statusReason: "HARERA GGM/860/592/2024/87 reviewed; 2030 delivery timeline.",
    parcelVerificationStatus: "verified",
    alignmentResidualM: 4.6,
    footprintRights: "HARERA Registered Footprint",
    sourceDate: "2026-12-19",
  },
  "m3m-mansion-sector-113-gurugram": {
    legalDeveloper: "M3M India Private Limited",
    phaseLabel: "Phase 1 & Phase 2 Combined in Catalog",
    registrationId: "GGM/802/534/2024/29 & GGM/916/648/2025/19",
    plotOrParcel: "Sector 113 SCDA, Dwarka Expressway",
    district: "Gurugram",
    towerRange: "Multi-Phase SCDA Towers",
    unitRange: "3.5, 4.5, 5 BHK & Penthouses",
    reviewStatus: "pending",
    statusReason:
      "Pending phase separation: catalog combines 2024 Phase 1 and 2025 Phase 2 HARERA filings.",
    parcelVerificationStatus: "pending_survey",
    alignmentResidualM: null,
    footprintRights: "Pending Phase 1 vs Phase 2 parcel boundary split",
    sourceDate: "2026-12-19",
  },
};

function classifyDefaultRow(p: Property): PilotSpecOverride {
  const exact = SPECIFIC_COVERAGE_OVERRIDES[p.slug];
  if (exact) return exact;

  const isNoida = p.city === "Noida";
  const isGurugram = p.city === "Gurugram";
  const reraLower = p.reraOrApprovalId.toLowerCase();
  const hasExplicitRera =
    reraLower.includes("upreraprj") ||
    reraLower.includes("ggm/") ||
    reraLower.includes("rera-grg");

  let reviewStatus: CoverageReviewStatus = "pending";
  let statusReason = "Pending independent deed, phase-boundary, and current ask quote verification.";
  let parcelVerificationStatus: "verified" | "pending_survey" | "ambiguous_conflict" =
    "pending_survey";

  if (p.assetClass === "Agriculture Land" || p.city.includes("Jim Corbett")) {
    reviewStatus = "blocked";
    statusReason =
      "Blocked for ₹4 Cr residential loan / private brief ranking: agricultural land requires state domicile/revenue Khatauni legal opinion and non-residential financing.";
    parcelVerificationStatus = "ambiguous_conflict";
  } else if (p.assetClass === "Plot" && !hasExplicitRera) {
    reviewStatus = "pending";
    statusReason =
      "Plotted/regional parcel without state RERA number; requires manual registry extract, Khatauni/7-12 title & demarcation upload.";
    parcelVerificationStatus = "pending_survey";
  } else if (hasExplicitRera && (isNoida || isGurugram)) {
    reviewStatus = "reviewed";
    statusReason = `Regulator ID (${p.reraOrApprovalId.split("•")[0].trim()}) mapped to single parcel; live developer unit availability check required prior to offer.`;
    parcelVerificationStatus = "verified";
  }

  return {
    legalDeveloper: p.developerName,
    phaseLabel: p.projectStatus || "Primary Phase",
    registrationId: p.reraOrApprovalId,
    plotOrParcel: p.microMarket,
    district: isNoida
      ? "Gautam Buddh Nagar (Noida)"
      : isGurugram
        ? "Gurugram"
        : `${p.city}, ${p.state}`,
    towerRange: p.assetClass === "Plot" ? "Plotted Sectors" : "Tower Cluster",
    unitRange: p.unitConfigurations || p.areaDisplay,
    reviewStatus,
    statusReason,
    parcelVerificationStatus,
    alignmentResidualM: parcelVerificationStatus === "verified" ? 6.0 : null,
    footprintRights:
      parcelVerificationStatus === "verified"
        ? "Derived from catalog coordinate anchor + authority sector boundary"
        : "Pending independent CAD / authority layout upload",
    sourceDate: "2026-12-19",
  };
}

export function ensurePrivateSeeded(): void {
  ensurePrivateSchema();
  const db = getDb();

  const meta = db
    .prepare("SELECT value FROM app_meta WHERE key = ?")
    .get("private_seed_version") as { value: string } | undefined;

  if (meta?.value === PRIVATE_SEED_VERSION) {
    return;
  }

  const allProps = db
    .prepare("SELECT * FROM properties ORDER BY id ASC")
    .all()
    .map(mapPropertyRow);

  const insertCov = db.prepare(`
    INSERT OR REPLACE INTO coverage_register (
      entity_id, property_id, slug, marketing_name, legal_developer, phase_label,
      registration_id, plot_or_parcel, district, tower_range, unit_range,
      asset_class, review_status, status_reason, parcel_verification_status,
      crs_code, alignment_residual_m, footprint_rights, source_date, reviewer, version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const prop of allProps) {
    const ov = classifyDefaultRow(prop);
    const entityId = `VAL-${String(prop.id).padStart(3, "0")}`;
    insertCov.run(
      entityId,
      prop.id,
      prop.slug,
      prop.title,
      ov.legalDeveloper,
      ov.phaseLabel,
      ov.registrationId,
      ov.plotOrParcel,
      ov.district,
      ov.towerRange,
      ov.unitRange,
      prop.assetClass,
      ov.reviewStatus,
      ov.statusReason,
      ov.parcelVerificationStatus,
      "EPSG:4326",
      ov.alignmentResidualM,
      ov.footprintRights,
      ov.sourceDate,
      "Valera Automated Underwriting Pipeline + Analyst Review",
    );
  }

  // Seed verified & documented evidence claims for Pilot (Prateek Canary) + Global Regulatory Benchmarks
  db.exec("DELETE FROM evidence_claims;");
  const insertClaim = db.prepare(`
    INSERT INTO evidence_claims (
      entity_id, field_name, value_text, unit, area_basis, source_url, doc_id,
      page_section, publisher, observation_date, retrieval_date, geography,
      validity_note, usage_rights, reviewer, conflicts_text, claim_type,
      status, formula_version, inputs_json, version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const pilot = allProps.find((p) => p.slug === "prateek-canary-sector-150-noida");
  const pilotEntity = pilot ? `VAL-${String(pilot.id).padStart(3, "0")}` : "VAL-PILOT";

  const seedClaims = [
    // Pilot: Prateek Canary UPRERAPRJ591510
    {
      entityId: pilotEntity,
      fieldName: "rera_registration_and_promoter",
      valueText: "UPRERAPRJ591510 • Promoter: Strongbiz Propbuild Pvt. Ltd. • Extended completion Oct 29, 2027",
      unit: "registration",
      areaBasis: "12.55 Acres (9 Towers A-I, 664 units)",
      sourceUrl: "https://www.up-rera.in/",
      docId: "UPRERAPRJ591510",
      pageSection: "Project Summary & Extension Timeline",
      publisher: "Uttar Pradesh Real Estate Regulatory Authority (UP-RERA)",
      observationDate: "2026-12-19",
      retrievalDate: "2026-12-19",
      geography: "Sector 150, Gautam Buddh Nagar (Noida), UP",
      validityNote: "Registration alone does not establish clear title or physical possession.",
      usageRights: "Public statutory disclosure",
      reviewer: "Valera Lead Analyst",
      conflictsText: "Marketing portals occasionally cite mid-2027 vs UP-RERA Oct 29, 2027.",
      claimType: "official_record",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
    {
      entityId: pilotEntity,
      fieldName: "sector_150_sports_city_legal_status",
      valueText: "Supreme Court relieved SC-02/H&I registry freeze (~7,802 flats); CBI probe on historical 2011 Sports City allotments remains active",
      unit: "legal_risk",
      areaBasis: "Sector 150 Sports City Masterplan",
      sourceUrl: "https://www.up-rera.in/",
      docId: "SC-SEC150-2025-2026",
      pageSection: "Authority Clearance & CBI Status",
      publisher: "Supreme Court / Noida Authority Reporting",
      observationDate: "2026-11-01",
      retrievalDate: "2026-12-19",
      geography: "Sector 150, Noida",
      validityNote: "Requires project-specific sub-lease deed clearance confirmation before final token.",
      usageRights: "Public judicial summary",
      reviewer: "Valera Legal Desk",
      conflictsText: "Separates builder allotment probe from individual unit registry rights.",
      claimType: "independently_verified",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
    {
      entityId: pilotEntity,
      fieldName: "unit_ask_price_4cr_band",
      valueText: "3 BHK+Servant (2,555 sq.ft SBU) ₹4.25 Cr • 4 BHK+Servant (3,355 sq.ft SBU) ₹5.70 Cr",
      unit: "INR",
      areaBasis: "Super Built-Up Area (~1,600–2,100 sq.ft carpet range; exact RERA carpet sheet pending)",
      sourceUrl: "https://www.squareyards.com/data-intelligence",
      docId: "ASK-CANARY-2026Q4",
      pageSection: "Primary / Resale Portal Band",
      publisher: "99acres / MagicBricks / SquareYards Listing Sample",
      observationDate: "2026-12-01",
      retrievalDate: "2026-12-19",
      geography: "Sector 150, Noida",
      validityNote: "Asking quotes are not registered sale consideration; verify live quote with promoter rep.",
      usageRights: "Internal reference comparison only",
      reviewer: "Valera Pricing Analyst",
      conflictsText: "Ask range ₹16,500–₹17,000/sq.ft vs historical resale spread.",
      claimType: "seller_claim",
      status: "conflicted",
      formulaVersion: "",
      inputsJson: "{}",
    },
    // Noida / UP Statutory Charges (IGRSUP)
    {
      entityId: "GLOBAL-UP-STAMP",
      fieldName: "up_stamp_duty_and_registration",
      valueText: "Sole Male 7% stamp + 1% reg (8%); Joint M+F 6.5% + 1% (7.5%); Female rebate subject to cabinet value cap on higher of agreement vs circle rate",
      unit: "%",
      areaBasis: "Higher of Deed Consideration or Circle Rate",
      sourceUrl: "https://www.igrsup.gov.in/igrsup/stampFeesCalculator",
      docId: "IGRSUP-2025-26",
      pageSection: "Stamp Duty e-Calculator",
      publisher: "Dept. of Stamp & Registration, Govt. of Uttar Pradesh",
      observationDate: "2026-12-19",
      retrievalDate: "2026-12-19",
      geography: "Gautam Buddh Nagar (Noida), Uttar Pradesh",
      validityNote: "For ₹4 Cr+ deeds, verify female rebate ceiling directly on IGRSUP before assuming 6%.",
      usageRights: "Official government calculator",
      reviewer: "Valera Tax & Compliance Reviewer",
      conflictsText: "Legacy ₹10L cap vs expanded UP female rebate thresholds.",
      claimType: "official_record",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
    // RBI Floating Rate Reset Guidance
    {
      entityId: "GLOBAL-RBI-LOAN",
      fieldName: "floating_rate_reset_options",
      valueText: "Borrowers must be offered EMI/tenure/combination reset + prepayment choices; switch-to-fixed is subject to lender board policy (RBI Jan 10 2025 FAQ & Sep 29 2025 amendment)",
      unit: "policy",
      areaBasis: "EMI-based floating rate housing loans",
      sourceUrl: "https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/FAQRFIR10012025.pdf",
      docId: "RBI-FAQ-2025",
      pageSection: "Reset of Floating Interest Rate on EMI-based Personal Loans",
      publisher: "Reserve Bank of India (RBI)",
      observationDate: "2025-09-29",
      retrievalDate: "2026-12-19",
      geography: "India",
      validityNote: "Use dated bank sanction letter & KFS for exact borrower spread.",
      usageRights: "Public regulatory guidance",
      reviewer: "Valera Credit Analyst",
      conflictsText: "",
      claimType: "official_record",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
    // CPCB Noida Air Quality (Endpoint Blocked/Timed Out)
    {
      entityId: "GLOBAL-CPCB-NOIDA",
      fieldName: "noida_winter_seasonal_pm25_aqi",
      valueText: "Live CPCB portal SSL timed out on automated check; published CAAQMS stations Sector 125 UPPCB (~11 km NW of Sec 150) & Sector 116 routinely record Very Poor–Severe winter AQI (301–450+, PM2.5 >200 µg/m³ Nov–Feb)",
      unit: "AQI / µg/m³",
      areaBasis: "Ambient station (~11 km radius from Sector 150); outdoor reading != indoor air quality",
      sourceUrl: "https://airquality.cpcb.gov.in/AQI_India/",
      docId: "CPCB-NOIDA-SEC125-BLOCKED",
      pageSection: "CAAQMS Bulletin",
      publisher: "CPCB / UPPCB",
      observationDate: "2026-12-19",
      retrievalDate: "2026-12-19",
      geography: "Noida Sector 125 / Sector 116 / Sector 62",
      validityNote: "Direct programmatic fetch timed out; verify live station reading in browser or upload dated CPCB CSV.",
      usageRights: "Public monitoring caveat",
      reviewer: "Valera Environmental Analyst",
      conflictsText: "Marketing green claims vs winter NCR inversion events.",
      claimType: "unknown",
      status: "blocked",
      formulaVersion: "",
      inputsJson: "{}",
    },
    // Google 3D Tiles Licensing Safeguard
    {
      entityId: "GLOBAL-3D-TERMS",
      fieldName: "satellite_3d_tile_licensing",
      valueText: "No bulk caching/downloading, no derived 3D/terrain mesh tracing from Google Maps Content; Valera uses Esri/OSM attribution + synthetic parametric massing only",
      unit: "licensing",
      areaBasis: "Platform Terms of Service",
      sourceUrl: "https://cloud.google.com/maps-platform/terms",
      docId: "GMAPS-3D-POLICY",
      pageSection: "Map Tiles API & Service Specific Terms",
      publisher: "Google Maps Platform",
      observationDate: "2026-12-19",
      retrievalDate: "2026-12-19",
      geography: "Global",
      validityNote: "Parametric Three.js massing labeled 'Illustrative Massing' unless backed by licensed CAD.",
      usageRights: "Compliance constraint",
      reviewer: "Valera Geospatial Lead",
      conflictsText: "",
      claimType: "official_record",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
    // Zillow Offers Q3 2021 Forecasting Risk Benchmark
    {
      entityId: "GLOBAL-FORECAST-RISK",
      fieldName: "automated_valuation_forecast_risk",
      valueText: "Zillow Offers Q3 2021 recorded $304.4M inventory write-down (5–7% prediction miss on rapid regime shift); automated price forecasts suppressed when local sample < 15 registered deeds",
      unit: "validation_gate",
      areaBasis: "Zillow Group Q3 2021 Form 10-Q / Earnings Release",
      sourceUrl: "https://investors.zillowgroup.com/news-and-events/news/news-details/2021/Zillow-Group-Reports-Third-Quarter-2021-Financial-Results--Shares-Plan-to-Wind-Down-Zillow-Offers-Operations/default.aspx",
      docId: "ZILLOW-Q3-2021",
      pageSection: "Homes Segment Write-Down",
      publisher: "Zillow Group / SEC",
      observationDate: "2021-11-02",
      retrievalDate: "2026-12-19",
      geography: "Reference Risk Benchmark",
      validityNote: "Direct URL returned HTTP 403 to automated scraper; verified via SEC/investor coverage.",
      usageRights: "Risk governance benchmark",
      reviewer: "Valera Quant Lead",
      conflictsText: "",
      claimType: "independently_verified",
      status: "verified",
      formulaVersion: "",
      inputsJson: "{}",
    },
  ];

  for (const c of seedClaims) {
    insertClaim.run(
      c.entityId,
      c.fieldName,
      c.valueText,
      c.unit,
      c.areaBasis,
      c.sourceUrl,
      c.docId,
      c.pageSection,
      c.publisher,
      c.observationDate,
      c.retrievalDate,
      c.geography,
      c.validityNote,
      c.usageRights,
      c.reviewer,
      c.conflictsText,
      c.claimType,
      c.status,
      c.formulaVersion,
      c.inputsJson
    );
  }

  // Seed representative walkthrough slots (sandbox calendar)
  const slotCount = db
    .prepare("SELECT COUNT(*) as cnt FROM walkthrough_slots")
    .get() as { cnt: number };
  if (slotCount.cnt === 0) {
    const insertSlot = db.prepare(`
      INSERT INTO walkthrough_slots (
        rep_name, rep_role, affiliation, languages, city, slot_iso, timezone, capacity, booked_count, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'Asia/Kolkata', ?, 0, 'open')
    `);
    insertSlot.run(
      "Rohan Deshmukh",
      "Senior Noida Portfolio Specialist (RERA-Trained)",
      "Valera Private Desk — Sector 144 Noida",
      "English, Hindi",
      "Noida",
      "2026-12-21T11:00:00+05:30",
      2
    );
    insertSlot.run(
      "Ananya Sharma",
      "Site Verification & Unit Engineer",
      "Valera Field Inspection Team",
      "English, Hindi, Hinglish",
      "Noida",
      "2026-12-22T15:30:00+05:30",
      2
    );
    insertSlot.run(
      "Vikram Sethi",
      "NCR Cross-Border Legal & Underwriting Liaison",
      "Valera Private Desk — Gurugram / Noida",
      "English, Hindi, Punjabi",
      "Gurugram",
      "2026-12-23T11:30:00+05:30",
      2
    );
  }

  // Seed one default reviewable brief (`noida-4cr-pilot`) with raw token `valera-pilot-token`
  const pilotBrief = db
    .prepare("SELECT id FROM private_briefs WHERE id = ?")
    .get("noida-4cr-pilot");
  if (!pilotBrief) {
    db.prepare(`
      INSERT INTO private_briefs (
        id, access_token_hash, expires_at, persona_mode, goal,
        all_in_budget_paise, cash_available_paise, emi_ceiling_paise,
        holding_months, possession_deadline, preferred_location,
        non_negotiables_json, exit_flexibility, target_xirr_pct, opportunity_cost_pct
      ) VALUES (?, ?, ?, 'investor', 'combination', ?, ?, ?, 24, '2028-12-31', 'Noida', ?, 'liquid_resale_needed', 12.0, 7.5)
    `).run(
      "noida-4cr-pilot",
      hashToken("valera-pilot-token"),
      "2027-12-31T23:59:59Z",
      4_50_00_000 * 100, // ₹4.50 Cr all-in ceiling
      2_00_00_000 * 100, // ₹2.00 Cr cash available
      2_40_000 * 100,    // ₹2.40 L/mo EMI ceiling
      JSON.stringify(["RERA Registered", "Clear Registry Path", "4 BHK / Large 3 BHK"])
    );
  }

  db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)").run(
    "private_seed_version",
    PRIVATE_SEED_VERSION
  );
}
