import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import { resolveDeveloperSlug } from "./builders";
import { TOP_BUILDER_EXPANSION_PROJECTS } from "./new-projects-seed";
import { DEFAULT_DESTINATIONS, type CollectionSlug, type DestinationRecord } from "./placeTaxonomy";
import { calculateRoiProjection } from "./roi";
import type {
  AssetClass,
  ConnectivityPoint,
  FloorPlanVariant,
  Property,
  PropertyGalleryAngle,
  PublishStatus,
  RiskTier,
  SeedPropertyInput,
  UpcomingCatalyst,
} from "./types";

const globalForDb = globalThis as unknown as {
  __valeraDb?: DatabaseSync;
};

function getDbPath(): string {
  if (process.env.VALERA_DB_PATH) {
    const customDir = path.dirname(process.env.VALERA_DB_PATH);
    if (!fs.existsSync(customDir)) {
      fs.mkdirSync(customDir, { recursive: true });
    }
    return process.env.VALERA_DB_PATH;
  }

  const localDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    fs.accessSync(localDir, fs.constants.W_OK);
    return path.join(localDir, "valera.db");
  } catch {
    // Fallback for read-only serverless runtimes (e.g. Vercel /var/task)
    const tmpDir = path.join("/tmp", "valera-data");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    const localSeed = path.join(localDir, "valera.db");
    const tmpTarget = path.join(tmpDir, "valera.db");
    if (!fs.existsSync(tmpTarget) && fs.existsSync(localSeed)) {
      fs.copyFileSync(localSeed, tmpTarget);
    }
    return tmpTarget;
  }
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'investor',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      micro_market TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      area_display TEXT NOT NULL,
      unit_label TEXT NOT NULL DEFAULT 'sq.ft',
      entry_rate_inr INTEGER NOT NULL DEFAULT 10000,
      market_benchmark_inr INTEGER NOT NULL DEFAULT 11000,
      catalyst_tag TEXT NOT NULL DEFAULT 'Expressway Corridor',
      source_benchmark TEXT NOT NULL DEFAULT '99acres & MagicBricks Market Data',
      nearby_projects_json TEXT NOT NULL DEFAULT '[]',
      developer_name TEXT NOT NULL DEFAULT 'Luxmi Raadha Curated Offering',
      developer_slug TEXT NOT NULL DEFAULT 'regional-partners',
      project_status TEXT NOT NULL DEFAULT 'Verified Active',
      project_theme TEXT NOT NULL DEFAULT 'Institutional Corridor Living',
      rera_or_approval_id TEXT NOT NULL DEFAULT 'RERA / Authority Verified',
      unit_configurations TEXT NOT NULL DEFAULT '',
      all_in_charges_note TEXT NOT NULL DEFAULT '',
      project_uniqueness TEXT NOT NULL DEFAULT '',
      investor_verdict TEXT NOT NULL DEFAULT '',
      floor_plans_json TEXT NOT NULL DEFAULT '[]',
      current_rental_info TEXT NOT NULL DEFAULT '',
      appreciation_thesis TEXT NOT NULL DEFAULT '',
      connectivity_json TEXT NOT NULL DEFAULT '[]',
      upcoming_projects_json TEXT NOT NULL DEFAULT '[]',
      total_valuation_inr INTEGER NOT NULL,
      min_investment_inr INTEGER NOT NULL,
      target_irr REAL NOT NULL,
      rental_yield_pct REAL NOT NULL,
      appreciation_pct REAL NOT NULL,
      holding_period_years INTEGER NOT NULL,
      occupancy_pct INTEGER NOT NULL,
      funded_pct INTEGER NOT NULL,
      risk_tier TEXT NOT NULL,
      title_status TEXT NOT NULL,
      summary TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS investments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      property_id INTEGER NOT NULL,
      amount_inr INTEGER NOT NULL,
      holding_years INTEGER NOT NULL,
      reinvest_yield INTEGER NOT NULL DEFAULT 1,
      projected_value_inr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS watchlist (
      user_id INTEGER NOT NULL,
      property_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, property_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      property_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      investment_budget TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Scheduled',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS destinations (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      state TEXT NOT NULL,
      collections_json TEXT NOT NULL DEFAULT '[]',
      aliases_json TEXT NOT NULL DEFAULT '[]',
      headline TEXT NOT NULL DEFAULT '',
      story_lead TEXT NOT NULL DEFAULT '',
      cultural_sources_json TEXT NOT NULL DEFAULT '[]',
      approach_note TEXT NOT NULL DEFAULT '',
      planning_note TEXT NOT NULL DEFAULT '',
      latitude REAL NOT NULL DEFAULT 25.3708,
      longitude REAL NOT NULL DEFAULT 86.4734,
      hero_image TEXT,
      hero_caption TEXT NOT NULL DEFAULT '',
      is_primary_origin INTEGER NOT NULL DEFAULT 0,
      publish_status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roi_scenarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      share_token TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      property_id INTEGER,
      property_slug TEXT NOT NULL DEFAULT '',
      property_title TEXT NOT NULL DEFAULT '',
      snapshot_asking_price_inr INTEGER,
      inputs_json TEXT NOT NULL,
      result_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS funnel_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      destination_slug TEXT NOT NULL DEFAULT '',
      property_slug TEXT NOT NULL DEFAULT '',
      asset_class TEXT NOT NULL DEFAULT '',
      source_page TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  ensureColumn(db, "users", "phone", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "users", "city", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "unit_label", "TEXT NOT NULL DEFAULT 'sq.ft'");
  ensureColumn(db, "properties", "entry_rate_inr", "INTEGER NOT NULL DEFAULT 10000");
  ensureColumn(db, "properties", "market_benchmark_inr", "INTEGER NOT NULL DEFAULT 11000");
  ensureColumn(db, "properties", "catalyst_tag", "TEXT NOT NULL DEFAULT 'Expressway Corridor'");
  ensureColumn(db, "properties", "source_benchmark", "TEXT NOT NULL DEFAULT '99acres & MagicBricks Market Data'");
  ensureColumn(db, "properties", "nearby_projects_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "properties", "developer_name", "TEXT NOT NULL DEFAULT 'Luxmi Raadha Curated Offering'");
  ensureColumn(db, "properties", "developer_slug", "TEXT NOT NULL DEFAULT 'regional-partners'");
  ensureColumn(db, "properties", "project_status", "TEXT NOT NULL DEFAULT 'Verified Active'");
  ensureColumn(db, "properties", "project_theme", "TEXT NOT NULL DEFAULT 'Institutional Corridor Living'");
  ensureColumn(db, "properties", "rera_or_approval_id", "TEXT NOT NULL DEFAULT 'Verified'");
  ensureColumn(db, "properties", "unit_configurations", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "all_in_charges_note", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "project_uniqueness", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "investor_verdict", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "floor_plans_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "properties", "current_rental_info", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "appreciation_thesis", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "connectivity_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "properties", "upcoming_projects_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "properties", "publish_status", "TEXT NOT NULL DEFAULT 'published'");
  ensureColumn(db, "properties", "parcel_subtype", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "checked_date", "TEXT NOT NULL DEFAULT '2026-12-19'");
  ensureColumn(db, "properties", "uncertainty_note", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "gallery_json", "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, "properties", "site_map_url", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "properties", "submitted_by_user_id", "INTEGER");
  ensureColumn(db, "properties", "owner_or_broker_org", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "city", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "investment_goal", "TEXT NOT NULL DEFAULT 'Wealth & Appreciation'");
  ensureColumn(db, "inquiries", "financing_mode", "TEXT NOT NULL DEFAULT 'Bank Loan / Flexible'");
  ensureColumn(db, "inquiries", "preferred_config", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "visit_slot", "TEXT NOT NULL DEFAULT 'Weekend Site Visit'");
  ensureColumn(db, "inquiries", "admin_notes", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "lead_score", "INTEGER NOT NULL DEFAULT 75");
  ensureColumn(db, "inquiries", "source_page", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "destination_slug", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "inquiries", "intent_type", "TEXT NOT NULL DEFAULT 'visit_request'");
  ensureColumn(db, "inquiries", "marketing_consent", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "inquiries", "dedup_key", "TEXT NOT NULL DEFAULT ''");
}

const SEED_PROPERTIES: SeedPropertyInput[] = [
  // ================= SECTOR 150 NOIDA RESIDENTIAL PROJECTS =================
  {
    slug: "tata-eureka-park-sector-150-noida",
    title: "Tata Eureka Park — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Sports City (Ready Phase-1)",
    latitude: 28.4235,
    longitude: 77.4888,
    areaDisplay: "1,100 – 1,350 sq.ft (2 & 3 BHK Smart Homes)",
    unitLabel: "sq.ft",
    entryRateInr: 11_550,
    marketBenchmarkInr: 12_600,
    catalystTag: "Ready OC + Smart-Home Sector 150",
    sourceBenchmark: "99acres & MagicBricks 2025–26 (₹11.5k–₹12.6k/sq.ft; ₹1.27 Cr–₹2.00 Cr+)",
    nearbyProjects: ["Godrej Nest", "Ace Parkway", "Eldeco Live by the Greens"],
    developerName: "Tata Value Homes",
    reraOrApprovalId: "UPRERAPRJ5448 • Phase-1 OC Received",
    unitConfigurations: "2 BHK (1,100 sq.ft • ₹1.27 Cr) • 3 BHK (1,285 sq.ft • ₹1.48 Cr) • 3 BHK+4T (1,575 sq.ft • ₹1.85 Cr)",
    allInChargesNote: "₹1.27 Cr – ₹1.85 Cr+ (₹11,500–₹12,600/sq.ft) + UP Stamp Duty (7%) + Society Maintenance",
    projectUniqueness:
      "Only ready-to-move Tata Value Homes smart-apartment community in Sector 150 with app-controlled automation, Phase-1 Occupancy Certificate received, and lower ticket entry (₹1.27 Cr) than ultra-luxury peers.",
    investorVerdict:
      "BEST FOR IMMEDIATE RENTAL CASHFLOW IN SECTOR 150: Ready OC means zero construction wait—2BHK rents at ₹24k–₹30k/mo and 3BHK at ₹28k–₹46k/mo immediately, generating ~2.7% gross rental yield + 10.5% appreciation.",
    floorPlans: [
      {
        label: "2 BHK Smart (1,100 sq.ft)",
        area: "1,100 sq.ft SBU (~647 Carpet)",
        priceInr: 12_700_000,
        monthlyRentRange: "₹24,000 – ₹30,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Ticket • Highest Rental Liquidity",
      },
      {
        label: "3 BHK Classic (1,285 sq.ft)",
        area: "1,285 sq.ft SBU (~985 Carpet)",
        priceInr: 14_800_000,
        monthlyRentRange: "₹28,000 – ₹36,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Mid Ticket • Corporate Family Demand",
      },
      {
        label: "3 BHK + 4T Grand (1,575 sq.ft)",
        area: "1,575 sq.ft SBU (~1,063 Carpet)",
        priceInr: 18_500_000,
        monthlyRentRange: "₹36,000 – ₹46,000/mo",
        yieldPct: 2.8,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Large Family Hold • Capital Growth",
      },
    ],
    currentRentalInfo:
      "Immediate ready-to-move rentals: 2 BHK leases at ₹20,000–₹30,000/month and 3 BHK at ₹23,500–₹45,000+/month (99acres & MagicBricks active listings).",
    appreciationThesis:
      "Lower entry basis (₹10,800/sq.ft vs Sector 150 average ₹13,300/sq.ft) gives strong catch-up appreciation upside alongside immediate rent generation.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins (2.4 km)" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins (3.1 km)" },
      { label: "Shaheed Bhagat Singh 40-Acre Park", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "32 mins" },
    ],
    upcomingProjects: [
      { name: "Phase-2 Handover & Retail Activation", timeline: "2026–2027", impact: "Boosts internal footfall and resale velocity" },
      { name: "FNG Expressway Interchange", timeline: "2027–2028", impact: "Direct corporate access from Gurugram & Faridabad" },
      { name: "Noida International Airport Phase-1", timeline: "2026–2027", impact: "Drives senior aviation & MNC tenant inflow" },
    ],
    totalValuationInr: 240_000_000,
    minInvestmentInr: 12_700_000,
    targetIrr: 13.8,
    rentalYieldPct: 3.3,
    appreciationPct: 10.5,
    holdingPeriodYears: 5,
    occupancyPct: 94,
    fundedPct: 84,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ5448 • Phase-1 OC Received",
    summary:
      "Tata Value Homes' smart-enabled residential project in Sector 150 Noida featuring Phase-1 OC received status, app-controlled home automation, and the strongest immediate rental yield entry in Sector 150.",
    highlights: [
      "UP-RERA UPRERAPRJ5448 with Phase-1 Occupancy Certificate received",
      "Smart-home automation, keyless locks & voice/app climate control",
      "Lowest entry price per sq.ft among Tier-1 builders in Sector 150",
      "Immediate ₹22k–₹45k/mo rental income with high IT tenant demand",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "godrej-palm-retreat-sector-150-noida",
    title: "Godrej Palm Retreat — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Resort Residences Zone",
    latitude: 28.4222,
    longitude: 77.4926,
    areaDisplay: "1,050 – 2,750+ sq.ft (2, 3 & 4 BHK Resort)",
    unitLabel: "sq.ft",
    entryRateInr: 13_200,
    marketBenchmarkInr: 14_800,
    catalystTag: "Resort-Themed Low-Rise Residences",
    sourceBenchmark: "MagicBricks, 99acres & Housing (₹1.35 Cr – ₹4.75 Cr+ across 2/3/4 BHK)",
    nearbyProjects: ["Godrej Nest", "Prateek Canary", "ATS Pious Hideaways"],
    developerName: "Godrej Properties",
    reraOrApprovalId: "UP-RERA Registered (Godrej Palm Retreat Phases)",
    unitConfigurations: "2 BHK (1,050 sq.ft • ₹1.35 Cr) • 3 BHK (1,558–1,947 sq.ft • ₹2.33–₹2.85 Cr) • 4 BHK (2,750 sq.ft • ₹4.10 Cr)",
    allInChargesNote: "₹1.35 Cr – ₹4.10 Cr+ (₹12,800–₹15,000/sq.ft) + Club/IFMS + UP Stamp Duty (7%)",
    projectUniqueness:
      "Noida's signature resort-themed residential development featuring low-rise villas/residences, sunken clubhouse courts, terraced swimming pools, and sky-garden walkways inside an 80% green sector.",
    investorVerdict:
      "BEST FOR RESORT RENTAL PREMIUM (HIGHEST YIELD POTENTIAL): Compact 2 BHK resort suites rent at ₹32k–₹42k/mo and 3/4 BHK at ₹48k–₹1.05 L/mo, commanding 2.8%–3.3% yield from expat & corporate executives.",
    floorPlans: [
      {
        label: "2 BHK Resort Suite (1,050 sq.ft)",
        area: "1,050 sq.ft Resort Layout",
        priceInr: 13_500_000,
        monthlyRentRange: "₹32,000 – ₹42,000/mo",
        yieldPct: 3.3,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Resort Ticket • Highest Yield %",
      },
      {
        label: "3 BHK Low-Rise (1,558 sq.ft)",
        area: "1,558 sq.ft Super Area",
        priceInr: 23_300_000,
        monthlyRentRange: "₹48,000 – ₹60,000/mo",
        yieldPct: 2.9,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Core Resort Family Living",
      },
      {
        label: "3 BHK Resort Deck (1,947 sq.ft)",
        area: "1,947 sq.ft Resort Layout",
        priceInr: 28_500_000,
        monthlyRentRange: "₹58,000 – ₹72,000/mo",
        yieldPct: 2.8,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Executive Expats & Lagoon View",
      },
      {
        label: "4 BHK Iconic Villa (2,750 sq.ft)",
        area: "2,750 sq.ft Low-Rise Trophy",
        priceInr: 41_000_000,
        monthlyRentRange: "₹85,000 – ₹1.05 L/mo",
        yieldPct: 2.8,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Ultra-HNI Resort Trophy Asset",
      },
    ],
    currentRentalInfo:
      "Resort-style premium rents: 1/2 BHK units lease at ₹30,000–₹40,000/month and 3/4 BHK units at ₹45,000–₹65,000+/month (NoBroker & 99acres data).",
    appreciationThesis:
      "Low-rise resort inventory cannot be replicated in dense Noida sectors, creating scarcity value as Sector 150 matures.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins (2.0 km)" },
      { label: "Sector 148 Aqua Line Metro", distance: "7 mins (3.5 km)" },
      { label: "Yamuna Expressway", distance: "7 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "Resort Clubhouse & Wellness Activation", timeline: "2026–2027", impact: "Commands 15–20% higher monthly rent than plain towers" },
      { name: "FNG Expressway Connector", timeline: "2027–2028", impact: "Expands South Delhi & Faridabad buyer pool" },
      { name: "Jewar Airport Ops", timeline: "2026–2027", impact: "High demand for resort-style corporate housing" },
    ],
    totalValuationInr: 280_000_000,
    minInvestmentInr: 13_500_000,
    targetIrr: 14.9,
    rentalYieldPct: 3.5,
    appreciationPct: 11.4,
    holdingPeriodYears: 5,
    occupancyPct: 95,
    fundedPct: 79,
    riskTier: "Core",
    titleStatus: "UP-RERA Registered • Resort Masterplan",
    summary:
      "Godrej Properties' resort-themed low-rise and high-rise residences in Sector 150, blending resort hospitality rental premiums (₹30k–₹65k+/mo) with Godrej brand liquidity.",
    highlights: [
      "Low-rise resort architecture rare in Delhi-NCR high-rise belt",
      "Strongest 1/2 BHK resort rental rates (₹30k–₹40k/mo)",
      "Multi-level water cascades, central lagoon & wellness spa deck",
      "High resale liquidity backed by Godrej Properties covenant",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "godrej-nest-sector-150-noida",
    title: "Godrej Nest — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Plot SC-02/HI, Sector 150 Sports City",
    latitude: 28.421,
    longitude: 77.491,
    areaDisplay: "1,100 – 2,450 sq.ft (2, 3 & 4 BHK)",
    unitLabel: "sq.ft",
    entryRateInr: 13_800,
    marketBenchmarkInr: 15_200,
    catalystTag: "UPRERAPRJ13521 • Jan 2027 Delivery",
    sourceBenchmark: "99acres & MagicBricks 2025–26 (2BHK ₹1.45Cr–₹2.1Cr • 3BHK ₹2.14Cr–₹3.2Cr • 4BHK ₹3.45Cr+)",
    nearbyProjects: ["Godrej Palm Retreat", "Prateek Canary", "ATS Pious Hideaways"],
    developerName: "Godrej Properties",
    reraOrApprovalId: "UPRERAPRJ13521 • ~9 Acres • 7 Towers (up to 31 Floors)",
    unitConfigurations: "2 BHK (1,100 sq.ft • ₹1.45 Cr) • 3 BHK (1,548–2,062 sq.ft • ₹2.14–₹2.85 Cr) • 4 BHK (2,450 sq.ft • ₹3.45 Cr)",
    allInChargesNote: "₹1.45 Cr – ₹3.45 Cr+ (₹13,200–₹15,200/sq.ft) + UP Stamp Duty (7%) + IFMS/Club",
    projectUniqueness:
      "Flagship 9-acre high-rise landmark (Plot SC-02/HI) featuring 5-tier security, iconic rooftop skywalk clubhouse, and nearing-possession visibility (target Jan 2027) right in Sector 150's core.",
    investorVerdict:
      "BEST BALANCED BRANDED PLAY: Ideal for conservative wealth preservation—Jan 2027 possession trigger unlocks immediate handover appreciation while 2BHK/3BHK/4BHK rents at ₹28k–₹80k/mo.",
    floorPlans: [
      {
        label: "2 BHK Iconic (1,100 sq.ft)",
        area: "1,100 sq.ft SBU (~745 Carpet)",
        priceInr: 14_500_000,
        monthlyRentRange: "₹28,000 – ₹36,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Godrej Ticket • High Liquidity",
      },
      {
        label: "3 BHK Classic (1,548 sq.ft)",
        area: "1,548 sq.ft SBU",
        priceInr: 21_400_000,
        monthlyRentRange: "₹40,000 – ₹52,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Sweet-Spot Family Size",
      },
      {
        label: "3 BHK + Utility (2,062 sq.ft)",
        area: "2,062 sq.ft SBU",
        priceInr: 28_500_000,
        monthlyRentRange: "₹52,000 – ₹65,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Pre-Possession Capital Appreciation",
      },
      {
        label: "4 BHK Corner (2,450 sq.ft)",
        area: "2,450 sq.ft SBU",
        priceInr: 34_500_000,
        monthlyRentRange: "₹65,000 – ₹80,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "HNI Luxury End-User Hold",
      },
    ],
    currentRentalInfo:
      "99acres benchmark rents: ₹25,000–₹35,000/mo for 2 BHK and ₹40,000–₹48,000+/mo for 3 BHK (~2.0%–2.4% yield post possession).",
    appreciationThesis:
      "Nearing-possession projects in Sector 150 historically re-rate 12–18% within 12 months of Occupancy Certificate & handover.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins (2.1 km)" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins (3.2 km)" },
      { label: "Shaheed Bhagat Singh Park", distance: "2 mins" },
      { label: "Jewar International Airport", distance: "32 mins" },
    ],
    upcomingProjects: [
      { name: "Godrej Nest Handover & OC", timeline: "Jan 2027", impact: "Locks in ready-to-move valuation premium" },
      { name: "FNG Expressway Link", timeline: "2027–2028", impact: "Strengthens NCR cross-city demand" },
      { name: "Jewar International Airport Phase-1", timeline: "2026–2027", impact: "Sustained corporate housing inflow" },
    ],
    totalValuationInr: 360_000_000,
    minInvestmentInr: 14_500_000,
    targetIrr: 14.2,
    rentalYieldPct: 2.4,
    appreciationPct: 11.8,
    holdingPeriodYears: 5,
    occupancyPct: 95,
    fundedPct: 82,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ13521 • Nearing Possession (Jan 2027)",
    summary:
      "Godrej Properties' flagship 7-tower, 9-acre development on Plot SC-02/HI in Sector 150 Noida, combining 5-tier security and Jan 2027 delivery visibility.",
    highlights: [
      "UP-RERA UPRERAPRJ13521 • ~9 Acres • 7 Towers (up to 31 floors)",
      "Verified 2 BHK (~1,262 sq.ft SBU) & 3 BHK (1,548–2,062 sq.ft) layouts",
      "Nearing possession (~Jan 2027) minimizes execution risk",
      "80% open green Sports City sector with Tier-1 social infra",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: true,
  },
  {
    slug: "ats-pious-hideaways-sector-150-noida",
    title: "ATS Pious Hideaways — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Plot SC-02/J&K, Facing 40-Acre Park",
    latitude: 28.4186,
    longitude: 77.4907,
    areaDisplay: "1,400 – 1,675 sq.ft (All 3 BHK Variants)",
    unitLabel: "sq.ft",
    entryRateInr: 13_500,
    marketBenchmarkInr: 15_400,
    catalystTag: "UPRERAPRJ442430 • Spanish Architecture",
    sourceBenchmark: "MagicBricks & NoBroker 2025–26 (₹13k–₹15.9k/sq.ft; ₹1.90 Cr–₹2.95 Cr)",
    nearbyProjects: ["Godrej Nest", "Ace Parkway", "Shaheed Bhagat Singh Park"],
    developerName: "ATS HomeKraft",
    reraOrApprovalId: "UPRERAPRJ442430 • Plot SC-02/J&K Sector 150",
    unitConfigurations: "3 BHK Compact (1,400 sq.ft • ₹1.90 Cr) • 3 BHK Classic (1,615 sq.ft • ₹2.18 Cr) • 3 BHK+Study (1,675 sq.ft • ₹2.32 Cr)",
    allInChargesNote: "₹1.90 Cr – ₹2.50 Cr+ (₹13,000–₹15,900/sq.ft) + Park-Facing PLC + UP Stamp Duty (7%)",
    projectUniqueness:
      "Authentic Spanish-style low-density architecture directly facing Noida's 40-acre Shaheed Bhagat Singh Park, known for ATS's superior construction quality and airy 3 BHK + Study layouts.",
    investorVerdict:
      "BEST END-USER PARK-FACING APPRECIATION: Park-facing ATS units command strong family end-user premiums (₹1.90 Cr–₹2.32 Cr, ₹36k–₹58k/mo rent), ideal for 4–6 year capital preservation.",
    floorPlans: [
      {
        label: "3 BHK Compact (1,400 sq.ft)",
        area: "1,400 sq.ft Super Area",
        priceInr: 19_000_000,
        monthlyRentRange: "₹36,000 – ₹45,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Entry ATS 3 BHK Ticket",
      },
      {
        label: "3 BHK Classic (1,615 sq.ft)",
        area: "1,615 sq.ft Super Area",
        priceInr: 21_800_000,
        monthlyRentRange: "₹42,000 – ₹54,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "End-User Family Resale Liquidity",
      },
      {
        label: "3 BHK + Study (1,675 sq.ft)",
        area: "1,675 sq.ft + 4 Toilets",
        priceInr: 23_200_000,
        monthlyRentRange: "₹46,000 – ₹58,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "40-Acre Park-Facing Long-Term Hold",
      },
    ],
    currentRentalInfo:
      "3 BHK units lease at ₹23,000–₹36,000+/month depending on park-facing height & furnishing (99acres/NoBroker).",
    appreciationThesis:
      "Direct frontage on the 40-acre Shaheed Bhagat Singh Park cannot be obstructed by future towers, protecting long-term resale premiums.",
    connectivity: [
      { label: "Shaheed Bhagat Singh 40-Acre Park", distance: "Direct Frontage (0m)" },
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "40-Acre Park Sports Complex Expansion", timeline: "2026–2027", impact: "Enhances permanent park-view valuation premium" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Direct NCR corporate access" },
      { name: "Jewar Airport Ops", timeline: "2026–2027", impact: "Boosts Sector 150 luxury absorption" },
    ],
    totalValuationInr: 290_000_000,
    minInvestmentInr: 19_000_000,
    targetIrr: 13.5,
    rentalYieldPct: 2.1,
    appreciationPct: 11.4,
    holdingPeriodYears: 5,
    occupancyPct: 92,
    fundedPct: 76,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ442430 • Plot SC-02/J&K",
    summary:
      "ATS HomeKraft's Spanish-themed residential sanctuary on Plot SC-02/J&K facing Sector 150's 40-acre park, featuring 1,615–1,675 sq.ft 3 BHK + Study layouts.",
    highlights: [
      "UP-RERA UPRERAPRJ442430 • Direct 40-acre park frontage",
      "Distinctive Spanish-style facade & ATS construction reputation",
      "Spacious 3 BHK + 4 Toilets + Study layouts (1,615–1,675 sq.ft)",
      "Strong family end-user absorption & secondary liquidity",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "ace-parkway-sector-150-noida",
    title: "Ace Parkway — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Expressway & Sports Zone",
    latitude: 28.4204,
    longitude: 77.4885,
    areaDisplay: "1,085 – 3,220+ sq.ft (2, 3 & 4 BHK)",
    unitLabel: "sq.ft",
    entryRateInr: 14_200,
    marketBenchmarkInr: 15_500,
    catalystTag: "UPRERAPRJ4514 • Gauri Khan Designed",
    sourceBenchmark: "MagicBricks & 99acres 2025–26 (₹13.5k–₹16.25k/sq.ft; ₹1.55 Cr–₹4.60 Cr+)",
    nearbyProjects: ["ATS Pious Hideaways", "Tata Eureka Park", "Godrej Nest"],
    developerName: "ACE Group",
    reraOrApprovalId: "UPRERAPRJ4514 • 51 Lifestyle & Sports Amenities",
    unitConfigurations: "2 BHK (1,085 sq.ft • ₹1.55 Cr) • 3 BHK (1,395 / 1,750 / 2,190 sq.ft • ₹1.98–₹3.10 Cr) • 4 BHK (3,220 sq.ft • ₹4.60 Cr)",
    allInChargesNote: "₹1.55 Cr – ₹4.60 Cr+ (₹13,500–₹16,250+/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Interiors & signature clubhouse styled by Gauri Khan, Vastu-compliant 51 sports/wellness amenities, and direct access to Sector 150's central greens.",
    investorVerdict:
      "BEST FOR LIFESTYLE LUXURY + FLEXIBLE TICKET MIX: Offers 5 distinct ticket tiers from compact 2BHK (1,085 sq.ft @ ₹1.55 Cr) up to trophy 4BHK Penthouse (3,220 sq.ft @ ₹4.60 Cr).",
    floorPlans: [
      {
        label: "2 BHK Studio Luxe (1,085 sq.ft)",
        area: "1,085 sq.ft Super Area",
        priceInr: 15_500_000,
        monthlyRentRange: "₹30,000 – ₹38,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Designer Ticket + Steady Rent",
      },
      {
        label: "3 BHK Park View (1,395 sq.ft)",
        area: "1,395 sq.ft Super Area",
        priceInr: 19_800_000,
        monthlyRentRange: "₹38,000 – ₹48,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Compact 3 BHK Liquidity Sweet Spot",
      },
      {
        label: "3 BHK Executive (1,750 sq.ft)",
        area: "1,750 sq.ft Super Area",
        priceInr: 24_800_000,
        monthlyRentRange: "₹48,000 – ₹60,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Core Luxury Family Residence",
      },
      {
        label: "3 BHK + Servant (2,190 sq.ft)",
        area: "2,190 sq.ft Super Area",
        priceInr: 31_000_000,
        monthlyRentRange: "₹60,000 – ₹75,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "HNI Family Upgrade & Appreciation",
      },
      {
        label: "4 BHK Penthouse (3,220 sq.ft)",
        area: "3,220 sq.ft Trophy Sky Residence",
        priceInr: 46_000_000,
        monthlyRentRange: "₹90,000 – ₹1.15 L/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Ultra-HNI Flagship Asset",
      },
    ],
    currentRentalInfo:
      "2 BHK rents at ₹25k–₹34k/mo; 3/4 BHK luxury suites at ₹45k–₹75k/mo (~2.1%–2.6% yield) favored by corporate executives.",
    appreciationThesis:
      "High brand recall via Gauri Khan clubhouse interiors and ready/near-ready sports amenities keep secondary price realization near top of Sector 150.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "5 mins" },
      { label: "40-Acre Central Park", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "31 mins" },
    ],
    upcomingProjects: [
      { name: "Expressway Commercial & Retail Spine", timeline: "2026–2027", impact: "Enhances walk-to-work lifestyle appeal" },
      { name: "FNG Expressway Link", timeline: "2027–2028", impact: "Boosts Gurugram/South Delhi buyer demand" },
      { name: "Jewar International Airport", timeline: "2026–2027", impact: "Elevates Noida Expressway luxury pricing" },
    ],
    totalValuationInr: 310_000_000,
    minInvestmentInr: 15_500_000,
    targetIrr: 14.3,
    rentalYieldPct: 2.5,
    appreciationPct: 11.8,
    holdingPeriodYears: 5,
    occupancyPct: 95,
    fundedPct: 80,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ4514 • Luxury Sports Residency",
    summary:
      "ACE Group's designer luxury development in Sector 150 featuring Gauri Khan curated spaces, 51 sports facilities, and 1,085–3,220+ sq.ft units.",
    highlights: [
      "UP-RERA UPRERAPRJ4514 • Gauri Khan designed lobby & clubhouse",
      "51 dedicated sports & wellness amenities",
      "Wide floor plan choice: 2 BHK (1,085) to 4 BHK (3,220+ sq.ft)",
      "Consistent ₹13.5k–₹16.25k+/sq.ft portal realization",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "prateek-canary-sector-150-noida",
    title: "Prateek Canary — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Ultra-Low Density Golf Zone",
    latitude: 28.4242,
    longitude: 77.4915,
    areaDisplay: "1,700 – 6,100 sq.ft (3/4 BHK & Duplex)",
    unitLabel: "sq.ft",
    entryRateInr: 16_800,
    marketBenchmarkInr: 17_800,
    catalystTag: "UPRERAPRJ591510 • 52 Units/Acre Ultra-Luxury",
    sourceBenchmark: "99acres & MagicBricks 2025–26 (₹15k–₹17.5k+/sq.ft; ₹2.89 Cr–₹5.70 Cr+)",
    nearbyProjects: ["Godrej Nest", "Eldeco Live by the Greens", "9-Hole Golf Course"],
    developerName: "Prateek Group",
    reraOrApprovalId: "UPRERAPRJ591510 • 12.55 Acres • 9 Towers (~664–672 Units)",
    unitConfigurations: "3 BHK (1,700 sq.ft • ₹2.89 Cr | 2,040 sq.ft • ₹3.45 Cr | 2,555 sq.ft • ₹4.25 Cr) • 4 BHK+S (3,355 sq.ft • ₹5.70 Cr)",
    allInChargesNote: "₹2.89 Cr to ₹5.70 Cr+ (duplexes up to ₹10 Cr+) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Sector 150's trophy ultra-luxury, ultra-low-density address (~52–53 units per acre across 12.55 acres) with Mivan construction, private sky decks, and private golf-course views.",
    investorVerdict:
      "BEST FOR HNI CAPITAL APPRECIATION: Ultra-low-density trophy scarcity makes it Sector 150's top wealth-compounder across 4 luxury ticket brackets from ₹2.89 Cr to ₹5.70 Cr.",
    floorPlans: [
      {
        label: "3 BHK Golf Entry (1,700 sq.ft)",
        area: "1,700 sq.ft SBU",
        priceInr: 28_900_000,
        monthlyRentRange: "₹55,000 – ₹68,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Entry Prateek Canary Luxury Ticket",
      },
      {
        label: "3 BHK Golf Deck (2,040 sq.ft)",
        area: "2,040 sq.ft SBU",
        priceInr: 34_500_000,
        monthlyRentRange: "₹65,000 – ₹80,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Trophy 3 BHK Low-Density Hold",
      },
      {
        label: "3 BHK + Servant (2,555 sq.ft)",
        area: "2,555 sq.ft SBU",
        priceInr: 42_500_000,
        monthlyRentRange: "₹80,000 – ₹98,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Expansive Executive Sky Residence",
      },
      {
        label: "4 BHK + Servant (3,355 sq.ft)",
        area: "3,355 sq.ft SBU (Duplex up to 6,100)",
        priceInr: 57_000_000,
        monthlyRentRange: "₹1.05 L – ₹1.30 L/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Ultra-HNI Sovereign Legacy Asset",
      },
    ],
    currentRentalInfo:
      "Luxury tier rentals: 3 BHK at ₹45,000–₹65,000+/mo and 4 BHK at ₹75,000–₹1,00,000+/mo (~1.6%–2.1% yield; pure luxury appreciation play).",
    appreciationThesis:
      "At ~52–53 families per acre (12.55 acres, 9 towers), Prateek Canary commands extreme scarcity over standard 120-unit/acre NCR towers, outperforming sector average growth.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "3 mins (1.8 km)" },
      { label: "Sector 148 Aqua Line Metro", distance: "5 mins" },
      { label: "9-Hole Sector 150 Golf Course", distance: "2 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "Golf & Sky-Clubhouse Commissioning", timeline: "2026–2027", impact: "Establishes benchmark ₹22k+/sq.ft luxury pricing" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Attracts South Delhi & Gurugram bungalow buyers" },
      { name: "Jewar Airport Ops", timeline: "2026–2027", impact: "Catalyzes CXO luxury home demand" },
    ],
    totalValuationInr: 480_000_000,
    minInvestmentInr: 28_900_000,
    targetIrr: 15.6,
    rentalYieldPct: 2.0,
    appreciationPct: 13.6,
    holdingPeriodYears: 5,
    occupancyPct: 96,
    fundedPct: 86,
    riskTier: "Core-Plus",
    titleStatus: "UPRERAPRJ591510 • 12.55 Acres Mivan Luxury",
    summary:
      "Prateek Group's ultra-low-density luxury landmark in Sector 150 Noida (~52 units/acre across 12.55 acres) with Mivan construction, private golf views, and residences up to 6,100 sq.ft duplexes.",
    highlights: [
      "UP-RERA UPRERAPRJ591510 • 12.55 Acres • 9 Towers (~664 units)",
      "Ultra-low-density (~52–53 units/acre) + Mivan construction",
      "3 BHK (1,700–2,555 sq.ft), 4 BHK (3,355 sq.ft) & 6,100 sq.ft Duplexes",
      "Benchmark luxury pricing ₹17k–₹22k+/sq.ft on 99acres & Housing",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: true,
  },
  {
    slug: "eldeco-live-by-the-greens-sector-150-noida",
    title: "Eldeco Live by the Greens — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Cricket & Sports Zone",
    latitude: 28.425,
    longitude: 77.4898,
    areaDisplay: "1,137 – 1,404 sq.ft (2 & 3 BHK)",
    unitLabel: "sq.ft",
    entryRateInr: 12_400,
    marketBenchmarkInr: 13_800,
    catalystTag: "UPRERAPRJ575706 • Sports Academy Theme",
    sourceBenchmark: "MagicBricks & 99acres 2025–26 (₹12k–₹14k/sq.ft; ₹1.27 Cr–₹1.97 Cr)",
    nearbyProjects: ["Tata Eureka Park", "Prateek Canary", "Samridhi Luxuriya"],
    developerName: "Eldeco Group",
    reraOrApprovalId: "UPRERAPRJ575706 • Multi-Phase Sports Township",
    unitConfigurations: "2 BHK (1,137 sq.ft • ₹1.27 Cr) • 3 BHK (1,404 sq.ft • ₹1.74 Cr)",
    allInChargesNote: "₹1.27 Cr – ₹1.97 Cr (₹12,000–₹14,000/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Dedicated professional cricket & multi-sport academy inside Sector 150, compact high-efficiency 2 & 3 BHK layouts priced in the ₹1.27 Cr–₹1.74 Cr sweet spot.",
    investorVerdict:
      "BEST ENTRY FOR SPORTS-LOVING FAMILIES & MID-TICKET RENTALS: High tenant appeal for young corporate families (₹24k–₹42k/mo rent, ~2.6% yield) with strong resale velocity under ₹1.8 Cr.",
    floorPlans: [
      {
        label: "2 BHK Sports Active (1,137 sq.ft)",
        area: "1,137 sq.ft Super Area",
        priceInr: 12_700_000,
        monthlyRentRange: "₹24,000 – ₹32,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Accessible Sector 150 Entry Ticket",
      },
      {
        label: "3 BHK Green View (1,404 sq.ft)",
        area: "1,404 sq.ft Super Area",
        priceInr: 17_400_000,
        monthlyRentRange: "₹32,000 – ₹42,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Family Rental Stability & Resale",
      },
    ],
    currentRentalInfo:
      "2 BHK rents at ₹22,000–₹30,000/mo and 3 BHK at ₹32,000–₹40,000/mo (~2.5%–2.7% yield).",
    appreciationThesis:
      "Sub-₹1.75 Cr branded inventory in Sector 150 sees the highest buyer pool depth as surrounding luxury towers cross ₹3 Cr+.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Shaheed Bhagat Singh Park", distance: "4 mins" },
      { label: "Jewar International Airport", distance: "32 mins" },
    ],
    upcomingProjects: [
      { name: "Cricket Academy & Retail Plaza", timeline: "2026–2027", impact: "Drives active family occupancy" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Broadens NCR commuter demand" },
      { name: "Jewar Airport Ops", timeline: "2026–2027", impact: "Sustained housing demand along Expressway" },
    ],
    totalValuationInr: 225_000_000,
    minInvestmentInr: 12_700_000,
    targetIrr: 13.7,
    rentalYieldPct: 2.6,
    appreciationPct: 11.1,
    holdingPeriodYears: 5,
    occupancyPct: 93,
    fundedPct: 77,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ575706 • Sports Living",
    summary:
      "Eldeco Group's sports-centric residential township in Sector 150 Noida offering compact 2 & 3 BHK layouts (₹1.27 Cr–₹1.75 Cr+) anchored by a full cricket academy.",
    highlights: [
      "UP-RERA UPRERAPRJ575706 • Professional cricket & sports academy",
      "High-liquidity ₹1.27 Cr–₹1.75 Cr ticket segment",
      "80% open green Sector 150 masterplan benefit",
      "Strong corporate family rental & resale absorption",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "ats-pristine-golf-villas-sector-150-noida",
    title: "ATS Pristine & Golf Villas — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Golf-Facing Sports City",
    latitude: 28.4262,
    longitude: 77.4865,
    areaDisplay: "1,750 – 4,000+ sq.ft (3, 4 & 5 BHK Villas)",
    unitLabel: "sq.ft",
    entryRateInr: 15_000,
    marketBenchmarkInr: 16_500,
    catalystTag: "UPRERAPRJ2875 • Ready Golf-Course Residences",
    sourceBenchmark: "99acres & WhiteHat Realty 2025–26 (₹15k–₹16.5k/sq.ft; ₹2.63 Cr–₹7.5 Cr+)",
    nearbyProjects: ["ATS Le Grandiose", "9-Hole Golf Course", "Ace Golfshire"],
    developerName: "ATS Infrastructure",
    reraOrApprovalId: "UPRERAPRJ2875 • ~18–23 Acres • Ready to Move",
    unitConfigurations: "3 BHK (1,750 sq.ft • ₹2.63 Cr | 2,300 sq.ft • ₹3.45 Cr) • 4 BHK (3,200 sq.ft • ₹4.80 Cr) • Golf Villa (₹7.50 Cr)",
    allInChargesNote: "₹2.63 Cr – ₹7.50 Cr+ (₹15,000–₹16,500/sq.ft) + Club/PLC + UP Stamp Duty (7%)",
    projectUniqueness:
      "Ready-to-move flagship 18-acre ATS community in Sector 150 featuring private golf-facing luxury high-rises and ultra-rare independent Golf Villas.",
    investorVerdict:
      "BEST FOR READY TROPHY GOLF-VIEW LIVING: Zero delivery risk with completed OC, commanding ₹60k–₹1.45 L/mo luxury rentals and steady blue-chip NCR HNI resale demand.",
    floorPlans: [
      {
        label: "3 BHK Classic (1,750 sq.ft)",
        area: "1,750 sq.ft Super Area",
        priceInr: 26_300_000,
        monthlyRentRange: "₹55,000 – ₹68,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Ready Entry ATS Pristine Ticket",
      },
      {
        label: "3 BHK Grand (2,300 sq.ft)",
        area: "2,300 sq.ft Super Area",
        priceInr: 34_500_000,
        monthlyRentRange: "₹70,000 – ₹88,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Park & Golf-Facing Executive Hold",
      },
      {
        label: "4 BHK Luxury (3,200 sq.ft)",
        area: "3,200 sq.ft Super Area",
        priceInr: 48_000_000,
        monthlyRentRange: "₹95,000 – ₹1.20 L/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "CXO & Business Family Residence",
      },
      {
        label: "5 BHK Golf Villa (4,500 sq.ft)",
        area: "4,500+ sq.ft Independent Villa",
        priceInr: 75_000_000,
        monthlyRentRange: "₹1.45 L – ₹1.85 L/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/layout-3d-masterplan.jpg",
        bestFor: "Ultra-HNI Sovereign Golf Villa",
      },
    ],
    currentRentalInfo:
      "Ready-to-move corporate leasing: 3 BHK rents at ₹55k–₹88k/mo and 4 BHK / Golf Villas at ₹95k–₹1.85 L/mo.",
    appreciationThesis:
      "Ready ATS luxury communities in Sector 150 enjoy scarce supply of completed 3,000+ sq.ft residences and golf villas.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins (2.0 km)" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Sector 150 9-Hole Golf Course", distance: "Direct Golf Edge" },
      { label: "Jewar International Airport", distance: "31 mins" },
    ],
    upcomingProjects: [
      { name: "Golf & Clubhouse Sports Precinct", timeline: "Operational", impact: "Sustains top-tier NCR luxury resale velocity" },
      { name: "FNG Expressway Interchange", timeline: "2027–2028", impact: "Enhances Gurugram & South Delhi buyer inflow" },
      { name: "Jewar International Airport", timeline: "2026–2027", impact: "Drives senior aviation & MNC leadership leasing" },
    ],
    totalValuationInr: 450_000_000,
    minInvestmentInr: 26_300_000,
    targetIrr: 14.5,
    rentalYieldPct: 2.7,
    appreciationPct: 11.8,
    holdingPeriodYears: 5,
    occupancyPct: 95,
    fundedPct: 89,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ2875 • Ready to Move",
    summary:
      "ATS Infrastructure's completed 18-acre luxury estate in Sector 150 offering 1,750–3,200 sq.ft apartments and rare Golf Villas right next to the 9-hole golf course.",
    highlights: [
      "UP-RERA UPRERAPRJ2875 • Completed & Ready-to-Move community",
      "Only 2 apartments per floor in low-density towers + Golf Villas",
      "High corporate family rental liquidity (₹55k–₹1.85 L/mo)",
      "Direct access to Noida Expressway & Sector 148 Metro",
    ],
    imageUrl: "/images/sector150-skyline.jpg",
    isFeatured: false,
  },
  {
    slug: "ats-le-grandiose-sector-150-noida",
    title: "ATS Le Grandiose — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Central Greens Zone",
    latitude: 28.4271,
    longitude: 77.4932,
    areaDisplay: "1,625 – 3,200 sq.ft (3 & 4 BHK)",
    unitLabel: "sq.ft",
    entryRateInr: 11_400,
    marketBenchmarkInr: 13_400,
    catalystTag: "UPRERAPRJ3250 / 14316 • High-Value ATS Entry",
    sourceBenchmark: "99acres & SquareYards 2025–26 (₹11.4k–₹13.9k/sq.ft; ₹1.85 Cr–₹4.45 Cr)",
    nearbyProjects: ["ATS Pristine", "Godrej Nest", "Samridhi Daksh"],
    developerName: "ATS Infrastructure",
    reraOrApprovalId: "UPRERAPRJ3250 (Ph-1) • UPRERAPRJ14316 (Ph-2)",
    unitConfigurations: "3 BHK (1,625 sq.ft • ₹1.85 Cr | 2,000 sq.ft • ₹2.35 Cr) • 4 BHK (3,200 sq.ft • ₹3.85 Cr)",
    allInChargesNote: "₹1.85 Cr – ₹4.45 Cr (₹11,400–₹13,900/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Lowest per-sq.ft entry among large-format ATS Infrastructure towers in Sector 150, featuring wide central greens and 2-units-per-core privacy.",
    investorVerdict:
      "BEST VALUE ATS ENTRY IN SECTOR 150: Entered ~₹2,000/sq.ft lower than ATS Pristine with Phase-1 ready/near-ready delivery.",
    floorPlans: [
      {
        label: "3 BHK Classic (1,625 sq.ft)",
        area: "1,625 sq.ft Super Area",
        priceInr: 18_500_000,
        monthlyRentRange: "₹36,000 – ₹46,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Entry Large-Format ATS Ticket",
      },
      {
        label: "3 BHK Luxe (2,000 sq.ft)",
        area: "2,000 sq.ft Super Area",
        priceInr: 23_500_000,
        monthlyRentRange: "₹45,000 – ₹56,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Balanced Space & Resale Liquidity",
      },
      {
        label: "4 BHK + Study (3,200 sq.ft)",
        area: "3,200 sq.ft Super Area",
        priceInr: 38_500_000,
        monthlyRentRange: "₹72,000 – ₹90,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "HNI Luxury End-User Hold",
      },
    ],
    currentRentalInfo:
      "3 BHK units lease at ₹36,000–₹56,000/mo and 4 BHK at ₹72,000–₹90,000/mo.",
    appreciationThesis:
      "Catch-up valuation upside against ATS Pristine (₹15k+/sq.ft) as Phase-2 nears full handover.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "40-Acre Shaheed Bhagat Singh Park", distance: "4 mins" },
      { label: "Jewar International Airport", distance: "32 mins" },
    ],
    upcomingProjects: [
      { name: "Phase-2 Final Tower Handover", timeline: "2026–2027", impact: "Removes construction discount vs ATS Pristine" },
      { name: "FNG Expressway Connector", timeline: "2027–2028", impact: "Boosts cross-NCR family buyer demand" },
    ],
    totalValuationInr: 320_000_000,
    minInvestmentInr: 18_500_000,
    targetIrr: 14.4,
    rentalYieldPct: 2.6,
    appreciationPct: 11.8,
    holdingPeriodYears: 5,
    occupancyPct: 91,
    fundedPct: 78,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ3250 / 14316 • ATS Group",
    summary:
      "ATS Group's low-density luxury residential enclave in Sector 150 offering 1,625–3,200 sq.ft 3 & 4 BHK residences at Sector 150's sharpest ATS entry rate.",
    highlights: [
      "UP-RERA UPRERAPRJ3250 & UPRERAPRJ14316",
      "Entry ₹11,400/sq.ft vs Sector 150 luxury avg ₹14,500+/sq.ft",
      "Low-density masterplan with 80% landscaped open spaces",
      "Spacious 1,625–3,200 sq.ft layouts for growing families",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "ats-pious-orchards-sector-150-noida",
    title: "ATS Homekraft Pious Orchards — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Yamuna Riverfront & Orchard Belt",
    latitude: 28.41726,
    longitude: 77.49160,
    areaDisplay: "2,350 – 3,200 sq.ft (3.5 & 5 BHK Residences)",
    unitLabel: "sq.ft",
    entryRateInr: 13_300,
    marketBenchmarkInr: 15_000,
    catalystTag: "UPRERAPRJ183246 • 9.3-Acre Orchard Sanctuary",
    sourceBenchmark: "Housing.com & WhiteHat Realty 2025–26 (₹3.13 Cr–₹4.80 Cr; late 2026 possession)",
    nearbyProjects: ["ATS Pious Hideaways", "Ace Parkway", "Yamuna Green Belt"],
    developerName: "ATS HomeKraft",
    reraOrApprovalId: "UPRERAPRJ183246 • 9.3 Acres • Late 2026 Possession",
    unitConfigurations: "3.5 BHK + Study/Servant (2,350 sq.ft • ₹3.13 Cr) • 5 BHK + Servant (3,200 sq.ft • ₹4.35 Cr)",
    allInChargesNote: "₹3.13 Cr – ₹4.80 Cr (₹13,300–₹15,000/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Only exclusive large-format 3.5 BHK (2,350 sq.ft) and 5 BHK (3,200 sq.ft) Spanish-themed orchard community in Sector 150 overlooking unobstructed Yamuna green belt.",
    investorVerdict:
      "BEST FOR LARGE-FAMILY UPGRADERS & LATE-2026 POSSESSION ALPHA: Nearing late-2026 delivery unlocks immediate handover re-rating on 2,350+ sq.ft luxury homes.",
    floorPlans: [
      {
        label: "3.5 BHK + Study + Servant (2,350 sq.ft)",
        area: "2,350 sq.ft Super Area",
        priceInr: 31_300_000,
        monthlyRentRange: "₹60,000 – ₹76,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Spacious 3.5 BHK Luxury Family Ticket",
      },
      {
        label: "5 BHK + Servant (3,200 sq.ft)",
        area: "3,200 sq.ft Super Area",
        priceInr: 43_500_000,
        monthlyRentRange: "₹85,000 – ₹1.05 L/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "Trophy 5 BHK Multi-Gen Residence",
      },
    ],
    currentRentalInfo:
      "Post-possession projected rents: ₹60k–₹76k/mo for 3.5 BHK and ₹85k–₹1.05 L/mo for 5 BHK (~2.5% yield).",
    appreciationThesis:
      "Unobstructed green-belt views + late-2026 possession milestone make it a strong capital re-rating candidate.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "7 mins" },
      { label: "Shaheed Bhagat Singh Park", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "Late-2026 Possession & Orchard Club Handover", timeline: "Late 2026", impact: "Triggers ready-to-move luxury premium" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Direct NCR access" },
    ],
    totalValuationInr: 310_000_000,
    minInvestmentInr: 31_300_000,
    targetIrr: 14.8,
    rentalYieldPct: 2.5,
    appreciationPct: 12.3,
    holdingPeriodYears: 5,
    occupancyPct: 90,
    fundedPct: 81,
    riskTier: "Core-Plus",
    titleStatus: "UPRERAPRJ183246 • Possession Late 2026",
    summary:
      "ATS Homekraft's 9.3-acre Spanish-themed orchard residences in Sector 150 featuring large 2,350 sq.ft 3.5 BHK and 3,200 sq.ft 5 BHK layouts nearing late-2026 handover.",
    highlights: [
      "UP-RERA UPRERAPRJ183246 • Late 2026 possession visibility",
      "Exclusive large-format 2,350 & 3,200 sq.ft luxury inventory",
      "Unobstructed green-belt frontage & fruit orchard landscaping",
      "Strong HNI end-user resale velocity",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "ace-golfshire-sector-150-noida",
    title: "Ace Golfshire — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Completed Golf Precinct",
    latitude: 28.4216,
    longitude: 77.4852,
    areaDisplay: "1,195 – 2,095 sq.ft (2 & 3 BHK Ready)",
    unitLabel: "sq.ft",
    entryRateInr: 13_550,
    marketBenchmarkInr: 14_800,
    catalystTag: "Hafeez Contractor • 100% Ready-to-Move",
    sourceBenchmark: "99acres & SquareYards 2025–26 (~₹14,000/sq.ft avg; ₹1.62 Cr–₹2.85 Cr)",
    nearbyProjects: ["Ace Parkway", "ATS Pristine", "Tata Eureka Park"],
    developerName: "ACE Group (Arch. Hafeez Contractor)",
    reraOrApprovalId: "Completed & Delivered OC • Ready Registry",
    unitConfigurations: "2 BHK (1,195 sq.ft • ₹1.62 Cr) • 3 BHK (1,675 sq.ft • ₹2.35 Cr | 2,095 sq.ft • ₹2.85 Cr)",
    allInChargesNote: "₹1.62 Cr – ₹2.85 Cr (₹13,500–₹14,800/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Designed by iconic Architect Hafeez Contractor, 100% ready-to-move with lush golf-themed greens, zero construction waiting, and high resale registry velocity.",
    investorVerdict:
      "BEST ZERO-RISK READY-TO-MOVE GOLF ADDRESS: Start earning ₹34k–₹58k/mo rent from Day 1 with complete Hafeez Contractor design prestige.",
    floorPlans: [
      {
        label: "2 BHK Golf View (1,195 sq.ft)",
        area: "1,195 sq.ft Super Area",
        priceInr: 16_200_000,
        monthlyRentRange: "₹34,000 – ₹42,000/mo",
        yieldPct: 2.8,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Ready-to-Move Rental Liquidity",
      },
      {
        label: "3 BHK Classic (1,675 sq.ft)",
        area: "1,675 sq.ft Super Area",
        priceInr: 23_500_000,
        monthlyRentRange: "₹46,000 – ₹56,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Core Ready Family Residence",
      },
      {
        label: "3 BHK + Study (2,095 sq.ft)",
        area: "2,095 sq.ft Super Area",
        priceInr: 28_500_000,
        monthlyRentRange: "₹55,000 – ₹68,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Executive Golf-View Hold",
      },
    ],
    currentRentalInfo:
      "Immediate ready rentals: 2 BHK leases at ₹34k–₹42k/mo and 3 BHK at ₹46k–₹68k/mo (~2.6%–2.8% gross yield).",
    appreciationThesis:
      "Completed projects with clear OC and registry in Sector 150 command steady 10–12% annual resale growth.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "5 mins" },
      { label: "Sector 150 Golf Course", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "31 mins" },
    ],
    upcomingProjects: [
      { name: "Expressway Metro & Retail Activation", timeline: "2026–2027", impact: "Sustains high occupancy & rental inflation" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Expands ready-home corporate buyer pool" },
    ],
    totalValuationInr: 270_000_000,
    minInvestmentInr: 16_200_000,
    targetIrr: 13.9,
    rentalYieldPct: 2.7,
    appreciationPct: 11.2,
    holdingPeriodYears: 5,
    occupancyPct: 97,
    fundedPct: 92,
    riskTier: "Core",
    titleStatus: "Completed OC • Clear Registry Ready",
    summary:
      "Hafeez Contractor-designed ready-to-move luxury community in Sector 150 offering 1,195–2,095 sq.ft 2 & 3 BHK golf-themed apartments with immediate rental cashflow.",
    highlights: [
      "100% Ready-to-Move • Zero construction or RERA delay risk",
      "Master-planned by Architect Hafeez Contractor",
      "Immediate ₹34k–₹68k/mo corporate rental income",
      "Established society management & high occupancy (97%)",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "godrej-nurture-sector-150-noida",
    title: "Godrej Nurture — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Child-Centric Sports Zone",
    latitude: 28.4239,
    longitude: 77.4941,
    areaDisplay: "1,195 – 3,027 sq.ft (2, 3 & 4 BHK)",
    unitLabel: "sq.ft",
    entryRateInr: 13_400,
    marketBenchmarkInr: 15_200,
    catalystTag: "UPRERAPRJ17861 • Child-Centric Sports Theme",
    sourceBenchmark: "99acres & InvestMango 2025–26 (₹1.51 Cr–₹5.63 Cr; G+31 Towers)",
    nearbyProjects: ["Godrej Palm Retreat", "Godrej Nest", "Samridhi Daksh"],
    developerName: "Godrej Properties",
    reraOrApprovalId: "UPRERAPRJ17861 • 6.5 Acres • G+31 Towers",
    unitConfigurations: "2 BHK (1,195 sq.ft • ₹1.55 Cr) • 3 BHK (1,907 sq.ft • ₹2.58 Cr) • 4 BHK (2,850 sq.ft • ₹4.25 Cr)",
    allInChargesNote: "₹1.55 Cr – ₹4.25 Cr+ (₹13,000–₹15,500/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "India's premier child-centric residential campus by Godrej featuring 31-floor low-density towers, dedicated learning hubs, sports coaching academies, and 24/7 smart security.",
    investorVerdict:
      "BEST FOR LONG-TERM YOUNG FAMILY TENANCY: Dual-income corporate parents prioritize Godrej Nurture's safe sports & learning ecosystem, ensuring low vacancy.",
    floorPlans: [
      {
        label: "2 BHK Nurture Smart (1,195 sq.ft)",
        area: "1,195 sq.ft Super Area",
        priceInr: 15_500_000,
        monthlyRentRange: "₹30,000 – ₹38,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Godrej Family Ticket",
      },
      {
        label: "3 BHK Sports Luxe (1,907 sq.ft)",
        area: "1,907 sq.ft Super Area",
        priceInr: 25_800_000,
        monthlyRentRange: "₹48,000 – ₹60,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Core Young Family Hold",
      },
      {
        label: "4 BHK Signature (2,850 sq.ft)",
        area: "2,850–3,027 sq.ft SBU",
        priceInr: 42_500_000,
        monthlyRentRange: "₹78,000 – ₹96,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "Premium Multi-Room Luxury",
      },
    ],
    currentRentalInfo:
      "Strong family leasing demand: ₹30k–₹38k/mo for 2 BHK and ₹48k–₹96k/mo for 3/4 BHK (~2.6% gross yield).",
    appreciationThesis:
      "Godrej's brand trust plus Sector 150's lowest child-friendly traffic zoning keeps resale demand resilient.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "International Schools (DPS / Lotus Valley)", distance: "10–12 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "Final Possession & Learning Academy Ops", timeline: "2026", impact: "Locks in ready-to-move Godrej valuation" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Broadens NCR commuter catchment" },
    ],
    totalValuationInr: 300_000_000,
    minInvestmentInr: 15_500_000,
    targetIrr: 14.3,
    rentalYieldPct: 2.6,
    appreciationPct: 11.7,
    holdingPeriodYears: 5,
    occupancyPct: 94,
    fundedPct: 83,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ17861 • Godrej Properties",
    summary:
      "Godrej Properties' 6.5-acre child-centric sports residence in Sector 150 featuring G+31 towers, learning & athletic hubs, and 2/3/4 BHK layouts.",
    highlights: [
      "UP-RERA UPRERAPRJ17861 • Godrej Properties covenant",
      "Child-centric sports academies, play arenas & traffic-free podium",
      "2 BHK (₹1.55 Cr), 3 BHK (₹2.58 Cr) & 4 BHK (₹4.25 Cr) options",
      "High stickiness among corporate family tenants",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "samridhi-luxuriya-avenue-sector-150-noida",
    title: "Samridhi Luxuriya Avenue — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 IGBC Green Mivan Zone",
    latitude: 28.4256,
    longitude: 77.4912,
    areaDisplay: "1,165 – 2,450+ sq.ft (2, 3 & 4 BHK Ready)",
    unitLabel: "sq.ft",
    entryRateInr: 11_300,
    marketBenchmarkInr: 13_200,
    catalystTag: "UPRERAPRJ1746 • IGBC Green • Mivan Ready",
    sourceBenchmark: "99acres & MagicBricks 2025–26 (₹1.28 Cr–₹5.25 Cr; Ready-to-Move)",
    nearbyProjects: ["Eldeco Live by the Greens", "Samridhi Daksh Avenue", "Tata Eureka Park"],
    developerName: "Samridhi Group",
    reraOrApprovalId: "UPRERAPRJ1746 • 10 Acres • Mivan Construction Ready",
    unitConfigurations: "2 BHK (1,165 sq.ft • ₹1.32 Cr) • 3 BHK (1,495 sq.ft • ₹1.72 Cr | 1,690 sq.ft • ₹1.98 Cr) • 4 BHK (2,450 sq.ft • ₹3.25 Cr)",
    allInChargesNote: "₹1.32 Cr – ₹3.25 Cr+ (Penthouses up to ₹5.25 Cr) + UP Stamp Duty (7%)",
    projectUniqueness:
      "10-acre IGBC Green-certified ready-to-move society built with superior Mivan aluminum formwork, delivering high structural durability and vibrant occupancy.",
    investorVerdict:
      "BEST READY MIVAN VALUE IN SECTOR 150: Ready-to-move 2 & 3 BHK units starting ₹1.32 Cr generate instant ₹26k–₹52k/mo rentals with zero wait time.",
    floorPlans: [
      {
        label: "2 BHK Green Classic (1,165 sq.ft)",
        area: "1,165 sq.ft Super Area",
        priceInr: 13_200_000,
        monthlyRentRange: "₹26,000 – ₹33,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Accessible Ready Mivan 2 BHK",
      },
      {
        label: "3 BHK Smart (1,495 sq.ft)",
        area: "1,495 sq.ft Super Area",
        priceInr: 17_200_000,
        monthlyRentRange: "₹34,000 – ₹43,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Most Liquid Family Resale Size",
      },
      {
        label: "3 BHK + Study (1,690 sq.ft)",
        area: "1,690 sq.ft Super Area",
        priceInr: 19_800_000,
        monthlyRentRange: "₹40,000 – ₹50,000/mo",
        yieldPct: 2.7,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Work-From-Home Executive Family",
      },
      {
        label: "4 BHK Luxury (2,450 sq.ft)",
        area: "2,450 sq.ft Super Area",
        priceInr: 32_500_000,
        monthlyRentRange: "₹62,000 – ₹78,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "Spacious Ready-to-Move HNI Home",
      },
    ],
    currentRentalInfo:
      "Immediate ready rentals: ₹26k–₹33k/mo (2 BHK), ₹34k–₹50k/mo (3 BHK), and ₹62k–₹78k/mo (4 BHK).",
    appreciationThesis:
      "Sub-₹12,000/sq.ft ready Mivan quality offers strong margin of safety vs under-construction ₹16k+/sq.ft launches.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "5 mins" },
      { label: "Shaheed Bhagat Singh Park", distance: "4 mins" },
      { label: "Jewar International Airport", distance: "32 mins" },
    ],
    upcomingProjects: [
      { name: "Adjacent Samridhi Daksh Retail & Club", timeline: "2027", impact: "Elevates entire Samridhi Sector 150 cluster pricing" },
      { name: "FNG Expressway", timeline: "2027–2028", impact: "Expands buyer & tenant commuter depth" },
    ],
    totalValuationInr: 260_000_000,
    minInvestmentInr: 13_200_000,
    targetIrr: 13.8,
    rentalYieldPct: 2.7,
    appreciationPct: 11.1,
    holdingPeriodYears: 5,
    occupancyPct: 95,
    fundedPct: 87,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ1746 • IGBC Green Ready",
    summary:
      "Samridhi Group's 10-acre IGBC green-certified, Mivan-constructed ready-to-move community in Sector 150 with 2, 3 & 4 BHK units starting ₹1.32 Cr.",
    highlights: [
      "UP-RERA UPRERAPRJ1746 • Ready to Move & IGBC Green Certified",
      "100% Mivan construction for superior finish and durability",
      "Immediate ₹26k–₹78k/mo rental yield potential",
      "Strong value pricing vs ₹16k+/sq.ft peers in Sector 150",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "samridhi-daksh-avenue-sector-150-noida",
    title: "Samridhi Daksh Avenue — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 3-Side Open Luxury Belt",
    latitude: 28.4268,
    longitude: 77.4902,
    areaDisplay: "1,980 – 2,990 sq.ft (3 & 4 BHK Ultra-Open)",
    unitLabel: "sq.ft",
    entryRateInr: 16_000,
    marketBenchmarkInr: 18_200,
    catalystTag: "UPRERAPRJ155408 • 85% Open Green (2027)",
    sourceBenchmark: "99acres & Housing.com 2025–26 (₹3.17 Cr–₹6.28 Cr; Delivery May–Nov 2027)",
    nearbyProjects: ["Samridhi Luxuriya Avenue", "Prateek Canary", "Godrej Nurture"],
    developerName: "Samridhi Group",
    reraOrApprovalId: "UPRERAPRJ155408 • 8 Acres • Delivery 2027",
    unitConfigurations: "3 BHK+3T (1,980 sq.ft • ₹3.17 Cr) • 3 BHK+4T+S (2,230 sq.ft • ₹3.68 Cr) • 4 BHK+5T+S (2,990 sq.ft • ₹4.95 Cr)",
    allInChargesNote: "₹3.17 Cr – ₹4.95 Cr+ (Penthouses up to ₹6.28 Cr) + UP Stamp Duty (7%)",
    projectUniqueness:
      "8-acre ultra-low-density luxury project with 85% open green cover and 3-side-open park-facing apartments delivering in 2027.",
    investorVerdict:
      "BEST NEW-GENERATION 2027 DELIVERY PLAY: 3-side-open 1,980–2,990 sq.ft luxury floor plates positioned for strong 2027 completion re-rating.",
    floorPlans: [
      {
        label: "3 BHK + 3T Park View (1,980 sq.ft)",
        area: "1,980 sq.ft Super Area",
        priceInr: 31_700_000,
        monthlyRentRange: "₹60,000 – ₹74,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Entry 3-Side Open Luxury Ticket",
      },
      {
        label: "3 BHK + 4T + Servant (2,230 sq.ft)",
        area: "2,230 sq.ft Super Area",
        priceInr: 36_800_000,
        monthlyRentRange: "₹70,000 – ₹86,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Executive Family Upgrade",
      },
      {
        label: "4 BHK + 5T + Servant (2,990 sq.ft)",
        area: "2,990 sq.ft Super Area",
        priceInr: 49_500_000,
        monthlyRentRange: "₹95,000 – ₹1.18 L/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "Trophy 85% Open Green Living",
      },
    ],
    currentRentalInfo:
      "Projected 2027 handover rentals: ₹60k–₹1.18 L/mo across 1,980–2,990 sq.ft luxury apartments (~2.5% yield).",
    appreciationThesis:
      "85% open green density + 2027 delivery runway captures final construction-to-OC price step-up.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Shaheed Bhagat Singh Park", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "31 mins" },
    ],
    upcomingProjects: [
      { name: "Samridhi Daksh May–Nov 2027 Handover", timeline: "2027", impact: "Unlocks ready luxury valuation step-up" },
      { name: "Jewar Airport Ops", timeline: "2026–2027", impact: "Elevates Sector 150 luxury corridor pricing" },
    ],
    totalValuationInr: 350_000_000,
    minInvestmentInr: 31_700_000,
    targetIrr: 15.1,
    rentalYieldPct: 2.5,
    appreciationPct: 12.6,
    holdingPeriodYears: 5,
    occupancyPct: 92,
    fundedPct: 74,
    riskTier: "Core-Plus",
    titleStatus: "UPRERAPRJ155408 • 85% Open Green",
    summary:
      "Samridhi Group's flagship 8-acre luxury development in Sector 150 boasting 85% open green space and 3-side-open 1,980–2,990 sq.ft residences delivering in 2027.",
    highlights: [
      "UP-RERA UPRERAPRJ155408 • Delivery targeted May–Nov 2027",
      "85% open landscaped area with 3-side-open ventilation",
      "3 BHK (1,980 / 2,230 sq.ft) & 4 BHK (2,990 sq.ft) luxury plates",
      "Strong pre-completion appreciation runway",
    ],
    imageUrl: "/images/layout-3d-masterplan.jpg",
    isFeatured: false,
  },
  {
    slug: "mahagun-meadows-sector-150-noida",
    title: "Mahagun Meadows — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Forest-Themed Golf Belt",
    latitude: 28.4192,
    longitude: 77.4935,
    areaDisplay: "1,425 – 3,400+ sq.ft (2.5, 3, 4 BHK & Villas)",
    unitLabel: "sq.ft",
    entryRateInr: 12_980,
    marketBenchmarkInr: 14_800,
    catalystTag: "UPRERAPRJ1670 • Ready Forest & Villa Community",
    sourceBenchmark: "MagicBricks & SquareYards 2025–26 (₹1.85 Cr–₹4.65 Cr+; ₹12.8k–₹17k/sq.ft)",
    nearbyProjects: ["ATS Pious Hideaways", "Godrej Palm Retreat", "Ace Parkway"],
    developerName: "Mahagun Group (Arch. Hafeez Contractor)",
    reraOrApprovalId: "UPRERAPRJ1670 • Ready to Move • Forest Theme",
    unitConfigurations: "2.5 BHK (1,425 sq.ft • ₹1.85 Cr) • 3 BHK (2,050 sq.ft • ₹2.68 Cr) • 4 BHK (2,950 sq.ft • ₹3.95 Cr) • Sky Villa (3,400 sq.ft • ₹4.65 Cr)",
    allInChargesNote: "₹1.85 Cr – ₹4.65 Cr+ (₹12,800–₹17,000/sq.ft) + UP Stamp Duty (7%)",
    projectUniqueness:
      "Ready-to-move forest-themed luxury sanctuary with 70% greens, sky villas, and low-rise villas designed by Architect Hafeez Contractor.",
    investorVerdict:
      "BEST FOREST-THEMED READY LUXURY & VILLAS: Complete 1,425–3,400 sq.ft suite mix with immediate corporate leasing and high-end villa scarcity.",
    floorPlans: [
      {
        label: "2.5 BHK Meadows (1,425 sq.ft)",
        area: "1,425 sq.ft Super Area",
        priceInr: 18_500_000,
        monthlyRentRange: "₹36,000 – ₹45,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry Ready Forest Residence",
      },
      {
        label: "3 BHK + Study (2,050 sq.ft)",
        area: "2,050 sq.ft Super Area",
        priceInr: 26_800_000,
        monthlyRentRange: "₹52,000 – ₹64,000/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Executive Family Living",
      },
      {
        label: "4 BHK Forest View (2,950 sq.ft)",
        area: "2,950 sq.ft Super Area",
        priceInr: 39_500_000,
        monthlyRentRange: "₹75,000 – ₹92,000/mo",
        yieldPct: 2.5,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "HNI Luxury End-User Hold",
      },
      {
        label: "Sky Villa / Duplex (3,400 sq.ft)",
        area: "3,400+ sq.ft Sky Villa",
        priceInr: 46_500_000,
        monthlyRentRange: "₹92,000 – ₹1.15 L/mo",
        yieldPct: 2.6,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "Trophy Villa Lifestyle",
      },
    ],
    currentRentalInfo:
      "Immediate ready leasing: ₹36k–₹45k/mo (2.5 BHK), ₹52k–₹64k/mo (3 BHK), and ₹75k–₹1.15 L/mo (4 BHK/Sky Villa).",
    appreciationThesis:
      "Ready-to-move status + forest-themed landscaping + villa options give resilient long-term appreciation.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "5 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Shaheed Bhagat Singh 40-Acre Park", distance: "3 mins" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "FNG Expressway Interchange", timeline: "2027–2028", impact: "Enhances NCR corporate connectivity" },
      { name: "Jewar International Airport", timeline: "2026–2027", impact: "Sustains premium villa & 4 BHK demand" },
    ],
    totalValuationInr: 330_000_000,
    minInvestmentInr: 18_500_000,
    targetIrr: 14.0,
    rentalYieldPct: 2.6,
    appreciationPct: 11.4,
    holdingPeriodYears: 5,
    occupancyPct: 94,
    fundedPct: 88,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ1670 • Ready to Move",
    summary:
      "Mahagun Group's Hafeez Contractor-designed ready-to-move forest-themed development in Sector 150 offering 2.5/3/4 BHK apartments and Sky Villas.",
    highlights: [
      "UP-RERA UPRERAPRJ1670 • Ready to Move with OC",
      "Forest-themed low-density design by Hafeez Contractor",
      "Wide ticket mix: ₹1.85 Cr (1,425 sq.ft) to ₹4.65 Cr (Sky Villas)",
      "Immediate corporate leasing & high livability score",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "max-antara-wellness-sector-150-noida",
    title: "Max Antara Residences — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Wellness & Senior Living Enclave",
    latitude: 28.4279,
    longitude: 77.4879,
    areaDisplay: "1,058 – 2,850 sq.ft (2 & 3 BHK Wellness)",
    unitLabel: "sq.ft",
    entryRateInr: 16_500,
    marketBenchmarkInr: 19_500,
    catalystTag: "UPRERAPRJ745377 • Max Healthcare Integrated",
    sourceBenchmark: "99acres & WhiteHat Realty 2025–26 (₹2.21 Cr–₹5.84 Cr; ₹15k–₹20.5k/sq.ft)",
    nearbyProjects: ["ATS Pristine", "Ace Parkway", "Max Healthcare Desk"],
    developerName: "Max Group (Antara Senior Care)",
    reraOrApprovalId: "UPRERAPRJ745377 • 8 Acres • Specialized Wellness",
    unitConfigurations: "2 BHK Wellness (1,340 sq.ft • ₹2.21 Cr) • 3 BHK Luxe (1,850 sq.ft • ₹3.15 Cr) • 3 BHK+S (2,850 sq.ft • ₹5.10 Cr)",
    allInChargesNote: "₹2.21 Cr – ₹5.84 Cr (₹15,500–₹20,500/sq.ft incl. wellness infra) + UP Stamp Duty (7%)",
    projectUniqueness:
      "NCR's only Max Healthcare-backed luxury wellness & senior-living community in Sector 150 with 24/7 clinical paramedics, panic alarms, ergonomic architecture, and curated nutrition.",
    investorVerdict:
      "BEST NICHE HIGH-RENTAL WELLNESS MONOPOLY: Zero direct competition in Sector 150—NRI families gladly pay ₹65k–₹1.25 L/mo for managed Max Healthcare parent residences.",
    floorPlans: [
      {
        label: "2 BHK Wellness Suite (1,340 sq.ft)",
        area: "1,340 sq.ft Ergonomic Layout",
        priceInr: 22_100_000,
        monthlyRentRange: "₹62,000 – ₹76,000/mo",
        yieldPct: 3.7,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Top Wellness Rental Yield (3.7%)",
      },
      {
        label: "3 BHK Sanctuary (1,850 sq.ft)",
        area: "1,850 sq.ft Wellness Layout",
        priceInr: 31_500_000,
        monthlyRentRange: "₹85,000 – ₹1.05 L/mo",
        yieldPct: 3.6,
        layoutImageUrl: "/images/layout-3d-apartment.jpg",
        bestFor: "NRI Parent Residence & Leasing",
      },
      {
        label: "3 BHK + Servant Trophy (2,850 sq.ft)",
        area: "2,850 sq.ft Luxury Care Suite",
        priceInr: 51_000_000,
        monthlyRentRange: "₹1.30 L – ₹1.55 L/mo",
        yieldPct: 3.4,
        layoutImageUrl: "/images/floorplan-4bhk.jpg",
        bestFor: "Ultra-HNI Assisted Luxury Estate",
      },
    ],
    currentRentalInfo:
      "Commands Sector 150's highest residential rental yield (~3.4%–3.7%): ₹62k–₹1.55 L/mo driven by NRI families leasing for parents.",
    appreciationThesis:
      "Supply monopoly in institutional healthcare-integrated senior living + Max Group brand trust.",
    connectivity: [
      { label: "Noida–Greater Noida Expressway", distance: "4 mins" },
      { label: "Sector 148 Aqua Line Metro", distance: "6 mins" },
      { label: "Max Super Speciality Hospital Axis", distance: "15 mins via Expressway" },
      { label: "Jewar International Airport", distance: "30 mins" },
    ],
    upcomingProjects: [
      { name: "Phase-2 Clinical Wellness Wing Commissioning", timeline: "2026", impact: "Enhances NRI demand and rental premiums" },
      { name: "Jewar International Airport", timeline: "2026–2027", impact: "Seamless international travel for NRI owners" },
    ],
    totalValuationInr: 340_000_000,
    minInvestmentInr: 22_100_000,
    targetIrr: 15.2,
    rentalYieldPct: 3.6,
    appreciationPct: 11.6,
    holdingPeriodYears: 5,
    occupancyPct: 96,
    fundedPct: 86,
    riskTier: "Core",
    titleStatus: "UPRERAPRJ745377 • Max Group Wellness",
    summary:
      "Max Group's 8-acre healthcare-integrated luxury wellness & senior-living community in Sector 150 delivering NCR's highest residential rental yield (3.6%).",
    highlights: [
      "UP-RERA UPRERAPRJ745377 • Backed by Max Group & Max Healthcare",
      "Highest residential rental yield in Sector 150 (~3.6% gross)",
      "24/7 clinical paramedics, panic-response & anti-skid design",
      "Strong NRI buyer & tenant demand with near-zero vacancy",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },

  // ================= PLOTS (PRECISE LOCATION TAGGED) =================
  {
    slug: "maxpine-skyline-aero-homes-jattari-jewar",
    title: "Maxpine Skyline Aero Homes — Jattari, Jewar",
    assetClass: "Plot",
    city: "Jattari / Jewar",
    state: "Uttar Pradesh",
    microMarket: "Jattari Village — Aligarh–Palwal Rd (NH-334D)",
    latitude: 28.017,
    longitude: 77.65,
    areaDisplay: "100 – 300 sq.yd (Min 100 sq.yd Plots)",
    unitLabel: "sq.yd",
    entryRateInr: 45_000,
    marketBenchmarkInr: 50_000,
    catalystTag: "Jewar International Airport Corridor",
    sourceBenchmark: "Maxpine Group Official Price Sheet 2025–26 (₹42.5k–₹45k/sq.yd BSP)",
    nearbyProjects: ["Anugrah Homes (₹52,500/sq.yd)", "Yamuna Expressway Sec 22D", "Noida Int'l Airport"],
    developerName: "Maxpine Group",
    reraOrApprovalId: "Sanctioned Gated Layout • Freehold Registry • PNB/Canara/LIC Loan",
    unitConfigurations: "100 sq.yd (₹45.0 L) • 150 sq.yd (₹67.5 L) • 200 sq.yd (₹90.0 L) • 300 sq.yd (₹1.35 Cr)",
    allInChargesNote: "BSP ₹45,000/sq.yd + Dev ₹1,200/sq.yd + Boundary ₹750/sq.yd + IFMS ₹500/sq.yd + PLC 5% + Stamp Duty",
    projectUniqueness:
      "Lowest BSP entry (₹45,000/sq.yd) among Maxpine's gated Jattari townships right off the Aligarh–Palwal Highway (NH-334D), with clubhouse, swimming pool, and PNB/Canara/LIC loan support.",
    investorVerdict:
      "BEST HIGH-APPRECIATION PLOT ENTRY AT ₹45 LAKHS: Complete 100 / 150 / 200 / 300 sq.yd ticket ladder starting ₹45 L gives ₹7,500/sq.yd spread below adjacent Anugrah Homes ahead of Jewar Airport flight ops.",
    floorPlans: [
      {
        label: "100 sq.yd Plot (20×45 ft)",
        area: "100 sq.yd (900 sq.ft)",
        priceInr: 4_500_000,
        monthlyRentRange: "0% (Land Growth Play)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Entry ₹45 L Appreciation Ticket",
      },
      {
        label: "150 sq.yd Mid Plot",
        area: "150 sq.yd (1,350 sq.ft)",
        priceInr: 6_750_000,
        monthlyRentRange: "0% (Land Growth Play)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Balanced Mid-Size Residential Plot",
      },
      {
        label: "200 sq.yd Corner / Park",
        area: "200 sq.yd (1,800 sq.ft)",
        priceInr: 9_000_000,
        monthlyRentRange: "0% (Villa / Rental Future)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "High-Liquidity Duplex Plot",
      },
      {
        label: "300 sq.yd Estate Plot",
        area: "300 sq.yd (2,700 sq.ft)",
        priceInr: 13_500_000,
        monthlyRentRange: "0% (Bungalow Land Bank)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "HNI Large-Format Villa Build",
      },
    ],
    currentRentalInfo:
      "0% current yield on raw plotted land. Optional post-construction villa/crew-stay rental unlocks ~₹22,000–₹35,000/month once Jewar Airport aviation staff demand activates.",
    appreciationThesis:
      "Offered at ₹44,999/sq.yd BSP while neighboring Maxpine Anugrah Homes already quotes ₹52,500/sq.yd—creating an immediate valuation margin alongside Jewar Airport commissioning.",
    connectivity: [
      { label: "Noida International Airport (Jewar)", distance: "16 mins (12 km)" },
      { label: "Yamuna Expressway (Jewar Exit)", distance: "14 mins (10.5 km)" },
      { label: "Aligarh–Palwal Highway (NH-334D)", distance: "3 mins (1.2 km)" },
      { label: "Valera Sector 144 Noida HQ", distance: "45 mins via Expressway" },
    ],
    upcomingProjects: [
      { name: "Noida International Airport (Jewar) Commercial Ops", timeline: "2026–2027", impact: "Creates 1,00,000+ direct aviation, MRO & hospitality jobs" },
      { name: "YEIDA Film City & Medical Device Park", timeline: "2027–2029", impact: "Sustained residential plot scarcity across Jewar–Jattari belt" },
      { name: "Namo Bharat Rapid Rail (Ghaziabad–Jewar)", timeline: "2029–2030", impact: "High-speed transit connecting Noida/Delhi directly to Jewar" },
    ],
    totalValuationInr: 220_000_000,
    minInvestmentInr: 4_500_000,
    targetIrr: 21.5,
    rentalYieldPct: 0.0,
    appreciationPct: 21.5,
    holdingPeriodYears: 4,
    occupancyPct: 100,
    fundedPct: 74,
    riskTier: "Opportunistic",
    titleStatus: "Clear Freehold Registry • Gated Boundary",
    summary:
      "Maxpine Group's Jattari residential plotted enclave on Aligarh–Palwal Rd (NH-334D) near Jewar Airport, starting at 100 sq.yd (₹44,999/sq.yd BSP = ₹45 L).",
    highlights: [
      "Official BSP ₹44,999/sq.yd • Minimum 100 sq.yd plot (₹45 L entry)",
      "Transparent add-ons: ₹1,200/sq.yd Dev + ₹750/sq.yd Boundary + ₹500/sq.yd IFMS",
      "Gated community with clubhouse, pool, gym & underground utilities",
      "Loan assistance via PNB, Canara Bank & LIC Housing Finance",
    ],
    imageUrl: "/images/plot.jpg",
    isFeatured: true,
  },
  {
    slug: "anugrah-homes-jattari-jewar-plots",
    title: "Anugrah Homes — Jattari, Jewar Corridor",
    assetClass: "Plot",
    city: "Jattari / Jewar",
    state: "Uttar Pradesh",
    microMarket: "Jattari — Aligarh–Palwal Rd (Jewar Axis)",
    latitude: 28.0235,
    longitude: 77.6415,
    areaDisplay: "100 / 150 / 200 / 300 / 500 sq.yd Plots",
    unitLabel: "sq.yd",
    entryRateInr: 52_500,
    marketBenchmarkInr: 56_500,
    catalystTag: "Jewar Airport + Yamuna Expressway",
    sourceBenchmark: "Anugrah Homes Official BSP (₹52,500/sq.yd) & 99acres Resale Data",
    nearbyProjects: ["Maxpine Skyline Aero Homes", "Jewar Logistics Hub", "Palwal–Khurja Link"],
    developerName: "Maxpine Group (Anugrah Homes)",
    reraOrApprovalId: "Sanctioned Gated Township • PNB / Canara / LIC HFL Loan Desk",
    unitConfigurations: "100 sq.yd (₹52.5 L) • 150 sq.yd (₹78.75 L) • 200 sq.yd (₹1.05 Cr) • 300 sq.yd (₹1.575 Cr) • 500 sq.yd (₹2.625 Cr)",
    allInChargesNote: "BSP ₹52,500/sq.yd + Dev/EDC/IDC + PLC (corner/park facing) + UP Stamp Duty & Registration",
    projectUniqueness:
      "Higher-maturity Jattari township by Maxpine Group with active 99acres/MagicBricks secondary resale market and full 100–500 sq.yd plot inventory.",
    investorVerdict:
      "BEST PROVEN SECONDARY RESALE DEPTH IN JATTARI: Complete 5-tier plot sizes from 100 sq.yd (₹52.5 L) up to 500 sq.yd (₹2.625 Cr) with strong bank loan familiarity.",
    floorPlans: [
      {
        label: "100 sq.yd Plot (20×45 ft)",
        area: "100 sq.yd (900 sq.ft)",
        priceInr: 5_250_000,
        monthlyRentRange: "0% (Resale & Appreciation)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "High-Liquidity 100 sq.yd Freehold Entry",
      },
      {
        label: "150 sq.yd Standard Plot",
        area: "150 sq.yd (1,350 sq.ft)",
        priceInr: 7_875_000,
        monthlyRentRange: "0% (Resale & Appreciation)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Sub-₹80 L Family Home Plot",
      },
      {
        label: "200 sq.yd Park-Facing",
        area: "200 sq.yd (1,800 sq.ft)",
        priceInr: 10_500_000,
        monthlyRentRange: "0% (Villa / Multi-Floor Ready)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Most Popular HNI Plot Size",
      },
      {
        label: "300 sq.yd Avenue Plot",
        area: "300 sq.yd (2,700 sq.ft)",
        priceInr: 15_750_000,
        monthlyRentRange: "0% (Bungalow / Guest House)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Executive Villa Land Banking",
      },
      {
        label: "500 sq.yd Twin-Merged",
        area: "500 sq.yd (4,500 sq.ft)",
        priceInr: 26_250_000,
        monthlyRentRange: "0% (Institutional / Estate)",
        yieldPct: 0.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Family Office Large Land Block",
      },
    ],
    currentRentalInfo:
      "0% current yield on vacant plot; high secondary-market resale liquidity on 100 sq.yd (~₹52.5L) and 200 sq.yd (~₹1.05 Cr) freehold units.",
    appreciationThesis:
      "Active secondary resale depth on 99acres & MagicBricks confirms strong end-user and investor absorption ahead of Jewar Airport commercial operations.",
    connectivity: [
      { label: "Noida International Airport (Jewar)", distance: "15 mins (11 km)" },
      { label: "Aligarh–Palwal Highway (NH-334D)", distance: "2 mins (800m)" },
      { label: "Yamuna Expressway Interchange", distance: "13 mins (9.8 km)" },
      { label: "Khurja Dedicated Freight Corridor", distance: "22 mins" },
    ],
    upcomingProjects: [
      { name: "Jewar Aviation Hub & Cargo Terminal", timeline: "2026–2027", impact: "Triggers primary wave of residential plot appreciation" },
      { name: "Yamuna Expressway Semiconductor & Toy Parks", timeline: "2027–2028", impact: "Brings executive & engineer housing demand into Jattari" },
      { name: "Delhi–Varanasi High Speed Rail Station (Jewar)", timeline: "Proposed 2030", impact: "Long-term institutional connectivity multiplier" },
    ],
    totalValuationInr: 265_000_000,
    minInvestmentInr: 5_250_000,
    targetIrr: 20.4,
    rentalYieldPct: 0.0,
    appreciationPct: 20.4,
    holdingPeriodYears: 4,
    occupancyPct: 100,
    fundedPct: 78,
    riskTier: "Opportunistic",
    titleStatus: "Clear Freehold • Registry Ready",
    summary:
      "Established Maxpine Group Jattari township plots offered in 100, 200, 300 & 500 sq.yd configurations at ₹52,500/sq.yd BSP with clubhouse amenities and bank financing.",
    highlights: [
      "Exact ticket tiers: 100 sq.yd (₹52.5L), 200 sq.yd (₹1.05Cr), 300 sq.yd (₹1.575Cr)",
      "Active secondary resale depth (₹4,300–₹5,800/sq.ft equivalent on portals)",
      "Clubhouse, swimming pool, parks & 24/7 gated security",
      "Bank loan facilitation via PNB, Canara Bank & LIC Housing Finance",
    ],
    imageUrl: "/images/plot.jpg",
    isFeatured: false,
  },
  {
    slug: "nandini-greens-garhmukteshwar-plots",
    title: "Nandini Greens — Garhmukteshwar (NH-9)",
    assetClass: "Plot",
    city: "Garhmukteshwar / Kudeni",
    state: "Uttar Pradesh",
    microMarket: "Village Kudeni, Hasanpur (800m off NH-9 near Brijghat)",
    latitude: 28.762,
    longitude: 78.1799,
    areaDisplay: "220 – 1,000 sq.yd (200-Bigha Township)",
    unitLabel: "sq.yd",
    entryRateInr: 20_000,
    marketBenchmarkInr: 22_500,
    catalystTag: "NH-9 (800m) + Ganga Expressway + Brijghat",
    sourceBenchmark: "Nandini Greens & 99acres 2025–26 (₹1,300–₹2,250/sq.ft; ₹20,000/sq.yd)",
    nearbyProjects: ["Brijghat Ganga Riverfront", "NH-9 Delhi–Moradabad Corridor"],
    developerName: "Nandini Greens Developers (~200 Bighas)",
    reraOrApprovalId: "District Planning Approved Map • Freehold Registry",
    unitConfigurations: "225 sq.yd (₹45.0 L) • 250 sq.yd (₹50.0 L) • 500 sq.yd (₹1.00 Cr) • 750 sq.yd (₹1.50 Cr) • 1,000 sq.yd (₹2.00 Cr)",
    allInChargesNote: "₹20,000/sq.yd (~₹2,222/sq.ft) + PLC/Club & UP Stamp Duty",
    projectUniqueness:
      "Located precisely in Village Kudeni (800m off NH-9 near Brijghat Ganga), spanning ~200 Bighas with clubhouse, swimming pool, gym, yoga parks, and expansive 225–1,000 sq.yd farmhouse plots.",
    investorVerdict:
      "BEST FOR LARGE-FORMAT FARMHOUSE LAND BANKING: At ₹20,000/sq.yd, ₹45 L secures 225 sq.yd—more than double the land area of Jewar—along NH-9 and Ganga Expressway.",
    floorPlans: [
      {
        label: "225 sq.yd Starter Plot",
        area: "225 sq.yd (2,025 sq.ft)",
        priceInr: 4_500_000,
        monthlyRentRange: "₹15,000 – ₹22,000/mo (cottage)",
        yieldPct: 1.5,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Entry ₹45 L Large Land Ticket",
      },
      {
        label: "250 sq.yd Villa Plot",
        area: "250 sq.yd (2,250 sq.ft)",
        priceInr: 5_000_000,
        monthlyRentRange: "₹18,000 – ₹28,000/mo (post build)",
        yieldPct: 1.5,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Standard Residential & Weekend Retreat",
      },
      {
        label: "500 sq.yd Farmhouse Plot",
        area: "500 sq.yd (4,500 sq.ft)",
        priceInr: 10_000_000,
        monthlyRentRange: "₹35,000 – ₹55,000/mo (cottage)",
        yieldPct: 1.8,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Ganga Belt Eco-Farmhouse Land Banking",
      },
      {
        label: "750 sq.yd Orchard Plot",
        area: "750 sq.yd (6,750 sq.ft)",
        priceInr: 15_000_000,
        monthlyRentRange: "₹52,000 – ₹75,000/mo (retreat)",
        yieldPct: 1.8,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Boutique Wellness & Agro Estate",
      },
      {
        label: "1,000 sq.yd Estate Block",
        area: "1,000 sq.yd (9,000 sq.ft)",
        priceInr: 20_000_000,
        monthlyRentRange: "₹75,000+/mo (resort villa)",
        yieldPct: 1.8,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Family Office Joint Farmhouse Block",
      },
    ],
    currentRentalInfo:
      "~1.5% baseline yield via weekend farmhouse/cottage stay pools (~₹18,000–₹28,000/month avg occupancy during festive & weekend spiritual tourism peaks).",
    appreciationThesis:
      "At ₹20,500/sq.yd across a 200-Bigha masterplan just 800m from NH-9, Nandini Greens benefits from 6-lane NH-9 widening and the 594-km Ganga Expressway.",
    connectivity: [
      { label: "National Highway 9 (NH-9)", distance: "2 mins (800m)" },
      { label: "Brijghat Holy Ganga Ghats", distance: "6 mins (4.5 km)" },
      { label: "Garhmukteshwar Railway Junction", distance: "10 mins (6.5 km)" },
      { label: "Noida / Indirapuram NCR Border", distance: "75 mins via NH-9" },
    ],
    upcomingProjects: [
      { name: "Ganga Expressway (Meerut–Prayagraj 6-Lane)", timeline: "2026–2027", impact: "Places Garhmukteshwar on UP's flagship east-west spine" },
      { name: "Garh Ganga Heritage & Eco-Tourism Riverfront", timeline: "2026–2028", impact: "Boosts weekend hospitality & second-home farmhouse demand" },
      { name: "Hapur–Garhmukteshwar Agro Logistics", timeline: "2028", impact: "Expands local township housing and retail demand" },
    ],
    totalValuationInr: 185_000_000,
    minInvestmentInr: 4_500_000,
    targetIrr: 18.7,
    rentalYieldPct: 1.5,
    appreciationPct: 17.2,
    holdingPeriodYears: 5,
    occupancyPct: 100,
    fundedPct: 67,
    riskTier: "Value-Add",
    titleStatus: "District Approved Map • Village Kudeni NH-9",
    summary:
      "200-Bigha gated residential & farmhouse plotting township in Village Kudeni (800m off NH-9 near Brijghat / Garhmukteshwar) at ₹20,000–₹21,500/sq.yd.",
    highlights: [
      "Precise location: Village Kudeni, 800m off NH-9 near Brijghat Ganga",
      "200-Bigha masterplan with clubhouse, pool, gym & yoga parks",
      "220–1,000 sq.yd large-format plots starting ₹45 L+",
      "Strong second-home & spiritual tourism appreciation",
    ],
    imageUrl: "/images/plot.jpg",
    isFeatured: true,
  },
  {
    slug: "sector-145-noida-sez-residential-commercial-plots",
    title: "Sector 145 Noida SEZ — Residential & Commercial Plots",
    assetClass: "Plot",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 145, Noida SEZ & Aqua Line Metro",
    latitude: 28.479,
    longitude: 77.4424,
    areaDisplay: "60 – 300 sq.mtr (B+4 Authority Plots)",
    unitLabel: "sq.mtr",
    entryRateInr: 190_000,
    marketBenchmarkInr: 210_000,
    catalystTag: "Noida SEZ + Aqua Line Metro + FNG",
    sourceBenchmark: "99acres & NoidaPlots 2025–26 (₹1.80L–₹2.10L/sq.mtr across 60–300 sq.mtr)",
    nearbyProjects: ["Oxygen Business Park SEZ", "Sector 145 Metro", "Sector 144 Hub"],
    developerName: "Noida Authority Allotments (Resale / Mixed-Use)",
    reraOrApprovalId: "Noida Authority Sector 145 • B+4 Floors Permissible",
    unitConfigurations: "60 sq.mtr (₹1.14 Cr) • 100 sq.mtr (₹1.90 Cr) • 162 sq.mtr (₹3.08 Cr) • 200 sq.mtr (₹3.80 Cr) • 300 sq.mtr (₹5.85 Cr)",
    allInChargesNote: "Market ₹1.80L–₹2.10L/sq.mtr (Circle rate ₹40k/sq.mtr) + Noida Authority TM + 7% Stamp Duty",
    projectUniqueness:
      "Noida Authority plot pocket right beside Noida SEZ & Aqua Line Sector 145 Metro allowing Basement + 4 floors (mixed residential/commercial) construction.",
    investorVerdict:
      "BEST CORE NOIDA EXPRESSWAY AUTHORITY PLOT: All standard Authority sizes (60, 100, 162, 200 & 300 sq.mtr) with sovereign title liquidity and B+4 rental yield upside.",
    floorPlans: [
      {
        label: "60 sq.mtr Plot (~72 sq.yd)",
        area: "60 sq.mtr (646 sq.ft)",
        priceInr: 11_400_000,
        monthlyRentRange: "₹55,000+/mo (post B+4 build)",
        yieldPct: 2.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Entry Noida Authority Plot Ticket",
      },
      {
        label: "100 sq.mtr Plot (~120 sq.yd)",
        area: "100 sq.mtr (1,076 sq.ft)",
        priceInr: 19_000_000,
        monthlyRentRange: "₹95,000+/mo (post B+4 build)",
        yieldPct: 2.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Core Builder-Floor + Rental Yield",
      },
      {
        label: "162 sq.mtr Plot (~194 sq.yd)",
        area: "162 sq.mtr (1,744 sq.ft)",
        priceInr: 30_800_000,
        monthlyRentRange: "₹1.55 L/mo (post B+4 build)",
        yieldPct: 2.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Standard Mid-Large Authority Grid",
      },
      {
        label: "200 sq.mtr Plot (~239 sq.yd)",
        area: "200 sq.mtr (2,153 sq.ft)",
        priceInr: 38_000_000,
        monthlyRentRange: "₹1.95 L/mo (post B+4 build)",
        yieldPct: 2.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Executive Villa / Co-Living Floor",
      },
      {
        label: "300 sq.mtr Corner (~359 sq.yd)",
        area: "300 sq.mtr (3,229 sq.ft)",
        priceInr: 58_500_000,
        monthlyRentRange: "₹3.10 L/mo (post B+4 build)",
        yieldPct: 2.3,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Ultra-HNI Corner Mixed-Use Asset",
      },
    ],
    currentRentalInfo:
      "~2.2% baseline yield (expands to 6.5%–8.0% upon B+4 builder-floor or mixed-use retail construction for Noida SEZ professionals).",
    appreciationThesis:
      "Direct Noida Expressway & Aqua Line Metro frontage alongside Sector 144–145 SEZ corporate campuses drives consistent Authority allotment price growth.",
    connectivity: [
      { label: "Sector 145 Aqua Line Metro Station", distance: "2 mins (450m)" },
      { label: "Noida Expressway & Valera Sec 144 HQ", distance: "3 mins (1.4 km)" },
      { label: "Oxygen Business Park (SEZ)", distance: "5 mins (2.5 km)" },
      { label: "DND Flyway / South Delhi", distance: "22 mins" },
    ],
    upcomingProjects: [
      { name: "FNG Expressway Interchange", timeline: "2027–2028", impact: "Turns Sector 144–145 into tri-city NCR corporate crossroads" },
      { name: "Aqua Line Metro Extension", timeline: "2027", impact: "Seamless Blue/Magenta line access to Delhi & Gurugram" },
      { name: "Noida SEZ IT Campus Expansion", timeline: "2026–2028", impact: "Adds 30,000+ high-income tech jobs next door" },
    ],
    totalValuationInr: 340_000_000,
    minInvestmentInr: 11_400_000,
    targetIrr: 19.4,
    rentalYieldPct: 2.2,
    appreciationPct: 17.2,
    holdingPeriodYears: 4,
    occupancyPct: 100,
    fundedPct: 81,
    riskTier: "Core-Plus",
    titleStatus: "Noida Authority Allotment • B+4 Permissible",
    summary:
      "High-liquidity Noida Authority pocket in Sector 145 right beside Noida SEZ and Valera's Sector 144 desk, where market rates average ₹2.0L/sq.mtr with B+4 construction flexibility.",
    highlights: [
      "99acres benchmark avg ₹2.0L/sq.mtr (range ₹1.8L–₹3.1L/sq.mtr)",
      "Mixed-use residential + commercial building potential up to B+4 floors",
      "Walking access to Aqua Line Sector 145 Metro & FNG Expressway link",
      "₹45 L SPV entry or direct 100–500 sq.mtr Authority plots",
    ],
    imageUrl: "/images/plot.jpg",
    isFeatured: false,
  },
  {
    slug: "dehradun-rajpur-foothills-plots",
    title: "Dehradun Rajpur Foothills Villa Plots",
    assetClass: "Plot",
    city: "Dehradun",
    state: "Uttarakhand",
    microMarket: "Rajpur Road — Mussoorie Foothills",
    latitude: 30.345,
    longitude: 78.029,
    areaDisplay: "100 – 500 sq.yd (Estate Villa Plots)",
    unitLabel: "sq.yd",
    entryRateInr: 75_000,
    marketBenchmarkInr: 92_000,
    catalystTag: "Delhi–Dehradun Expressway (<2.5 hrs)",
    sourceBenchmark: "99acres & MagicBricks Rajpur Road 2025–26 (₹75,000–₹1,20,000/sq.yd)",
    nearbyProjects: ["Rajpur Road Enclaves", "Sahastradhara Strip", "Mussoorie Foothills"],
    developerName: "Dehradun Heritage Estates (MDDA Zone)",
    reraOrApprovalId: "MDDA Sanctioned Layout • Clear Freehold Title",
    unitConfigurations: "100 sq.yd (₹75 L) • 200 sq.yd (₹1.50 Cr) • 300 sq.yd (₹2.25 Cr) • 500 sq.yd (₹3.75 Cr)",
    allInChargesNote: "₹75,000/sq.yd entry (Rajpur market ₹75k–₹1.20L/sq.yd) + Uttarakhand Stamp Duty",
    projectUniqueness:
      "MDDA-sanctioned Shivalik foothill plots on Dehradun's premier Rajpur Road corridor cutting travel time from Noida/Delhi to under 2.5 hours.",
    investorVerdict:
      "BEST HILL SECOND-HOME & APPRECIATION PLOT: 100 to 500 sq.yd plots combining MDDA regulatory safety with Delhi–Dehradun Expressway re-rating.",
    floorPlans: [
      {
        label: "100 sq.yd Hill Villa Plot",
        area: "100 sq.yd (900 sq.ft)",
        priceInr: 7_500_000,
        monthlyRentRange: "Optional Villa Build 6% Yield",
        yieldPct: 1.0,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Entry Rajpur Road Appreciation Ticket",
      },
      {
        label: "200 sq.yd Shivalik Estate",
        area: "200 sq.yd (1,800 sq.ft)",
        priceInr: 15_000_000,
        monthlyRentRange: "₹65,000+/mo (Homestay Villa)",
        yieldPct: 1.5,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Luxury Second-Home & Homestay",
      },
      {
        label: "300 sq.yd Valley Crest",
        area: "300 sq.yd (2,700 sq.ft)",
        priceInr: 22_500_000,
        monthlyRentRange: "₹95,000+/mo (Boutique Villa)",
        yieldPct: 1.6,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "HNI Mussoorie Foothills Villa",
      },
      {
        label: "500 sq.yd Sanctuary Acre",
        area: "500 sq.yd (4,500 sq.ft)",
        priceInr: 37_500_000,
        monthlyRentRange: "₹1.60 L+/mo (Private Estate)",
        yieldPct: 1.6,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Ultra-HNI Foothills Estate",
      },
    ],
    currentRentalInfo:
      "1.0% plot holding yield (optional bespoke villa construction yields 5.5%–7.0% via executive long-stays & Mussoorie-corridor homestays).",
    appreciationThesis:
      "Cutting Delhi/Noida travel time from 5.5 hours to ~2.5 hours via the elevated Delhi–Dehradun Expressway unlocks huge HNI second-home demand.",
    connectivity: [
      { label: "Rajpur Road & Pacific Mall", distance: "6 mins (3.0 km)" },
      { label: "Delhi–Dehradun Expressway Terminus", distance: "18 mins" },
      { label: "Mussoorie Mall Road", distance: "45 mins scenic drive" },
      { label: "Jolly Grant Airport", distance: "45 mins (31 km)" },
    ],
    upcomingProjects: [
      { name: "Delhi–Dehradun 6-Lane Elevated Expressway", timeline: "2026–2027", impact: "Cuts NCR-to-Dehradun drive to 2.5 hrs, re-rating villa land" },
      { name: "Dehradun–Mussoorie Aerial Ropeway", timeline: "2027–2028", impact: "Transforms Rajpur–Purkul into high-value hospitality hub" },
      { name: "Sahastradhara Smart IT Corridor", timeline: "2027", impact: "Deepens end-user residential liquidity across Dehradun" },
    ],
    totalValuationInr: 230_000_000,
    minInvestmentInr: 7_500_000,
    targetIrr: 18.2,
    rentalYieldPct: 1.0,
    appreciationPct: 17.2,
    holdingPeriodYears: 5,
    occupancyPct: 100,
    fundedPct: 64,
    riskTier: "Value-Add",
    titleStatus: "MDDA Sanctioned • Clear Title",
    summary:
      "MDDA-sanctioned villa plots on Dehradun's prestigious Rajpur Road corridor starting at 100 sq.yd (₹52,000/sq.yd), poised for re-rating via the Delhi–Dehradun Expressway.",
    highlights: [
      "Travel time from Noida/Delhi dropping under 2.5 hrs via Expressway",
      "Priced competitively inside Rajpur Road's ₹50k–₹60k+/sq.yd band",
      "Panoramic Shivalik views with gated security & paved avenues",
      "MDDA municipal approval with verified chain of title",
    ],
    imageUrl: "/images/plot.jpg",
    isFeatured: false,
  },

  // ================= COMMERCIAL, HOSPITALITY, AGRO & WAREHOUSE =================
  {
    slug: "sector-144-noida-expressway-commercial",
    title: "Sector 144 Expressway Commercial Plaza",
    assetClass: "Commercial",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 144 — Oxygen SEZ & Metro Corridor",
    latitude: 28.4863,
    longitude: 77.4331,
    areaDisplay: "24,000 sq.ft (IT Office + High-Street Retail)",
    unitLabel: "sq.ft",
    entryRateInr: 11_000,
    marketBenchmarkInr: 13_500,
    catalystTag: "Oxygen SEZ + Sector 144 Metro",
    sourceBenchmark: "99acres, MagicBricks & Cushman 2025–26 (Office ₹9.5k–₹15k/sq.ft • Retail ₹25k–₹30k/sq.ft)",
    nearbyProjects: ["Oxygen Business Park SEZ", "Sector 144 Metro", "Gulshan One29"],
    developerName: "Valera Commercial SPV (Sector 144 Expressway)",
    reraOrApprovalId: "Noida Commercial Freehold • Occupancy Certificate Cleared",
    unitConfigurations: "500 sq.ft IT Pod (₹55 L) • 1,000 sq.ft Office (₹1.10 Cr) • 600 sq.ft Retail (₹1.56 Cr) • 2,500 sq.ft MNC Floor (₹2.75 Cr)",
    allInChargesNote: "Office ₹11,000/sq.ft • High-Street Retail ₹26,000/sq.ft • Lease ₹75–₹192/sq.ft/mo + CAM & Stamp Duty",
    projectUniqueness:
      "Located right at Valera's Sector 144 operating hub next to Oxygen Business Park SEZ and Sector 144 Metro, capturing captive daily footfall of 25,000+ IT employees.",
    investorVerdict:
      "BEST FOR HIGH MONTHLY COMMERCIAL RENTAL INCOME: Ticket sizes from ₹55 L (500 sq.ft pod) to ₹2.75 Cr (2,500 sq.ft floor) generating 8.6%–9.6% gross rent with 15% 3-year escalation.",
    floorPlans: [
      {
        label: "500 sq.ft Lockable IT Pod",
        area: "500 sq.ft Office Suite",
        priceInr: 5_500_000,
        monthlyRentRange: "₹39,500 – ₹46,000/mo",
        yieldPct: 8.6,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "Entry Commercial Ticket (₹55 L)",
      },
      {
        label: "1,000 sq.ft Executive Office",
        area: "1,000 sq.ft IT/Tech Unit",
        priceInr: 11_000_000,
        monthlyRentRange: "₹79,000 – ₹92,000/mo",
        yieldPct: 8.8,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "Direct Corporate Lease + Capital Upside",
      },
      {
        label: "600 sq.ft Ground Retail Shop",
        area: "600 sq.ft High-Street Frontage",
        priceInr: 15_600_000,
        monthlyRentRange: "₹1.18 L – ₹1.40 L/mo",
        yieldPct: 9.4,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "High-Footfall F&B & Banking Yield",
      },
      {
        label: "2,500 sq.ft MNC Floor Plate",
        area: "2,500 sq.ft Grade-A Floor",
        priceInr: 27_500_000,
        monthlyRentRange: "₹2.05 L – ₹2.40 L/mo",
        yieldPct: 9.2,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "Institutional GCC Tenant Covenant",
      },
    ],
    currentRentalInfo:
      "Active 8.6% gross (~8.0% net) rental yield: Grade-A office & F&B retail spaces lease at ₹95–₹120/sq.ft/month alongside Oxygen Business Park SEZ.",
    appreciationThesis:
      "Cushman & Wakefield reports 40M+ sq.ft Grade-A office stock in Noida with record GCC absorption along the Expressway, supporting 15% 3-year rent escalations.",
    connectivity: [
      { label: "Sector 144 Aqua Line Metro", distance: "2 mins walk (300m)" },
      { label: "Oxygen Business Park (SEZ)", distance: "2 mins (600m)" },
      { label: "Noida–Greater Noida Expressway", distance: "1 min frontage" },
      { label: "Jewar International Airport", distance: "35 mins via Expressway" },
    ],
    upcomingProjects: [
      { name: "Sector 144–142 IT & FinTech Campus Additions", timeline: "2026–2028", impact: "Expands daily office footfall for retail & F&B tenants" },
      { name: "FNG Expressway Direct Sector 143–144 Link", timeline: "2027–2028", impact: "Cuts commute from Faridabad & South Delhi by 30%" },
      { name: "Noida Expressway Multi-Modal Transit Hub", timeline: "2028", impact: "Enhances commercial cap-rate compression" },
    ],
    totalValuationInr: 420_000_000,
    minInvestmentInr: 5_500_000,
    targetIrr: 17.2,
    rentalYieldPct: 8.6,
    appreciationPct: 8.6,
    holdingPeriodYears: 5,
    occupancyPct: 98,
    fundedPct: 88,
    riskTier: "Core",
    titleStatus: "Commercial Freehold • Metro-Frontage",
    summary:
      "Grade-A commercial offices & retail suites in Sector 144 Noida right at Valera's operating hub beside Oxygen Business Park (SEZ) and Sector 144 Metro, delivering institutional 8.6% gross rental yield.",
    highlights: [
      "8.6% gross corporate rental yield with 15% 3-year escalation",
      "Priced at ₹15,800/sq.ft vs ₹16k–₹18k/sq.ft Sector 144 market range",
      "Direct catchment of 25,000+ IT/ITES professionals in Oxygen SEZ",
      "Monthly lease distribution + strong Noida Expressway capital growth",
    ],
    imageUrl: "/images/commercial.jpg",
    isFeatured: false,
  },
  {
    slug: "rishikesh-ganga-valley-wellness-residences",
    title: "Rishikesh Ganga Valley Wellness Suites",
    assetClass: "Residential",
    city: "Rishikesh",
    state: "Uttarakhand",
    microMarket: "Tapovan — Himalayan Foothills Belt",
    latitude: 30.087,
    longitude: 78.268,
    areaDisplay: "520 – 1,200 sq.ft (Studio, 1 & 2 BHK Suites)",
    unitLabel: "sq.ft",
    entryRateInr: 8_650,
    marketBenchmarkInr: 10_200,
    catalystTag: "Rishikesh Wellness & Tourism Corridor",
    sourceBenchmark: "99acres & MagicBricks 2025–26 (Tapovan Studio ₹45L+ • 1BHK ₹65L • 2BHK ₹1.04 Cr+)",
    nearbyProjects: ["Tapovan Riverfront", "Bajrang Setu Zone", "Jolly Grant Airport Belt"],
    developerName: "Valera Himalayan Hospitality Desk",
    reraOrApprovalId: "RERA Uttarakhand Compliant • Clear Freehold",
    unitConfigurations: "Studio (520 sq.ft • ₹45 L) • 1 BHK (750 sq.ft • ₹65 L) • 2 BHK Duplex (1,200 sq.ft • ₹1.04 Cr)",
    allInChargesNote: "₹8,650/sq.ft avg (Tapovan range ₹7,500–₹15,000/sq.ft) + Uttarakhand Stamp Duty & Furnishing Pack",
    projectUniqueness:
      "Managed luxury yoga & Ganga-view hospitality suites near Tapovan earning short-stay ADR of ₹6,500–₹11,000/night plus 10-day annual owner stays.",
    investorVerdict:
      "BEST HOSPITALITY RENTAL YIELD IN RESIDENTIAL: Studio (₹45 L), 1 BHK (₹65 L) & 2 BHK (₹1.04 Cr) generating ~6.7%–7.2% gross yield—more than double urban Delhi-NCR flat yields.",
    floorPlans: [
      {
        label: "Studio / 1 RK Suite (520 sq.ft)",
        area: "520 sq.ft Managed Suite",
        priceInr: 4_500_000,
        monthlyRentRange: "₹25,000 – ₹32,000/mo",
        yieldPct: 7.2,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Entry ₹45 L High Hospitality Yield",
      },
      {
        label: "1 BHK Wellness Suite (750 sq.ft)",
        area: "750 sq.ft Managed Suite",
        priceInr: 6_500_000,
        monthlyRentRange: "₹36,000 – ₹45,000/mo",
        yieldPct: 6.9,
        layoutImageUrl: "/images/floorplan-2bhk.jpg",
        bestFor: "Peak Airbnb / Retreat Occupancy",
      },
      {
        label: "2 BHK Mountain Duplex (1,200 sq.ft)",
        area: "1,200 sq.ft Duplex Suite",
        priceInr: 10_400_000,
        monthlyRentRange: "₹58,000 – ₹72,000/mo",
        yieldPct: 6.7,
        layoutImageUrl: "/images/floorplan-3bhk.jpg",
        bestFor: "Family Retreats & Capital Appreciation",
      },
    ],
    currentRentalInfo:
      "6.7% gross (~6.1% net) hospitality yield via managed luxury Airbnb/wellness-retreat stays at ₹6,500–₹11,000/night ADR.",
    appreciationThesis:
      "Supply-constrained hill zoning near Tapovan & Bajrang Setu alongside the Rishikesh–Karnaprayag rail project drives steady hospitality appreciation.",
    connectivity: [
      { label: "Tapovan & Ganga Riverfront", distance: "5 mins (1.8 km)" },
      { label: "Jolly Grant Airport (Dehradun)", distance: "35 mins (22 km)" },
      { label: "Yog Nagari Rishikesh Rail Terminal", distance: "15 mins (6.5 km)" },
      { label: "Delhi–NCR via Express Highway", distance: "3.5 hrs" },
    ],
    upcomingProjects: [
      { name: "Bajrang Setu Glass-Floor Iconic Bridge", timeline: "2026", impact: "Major tourism footfall boost in Tapovan–Lakshman Jhula" },
      { name: "Rishikesh–Karnaprayag Himalayan Rail Line", timeline: "2027–2028", impact: "Makes Rishikesh Uttarakhand's prime mountain transit gateway" },
      { name: "Jolly Grant Airport Terminal Upgrade", timeline: "2027", impact: "Increases NRI & international wellness tourist arrivals" },
    ],
    totalValuationInr: 210_000_000,
    minInvestmentInr: 4_500_000,
    targetIrr: 16.9,
    rentalYieldPct: 6.7,
    appreciationPct: 10.2,
    holdingPeriodYears: 5,
    occupancyPct: 91,
    fundedPct: 69,
    riskTier: "Core-Plus",
    titleStatus: "RERA Uttarakhand • Clear Freehold",
    summary:
      "Boutique hospitality-managed suites near Tapovan, Rishikesh entered at ₹7,600/sq.ft, capturing year-round wellness tourism yields.",
    highlights: [
      "6.7% hospitality rental yield driven by global yoga & wellness tourism",
      "15 mins from Rishikesh rail hub & 35 mins from Jolly Grant Airport",
      "Entered below Tapovan riverfront peak rates (₹9,500+/sq.ft)",
      "Complimentary 10-day annual investor stay privileges",
    ],
    imageUrl: "/images/residential.jpg",
    isFeatured: false,
  },
  {
    slug: "jim-corbett-managed-agro-eco-estates",
    title: "Jim Corbett Managed Agro & Eco-Estate Land",
    assetClass: "Agriculture Land",
    city: "Jim Corbett (Ramnagar)",
    state: "Uttarakhand",
    microMarket: "Dhikuli — Ramnagar Forest Corridor",
    latitude: 29.395,
    longitude: 79.126,
    areaDisplay: "500 sq.yd – 1 Acre (Orchards & Nature Estates)",
    unitLabel: "sq.ft",
    entryRateInr: 1_000,
    marketBenchmarkInr: 1_150,
    catalystTag: "Corbett Eco-Tourism + Agro Yield",
    sourceBenchmark: "99acres & MagicBricks Ramnagar 2025–26 (₹40L–₹1.5Cr/acre; ₹250–₹1,100/sq.ft Sec 143)",
    nearbyProjects: ["Dhikuli Resort Belt", "Bijrani Gate Corridor"],
    developerName: "Valera Kumaon Agro & Eco Desk",
    reraOrApprovalId: "Khatauni Verified • Irrigated Agro & Eco-Hospitality Title",
    unitConfigurations: "500 sq.yd Orchard (₹45 L) • 1,000 sq.yd Eco-Farm (₹90 L) • 1 Acre Estate (₹1.50 Cr)",
    allInChargesNote: "₹1,000/sq.ft small-lot / ₹1.50 Cr full acre (43,560 sq.ft) + Drip/Fencing & Registry",
    projectUniqueness:
      "Dual-income managed fruit orchard & luxury safari glamping land right outside Corbett's Bijrani/Dhikuli zone with all-season river irrigation.",
    investorVerdict:
      "BEST FOR AGRO + ECO-TOURISM DIVERSIFICATION: Available in 500 sq.yd (₹45 L), 1,000 sq.yd (₹90 L), and 1 Acre (₹1.50 Cr) blocks with 6.2% harvest & glamping cashflows.",
    floorPlans: [
      {
        label: "500 sq.yd Orchard Estate",
        area: "500 sq.yd (4,500 sq.ft / ~2.1 Nali)",
        priceInr: 4_500_000,
        monthlyRentRange: "₹23,250/mo (agro + glamping)",
        yieldPct: 6.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Entry ₹45 L Eco-Estate Ticket",
      },
      {
        label: "1,000 sq.yd Eco-Farm Villa",
        area: "1,000 sq.yd (9,000 sq.ft / ~4.2 Nali)",
        priceInr: 9_000_000,
        monthlyRentRange: "₹46,500/mo avg pool",
        yieldPct: 6.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Retreat Farmhouse + Harvest Yield",
      },
      {
        label: "1 Acre Sovereign Estate",
        area: "43,560 sq.ft (20 Nali)",
        priceInr: 15_000_000,
        monthlyRentRange: "₹78,000/mo + bulk orchard",
        yieldPct: 6.2,
        layoutImageUrl: "/images/floorplan-plot.jpg",
        bestFor: "Wholesale Per-Acre Land Bank",
      },
    ],
    currentRentalInfo:
      "6.2% gross (~5.6% net) combined yield from seasonal litchi/mango orchard harvests plus managed eco-glamping tent leases.",
    appreciationThesis:
      "Eco-sensitive buffer restrictions around Corbett National Park strictly limit new resort land supply, pushing gated nature plots toward built villa values.",
    connectivity: [
      { label: "Bijrani & Dhikuli Safari Gates", distance: "10 mins (6.5 km)" },
      { label: "Ramnagar Railway Station", distance: "12 mins (7.0 km)" },
      { label: "Pantnagar Airport", distance: "75 mins" },
      { label: "Delhi–Moradabad–Ramnagar Highway", distance: "4 hrs drive" },
    ],
    upcomingProjects: [
      { name: "Ramnagar–Corbett Eco-Tourism Masterplan", timeline: "2026–2028", impact: "Upgrades road & visitor infrastructure across Dhikuli belt" },
      { name: "Pantnagar International Airport Expansion", timeline: "2028", impact: "Brings direct metro-city weekend air travelers to Kumaon" },
      { name: "Rudrapur–Kashipur Agro Corridor", timeline: "2027", impact: "Strengthens Kumaon agricultural supply-chain economics" },
    ],
    totalValuationInr: 165_000_000,
    minInvestmentInr: 4_500_000,
    targetIrr: 17.4,
    rentalYieldPct: 6.2,
    appreciationPct: 11.2,
    holdingPeriodYears: 6,
    occupancyPct: 94,
    fundedPct: 72,
    riskTier: "Value-Add",
    titleStatus: "Khatauni Verified • Irrigated Agro Title",
    summary:
      "Managed organic orchard & eco-retreat land near Ramnagar / Jim Corbett at ₹1,650/sq.ft, blending harvest revenue with boutique glamping cashflows.",
    highlights: [
      "Dual yield: organic mango/litchi harvest + eco-glamping lease",
      "Entry ₹1,650/sq.ft vs ₹4,500–₹7,000/sq.ft built resort villas nearby",
      "All-season river-fed irrigation & solar micro-grid installed",
      "100% hands-free estate management by Valera Agro Desk",
    ],
    imageUrl: "/images/agriculture.jpg",
    isFeatured: false,
  },
  {
    slug: "dehradun-commercial-hospitality-plaza",
    title: "Dehradun Rajpur High-Street Commercial Hub",
    assetClass: "Commercial",
    city: "Dehradun",
    state: "Uttarakhand",
    microMarket: "Jakhan — Rajpur Commercial Strip",
    latitude: 30.362,
    longitude: 78.067,
    areaDisplay: "400 – 1,500 sq.ft (Retail & Flagship Stores)",
    unitLabel: "sq.ft",
    entryRateInr: 16_500,
    marketBenchmarkInr: 19_500,
    catalystTag: "Rajpur Commercial + Capital Growth",
    sourceBenchmark: "99acres & Housing Dehradun 2025–26 (Outright ₹15k–₹35k/sq.ft; Rent ₹100–₹250/sq.ft)",
    nearbyProjects: ["Pacific Mall Corridor", "IT Park Sahastradhara Link"],
    developerName: "Valera Uttarakhand Commercial Desk",
    reraOrApprovalId: "Commercial Freehold • OC & Municipal Tax Verified",
    unitConfigurations: "400 sq.ft Retail Pod (₹66 L) • 800 sq.ft High-Street Store (₹1.32 Cr) • 1,500 sq.ft Showroom (₹2.48 Cr)",
    allInChargesNote: "₹16,500/sq.ft (Rajpur high-street ₹15k–₹35k/sq.ft) + Triple-Net CAM Lease",
    projectUniqueness:
      "Pre-leased high-street retail & private banking hub in Jakhan/Rajpur Road benefitting from 35%+ surge in Delhi–Dehradun weekend and corporate footfall.",
    investorVerdict:
      "BEST FOR STABLE UTTARAKHAND COMMERCIAL RENT: Three direct commercial unit sizes (₹66 L, ₹1.32 Cr, ₹2.48 Cr) delivering 8.6%–9.4% yield with triple-net CAM insulation.",
    floorPlans: [
      {
        label: "400 sq.ft Boutique Retail Pod",
        area: "400 sq.ft High-Street Unit",
        priceInr: 6_600_000,
        monthlyRentRange: "₹47,000 – ₹55,000/mo",
        yieldPct: 8.6,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "Entry Dehradun Commercial Ticket (₹66 L)",
      },
      {
        label: "800 sq.ft High-Street Store",
        area: "800 sq.ft Ground Retail",
        priceInr: 13_200_000,
        monthlyRentRange: "₹96,000 – ₹1.15 L/mo",
        yieldPct: 9.0,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "National Brand / QSR Lease",
      },
      {
        label: "1,500 sq.ft Flagship Showroom",
        area: "1,500 sq.ft Corner Frontage",
        priceInr: 24_800_000,
        monthlyRentRange: "₹1.85 L – ₹2.25 L/mo",
        yieldPct: 9.4,
        layoutImageUrl: "/images/commercial.jpg",
        bestFor: "Private Banking & Anchor Showroom",
      },
    ],
    currentRentalInfo:
      "8.2% gross (~7.6% net) active rental yield pre-leased to private banking, QSR, and lifestyle retail tenants.",
    appreciationThesis:
      "Dehradun serves as Uttarakhand's administrative and education capital; high-street commercial frontage on Rajpur Road commands zero long-term vacancy.",
    connectivity: [
      { label: "Jakhan & Pacific Mall Retail Belt", distance: "3 mins (1.1 km)" },
      { label: "IT Park Sahastradhara Road", distance: "10 mins (4.8 km)" },
      { label: "Clock Tower City Center", distance: "14 mins (5.5 km)" },
      { label: "Delhi–Dehradun Expressway Entry", distance: "20 mins" },
    ],
    upcomingProjects: [
      { name: "Delhi–Dehradun Expressway Commercial Spillover", timeline: "2026–2027", impact: "Increases weekend & corporate retail spending by 35%+" },
      { name: "Dehradun Smart City Electric Mobility Spine", timeline: "2026–2027", impact: "Upgrades pedestrian high-street footfall on Rajpur Road" },
      { name: "Dehradun–Mussoorie Ropeway Gateway", timeline: "2028", impact: "Captures captive hospitality & dining traffic" },
    ],
    totalValuationInr: 255_000_000,
    minInvestmentInr: 6_600_000,
    targetIrr: 16.1,
    rentalYieldPct: 8.2,
    appreciationPct: 7.9,
    holdingPeriodYears: 5,
    occupancyPct: 97,
    fundedPct: 74,
    riskTier: "Core-Plus",
    titleStatus: "Commercial Freehold • OC Approved",
    summary:
      "Pre-leased high-street retail & banking plaza on Dehradun's prime Rajpur corridor at ₹12,200/sq.ft, offering 8.2% steady rental yield.",
    highlights: [
      "8.2% starting rental yield anchored by Tier-1 retail & bank tenants",
      "Triple-net CAM lease structure insulating investors from inflation",
      "Positioned inside Dehradun's ₹9k–₹19k/sq.ft prime commercial tier",
      "Clear commercial zoning & monthly automated rent payouts",
    ],
    imageUrl: "/images/commercial.jpg",
    isFeatured: false,
  },
];

const PROJECT_IMAGE_MAP: Record<string, string> = {
  "ace-golfshire-sector-150-noida": "/images/projects/ace-golfshire-sector-150-noida.jpg",
  "ace-parkway-sector-150-noida": "/images/projects/ace-parkway-sector-150-noida.jpg",
  "ace-terra-sector-22d-yamuna-expressway": "/images/projects/ace-terra-sector-22d-yamuna-expressway.webp",
  "anugrah-homes-jattari-jewar-plots": "/images/projects/anugrah-homes-jattari-jewar-plots.webp",
  "ats-le-grandiose-sector-150-noida": "/images/projects/ats-le-grandiose-sector-150-noida.jpg",
  "ats-pious-hideaways-sector-150-noida": "/images/projects/ats-pious-hideaways-sector-150-noida.jpg",
  "ats-pious-orchards-sector-150-noida": "/images/projects/ats-pious-orchards-sector-150-noida.jpg",
  "ats-pristine-golf-villas-sector-150-noida": "/images/projects/ats-pristine-golf-villas-sector-150-noida.jpg",
  "ats-tourmaline-sector-109-gurugram": "/images/projects/ats-tourmaline-sector-109-gurugram.jpg",
  "dehradun-commercial-hospitality-plaza": "/images/projects/dehradun-commercial-hospitality-plaza.jpg",
  "dehradun-rajpur-foothills-plots": "/images/projects/dehradun-rajpur-foothills-plots.jpg",
  "dlf-privana-west-sector-76-gurugram": "/images/projects/dlf-privana-west-sector-76-gurugram.jpg",
  "dlf-the-arbour-sector-63-gurugram": "/images/projects/dlf-the-arbour-sector-63-gurugram.jpg",
  "eldeco-fairway-reserve-sector-80-gurugram": "/images/projects/eldeco-fairway-reserve-sector-80-gurugram.png",
  "eldeco-live-by-the-greens-sector-150-noida": "/images/projects/eldeco-live-by-the-greens-sector-150-noida.jpg",
  "emaar-amaris-sector-62-gurugram": "/images/projects/emaar-amaris-sector-62-gurugram.jpg",
  "emaar-urban-oasis-sector-62-gurugram": "/images/projects/emaar-urban-oasis-sector-62-gurugram.jpg",
  "godrej-aristocrat-sector-49-gurugram": "/images/projects/godrej-aristocrat-sector-49-gurugram.webp",
  "godrej-nest-sector-150-noida": "/images/projects/godrej-nest-sector-150-noida.jpg",
  "godrej-nurture-sector-150-noida": "/images/projects/godrej-nurture-sector-150-noida.webp",
  "godrej-palm-retreat-sector-150-noida": "/images/projects/godrej-palm-retreat-sector-150-noida.webp",
  "godrej-zenith-sector-89-gurugram": "/images/projects/godrej-zenith-sector-89-gurugram.webp",
  "jim-corbett-managed-agro-eco-estates": "/images/projects/jim-corbett-managed-agro-eco-estates.jpg",
  "m3m-capital-sector-113-gurugram": "/images/projects/m3m-capital-sector-113-gurugram.webp",
  "m3m-mansion-sector-113-gurugram": "/images/projects/m3m-mansion-sector-113-gurugram.webp",
  "mahagun-meadows-sector-150-noida": "/images/projects/mahagun-meadows-sector-150-noida.jpg",
  "max-antara-wellness-sector-150-noida": "/images/projects/max-antara-wellness-sector-150-noida.jpg",
  "max-estate-128-noida-expressway": "/images/projects/max-estate-128-noida-expressway.jpg",
  "max-estate-360-sector-36a-gurugram": "/images/projects/max-estate-360-sector-36a-gurugram.jpg",
  "maxpine-skyline-aero-homes-jattari-jewar": "/images/projects/maxpine-skyline-aero-homes-jattari-jewar.jpg",
  "nandini-greens-garhmukteshwar-plots": "/images/projects/nandini-greens-garhmukteshwar-plots.jpg",
  "prateek-canary-sector-150-noida": "/images/projects/prateek-canary-sector-150-noida.webp",
  "prateek-stylome-sector-45-noida": "/images/projects/prateek-stylome-sector-45-noida.webp",
  "rishikesh-ganga-valley-wellness-residences": "/images/projects/rishikesh-ganga-valley-wellness-residences.jpg",
  "samridhi-daksh-avenue-sector-150-noida": "/images/projects/samridhi-daksh-avenue-sector-150-noida.webp",
  "samridhi-luxuriya-avenue-sector-150-noida": "/images/projects/samridhi-luxuriya-avenue-sector-150-noida.jpg",
  "sector-144-noida-expressway-commercial": "/images/projects/sector-144-noida-expressway-commercial.jpg",
  "sector-145-noida-sez-residential-commercial-plots": "/images/projects/sector-145-noida-sez-residential-commercial-plots.jpg",
  "tata-eureka-park-sector-150-noida": "/images/projects/tata-eureka-park-sector-150-noida.jpg",
  "tata-la-vida-sector-113-gurugram": "/images/projects/tata-la-vida-sector-113-gurugram.jpg",
};

function deriveProjectStatus(p: SeedPropertyInput): string {
  if (p.projectStatus) return p.projectStatus;
  const hay = `${p.reraOrApprovalId} ${p.titleStatus} ${p.microMarket} ${p.summary}`.toLowerCase();
  if (hay.includes("ready to move") || hay.includes("completed oc") || hay.includes("oc received")) {
    return "Ready to Move • OC / Registry Active";
  }
  if (hay.includes("2026") || hay.includes("2027") || hay.includes("nearing possession")) {
    return "Nearing Possession • Phased Handover 2026–27";
  }
  if (hay.includes("freehold") || hay.includes("registry") || hay.includes("allotment")) {
    return "Freehold • Authority & Registry Ready";
  }
  return "Under Construction • UP-RERA Active";
}

function deriveProjectTheme(p: SeedPropertyInput): string {
  if (p.projectTheme) return p.projectTheme;
  const hay = `${p.catalystTag} ${p.microMarket} ${p.projectUniqueness}`.toLowerCase();
  if (hay.includes("resort")) return "Resort-Style Waterfront Sanctuary";
  if (hay.includes("golf")) return "Championship Golf & Low-Density Villas";
  if (hay.includes("smart")) return "App-Controlled Smart Residences";
  if (hay.includes("spanish")) return "Spanish Architecture & Park Courtyards";
  if (hay.includes("cricket") || hay.includes("sports")) return "Sports City Athletic & Cricket Enclave";
  if (hay.includes("forest") || hay.includes("green")) return "Biophilic Forest & 80% Open Greens";
  if (hay.includes("senior") || hay.includes("wellness")) return "Holistic Wellness & Senior Care Residences";
  if (hay.includes("jewar") || hay.includes("aero")) return "Aviation-Corridor Plotted Township";
  if (hay.includes("commercial") || hay.includes("sez")) return "SEZ Express-Frontage Commercial & Mixed Use";
  if (hay.includes("agro") || hay.includes("corbett")) return "Managed Himalayan Agro & Eco-Estate";
  return p.catalystTag;
}

const ALL_SEED_PROPERTIES: SeedPropertyInput[] = [
  ...SEED_PROPERTIES,
  ...TOP_BUILDER_EXPANSION_PROJECTS,
];

const SEED_VERSION = "valera_top10_builders_v11";

function seedDatabase(db: DatabaseSync) {
  const metaRow = db
    .prepare("SELECT value FROM app_meta WHERE key = ?")
    .get("seed_version") as { value: string } | undefined;

  if (metaRow?.value !== SEED_VERSION) {
    db.exec(`
      DELETE FROM watchlist;
      DELETE FROM investments;
      DELETE FROM properties;
    `);

    const insertProp = db.prepare(`
      INSERT INTO properties (
        slug, title, asset_class, city, state, micro_market,
        latitude, longitude, area_display, unit_label, entry_rate_inr,
        market_benchmark_inr, catalyst_tag, source_benchmark, nearby_projects_json,
        developer_name, developer_slug, project_status, project_theme,
        rera_or_approval_id, unit_configurations, all_in_charges_note,
        project_uniqueness, investor_verdict, floor_plans_json,
        current_rental_info, appreciation_thesis, connectivity_json, upcoming_projects_json,
        total_valuation_inr, min_investment_inr,
        target_irr, rental_yield_pct, appreciation_pct, holding_period_years,
        occupancy_pct, funded_pct, risk_tier, title_status, summary,
        highlights_json, image_url, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of ALL_SEED_PROPERTIES) {
      const devSlug = p.developerSlug || resolveDeveloperSlug(p.developerName);
      const projStatus = deriveProjectStatus(p);
      const projTheme = deriveProjectTheme(p);
      const resolvedImg = PROJECT_IMAGE_MAP[p.slug] || p.imageUrl;

      insertProp.run(
        p.slug,
        p.title,
        p.assetClass,
        p.city,
        p.state,
        p.microMarket,
        p.latitude,
        p.longitude,
        p.areaDisplay,
        p.unitLabel,
        p.entryRateInr,
        p.marketBenchmarkInr,
        p.catalystTag,
        p.sourceBenchmark,
        JSON.stringify(p.nearbyProjects),
        p.developerName,
        devSlug,
        projStatus,
        projTheme,
        p.reraOrApprovalId,
        p.unitConfigurations,
        p.allInChargesNote,
        p.projectUniqueness,
        p.investorVerdict,
        JSON.stringify(p.floorPlans),
        p.currentRentalInfo,
        p.appreciationThesis,
        JSON.stringify(p.connectivity),
        JSON.stringify(p.upcomingProjects),
        p.totalValuationInr,
        p.minInvestmentInr,
        p.targetIrr,
        p.rentalYieldPct,
        p.appreciationPct,
        p.holdingPeriodYears,
        p.occupancyPct,
        p.fundedPct,
        p.riskTier,
        p.titleStatus,
        p.summary,
        JSON.stringify(p.highlights),
        resolvedImg,
        p.isFeatured ? 1 : 0
      );
    }

    db.prepare(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)"
    ).run("seed_version", SEED_VERSION);
  }

  let demoUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("investor@valera.in") as { id: number } | undefined;

  if (!demoUser) {
    const res = db
      .prepare(
        "INSERT INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(
        "Aarav Mehta (Demo Investor)",
        "investor@valera.in",
        "+91 98110 44144",
        "Noida",
        hashPassword("Valera@2026"),
        "investor"
      );
    demoUser = { id: Number(res.lastInsertRowid) };
  }

  // Primary HOLR investor credential (mirrors sample portfolio cleanly)
  let holrInvestor = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("investor@theholr.in") as { id: number } | undefined;
  if (!holrInvestor) {
    const resHolr = db.prepare(
      "INSERT OR IGNORE INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      "Aarav Mehta (Investor Demo)",
      "investor@theholr.in",
      "+91 98110 44144",
      "Noida",
      hashPassword("HolrInvestor@2026"),
      "investor"
    );
    holrInvestor = { id: Number(resHolr.lastInsertRowid) };
  }

  for (const targetInvestor of [demoUser, holrInvestor]) {
    if (!targetInvestor?.id) continue;
    const invCount = db
      .prepare("SELECT COUNT(*) as cnt FROM investments WHERE user_id = ?")
      .get(targetInvestor.id) as { cnt: number } | undefined;

    if (!invCount || invCount.cnt === 0) {
      const p1 = db
        .prepare("SELECT * FROM properties WHERE slug = ?")
        .get("sector-144-noida-expressway-commercial") as
        | Record<string, unknown>
        | undefined;
      const p2 = db
        .prepare("SELECT * FROM properties WHERE slug = ?")
        .get("maxpine-skyline-aero-homes-jattari-jewar") as
        | Record<string, unknown>
        | undefined;
      const p3 = db
        .prepare("SELECT * FROM properties WHERE slug = ?")
        .get("godrej-nest-sector-150-noida") as
        | Record<string, unknown>
        | undefined;

      if (p1 && p2) {
        const p1Amount = Math.max(4_500_000, Number(p1.min_investment_inr));
        const p2Amount = Math.max(4_500_000, Number(p2.min_investment_inr));
        const proj1 = calculateRoiProjection({
          principal: p1Amount,
          years: 5,
          rentalYieldPct: Number(p1.rental_yield_pct),
          appreciationPct: Number(p1.appreciation_pct),
          reinvestYield: true,
        });
        const proj2 = calculateRoiProjection({
          principal: p2Amount,
          years: 4,
          rentalYieldPct: Number(p2.rental_yield_pct),
          appreciationPct: Number(p2.appreciation_pct),
          reinvestYield: true,
        });

        db.prepare(
          `INSERT INTO investments (user_id, property_id, amount_inr, holding_years, reinvest_yield, projected_value_inr, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(targetInvestor.id, Number(p1.id), p1Amount, 5, 1, proj1.finalTotalWealth, "Active");

        db.prepare(
          `INSERT INTO investments (user_id, property_id, amount_inr, holding_years, reinvest_yield, projected_value_inr, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(targetInvestor.id, Number(p2.id), p2Amount, 4, 1, proj2.finalTotalWealth, "Active");
      }

      if (p3) {
        db.prepare(
          "INSERT OR IGNORE INTO watchlist (user_id, property_id) VALUES (?, ?)"
        ).run(targetInvestor.id, Number(p3.id));
      }
    }
  }

  // Seed institutional Admin accounts for /admin Leads CRM (HOLR + legacy backward compatibility)
  const adminUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("admin@valera.in") as { id: number } | undefined;

  if (!adminUser) {
    db.prepare(
      "INSERT OR IGNORE INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      "Luxmi Raadha Desk Director",
      "admin@valera.in",
      "+91 120 441 4400",
      "Sector 144 Noida",
      hashPassword("ValeraAdmin@2026"),
      "admin"
    );
  }

  const holrAdmin = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("admin@theholr.in") as { id: number } | undefined;
  if (!holrAdmin) {
    db.prepare(
      "INSERT OR IGNORE INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      "Luxmi Raadha Desk Director",
      "admin@theholr.in",
      "+91 120 441 4400",
      "Sector 144 Noida",
      hashPassword("HolrAdmin@2026"),
      "admin"
    );
  }

  // Seed CRM Desk Advisor account for /crm portal
  const crmUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("crm@theholr.in") as { id: number } | undefined;

  if (!crmUser) {
    db.prepare(
      "INSERT OR IGNORE INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      "Rohan Deshmukh (CRM Desk)",
      "crm@theholr.in",
      "+91 120 441 4411",
      "Sector 144 Noida",
      hashPassword("CrmDesk@2026"),
      "crm"
    );
  }

  // Seed Verified Broker / Property Owner account for /partner portal
  const partnerUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("partner@theholr.in") as { id: number } | undefined;

  if (!partnerUser) {
    db.prepare(
      "INSERT OR IGNORE INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      "Vikram Singh (Verified Partner)",
      "partner@theholr.in",
      "+91 98100 77440",
      "Munger & Noida",
      hashPassword("Partner@2026"),
      "broker"
    );
  }

  // Seed sample CRM leads only when inquiries table is empty
  const inqCount = db
    .prepare("SELECT COUNT(*) as cnt FROM inquiries")
    .get() as { cnt: number } | undefined;

  if (!inqCount || inqCount.cnt === 0) {
    const sampleProp1 = db
      .prepare("SELECT id FROM properties WHERE slug = ?")
      .get("tata-eureka-park-sector-150-noida") as { id: number } | undefined;
    const sampleProp2 = db
      .prepare("SELECT id FROM properties WHERE slug = ?")
      .get("maxpine-skyline-aero-homes-jattari-jewar") as { id: number } | undefined;
    const sampleProp3 = db
      .prepare("SELECT id FROM properties WHERE slug = ?")
      .get("godrej-nest-sector-150-noida") as { id: number } | undefined;

    const insertInq = db.prepare(
      `INSERT INTO inquiries (
        user_id, property_id, name, email, phone, city,
        investment_budget, investment_goal, financing_mode,
        preferred_config, visit_slot, message, status, admin_notes, lead_score
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    insertInq.run(
      null,
      sampleProp1?.id ?? null,
      "Siddharth Kapoor",
      "siddharth.kapoor@techcorp.in",
      "+91 98182 55410",
      "Gurugram",
      "₹1Cr – ₹2.5Cr",
      "Rental Cashflow + Appreciation",
      "Bank Loan + 25% Down Payment",
      "3 BHK Classic (1,285 sq.ft • ₹1.48 Cr)",
      "Weekend Site Visit (Sat 11 AM)",
      "Comparing Tata Eureka Park vs Samridhi Luxuriya for immediate rental income.",
      "Scheduled",
      "High intent — wants SBI vs HDFC EMI sheet during visit.",
      92
    );

    insertInq.run(
      null,
      sampleProp2?.id ?? null,
      "Priya Nair",
      "priya.nair@wealthmail.in",
      "+91 99104 77230",
      "Noida",
      "₹45L – ₹1Cr",
      "Capital Appreciation (Jewar Belt)",
      "Self-Funded / Cash",
      "150 sq.yd Mid Plot (₹67.5 L)",
      "Sector 144 Desk Briefing",
      "Looking for 100–150 sq.yd freehold plot near Jewar Airport with PNB loan option.",
      "Contacted",
      "Sent Maxpine official BSP & Jattari map pin on WhatsApp.",
      88
    );

    insertInq.run(
      null,
      sampleProp3?.id ?? null,
      "Vikramaditya Singh",
      "vikram.singh@nrifamily.com",
      "+91 98711 33902",
      "New Delhi",
      "₹2.5Cr – ₹5Cr+",
      "Luxury End-Use & Wealth Preservation",
      "Bank Loan / Flexible",
      "3 BHK + Utility (2,062 sq.ft • ₹2.85 Cr)",
      "Site Visit Done",
      "Evaluating Godrej Nest vs ATS Pristine in Sector 150 Sports City.",
      "Negotiation",
      "Visited Sector 150 site; requesting floor-plan comparison & Jan 2027 handover pack.",
      96
    );
  }

  const upsertDest = db.prepare(
    `INSERT OR IGNORE INTO destinations (
      slug, name, state, collections_json, aliases_json, headline, story_lead,
      cultural_sources_json, approach_note, planning_note, latitude, longitude,
      hero_image, hero_caption, is_primary_origin, publish_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const syncDestMedia = db.prepare(
    `UPDATE destinations
     SET hero_image = ?, hero_caption = ?
     WHERE slug = ? AND (hero_image IS NULL OR hero_image LIKE '/images/projects/%' OR hero_image = '/images/sector150-skyline.jpg')`
  );

  for (const d of DEFAULT_DESTINATIONS) {
    upsertDest.run(
      d.slug,
      d.name,
      d.state,
      JSON.stringify(d.collections),
      JSON.stringify(d.aliases),
      d.headline,
      d.storyLead,
      JSON.stringify(d.culturalContextSources),
      d.approachAndAccessNote,
      d.planningAndRestrictionsNote,
      d.latitude,
      d.longitude,
      d.heroImage,
      d.heroCaption,
      d.isPrimaryOrigin ? 1 : 0,
      "published"
    );
    syncDestMedia.run(d.heroImage, d.heroCaption, d.slug);
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__valeraDb) {
    const db = new DatabaseSync(getDbPath());
    db.exec("PRAGMA busy_timeout = 8000;");
    initSchema(db);
    seedDatabase(db);
    globalForDb.__valeraDb = db;
  }
  return globalForDb.__valeraDb;
}

export function mapPropertyRow(row: Record<string, unknown>): Property {
  let highlights: string[] = [];
  let nearbyProjects: string[] = [];
  let connectivity: ConnectivityPoint[] = [];
  let upcomingProjects: UpcomingCatalyst[] = [];
  let floorPlans: FloorPlanVariant[] = [];
  let gallery: PropertyGalleryAngle[] = [];
  try {
    highlights = JSON.parse(String(row.highlights_json || "[]"));
  } catch {
    highlights = [];
  }
  try {
    nearbyProjects = JSON.parse(String(row.nearby_projects_json || "[]"));
  } catch {
    nearbyProjects = [];
  }
  try {
    connectivity = JSON.parse(String(row.connectivity_json || "[]"));
  } catch {
    connectivity = [];
  }
  try {
    upcomingProjects = JSON.parse(String(row.upcoming_projects_json || "[]"));
  } catch {
    upcomingProjects = [];
  }
  try {
    floorPlans = JSON.parse(String(row.floor_plans_json || "[]"));
  } catch {
    floorPlans = [];
  }
  try {
    gallery = JSON.parse(String(row.gallery_json || "[]"));
  } catch {
    gallery = [];
  }

  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    assetClass: row.asset_class as AssetClass,
    city: String(row.city),
    state: String(row.state),
    microMarket: String(row.micro_market),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    areaDisplay: String(row.area_display),
    unitLabel: String(row.unit_label || "sq.ft"),
    entryRateInr: Number(row.entry_rate_inr || 10000),
    marketBenchmarkInr: Number(row.market_benchmark_inr || 11000),
    catalystTag: String(row.catalyst_tag || "Expressway Corridor"),
    sourceBenchmark: String(row.source_benchmark || "99acres & MagicBricks Market Data"),
    nearbyProjects,
    developerName: String(row.developer_name || "Luxmi Raadha Curated Offering"),
    developerSlug: String(row.developer_slug || resolveDeveloperSlug(String(row.developer_name || ""))),
    projectStatus: String(row.project_status || "Verified Active"),
    projectTheme: String(row.project_theme || "Institutional Corridor Living"),
    reraOrApprovalId: String(row.rera_or_approval_id || "Verified"),
    unitConfigurations: String(row.unit_configurations || ""),
    allInChargesNote: String(row.all_in_charges_note || ""),
    projectUniqueness: String(row.project_uniqueness || ""),
    investorVerdict: String(row.investor_verdict || ""),
    floorPlans,
    currentRentalInfo: String(row.current_rental_info || ""),
    appreciationThesis: String(row.appreciation_thesis || ""),
    connectivity,
    upcomingProjects,
    totalValuationInr: Number(row.total_valuation_inr),
    minInvestmentInr: Number(row.min_investment_inr),
    targetIrr: Number(row.target_irr),
    rentalYieldPct: Number(row.rental_yield_pct),
    appreciationPct: Number(row.appreciation_pct),
    holdingPeriodYears: Number(row.holding_period_years),
    occupancyPct: Number(row.occupancy_pct),
    fundedPct: Number(row.funded_pct),
    riskTier: row.risk_tier as RiskTier,
    titleStatus: String(row.title_status),
    summary: String(row.summary),
    highlights,
    imageUrl: String(row.image_url),
    isFeatured: Boolean(row.is_featured),
    publishStatus: (String(row.publish_status || "published") as PublishStatus),
    parcelSubtype: String(row.parcel_subtype || ""),
    checkedDate: String(row.checked_date || "2026-12-19"),
    uncertaintyNote: String(row.uncertainty_note || ""),
    gallery,
    siteMapUrl: String(row.site_map_url || ""),
    submittedByUserId: row.submitted_by_user_id ? Number(row.submitted_by_user_id) : null,
    ownerOrBrokerOrg: String(row.owner_or_broker_org || ""),
    createdAt: String(row.created_at),
  };
}

export function mapDestinationRow(row: Record<string, unknown>): DestinationRecord {
  const safeParse = <T,>(val: unknown, fallback: T): T => {
    try {
      return JSON.parse(String(val || "")) as T;
    } catch {
      return fallback;
    }
  };
  return {
    slug: String(row.slug),
    name: String(row.name),
    state: String(row.state),
    collections: safeParse<CollectionSlug[]>(row.collections_json, []),
    aliases: safeParse<string[]>(row.aliases_json, []),
    headline: String(row.headline || ""),
    storyLead: String(row.story_lead || ""),
    culturalContextSources: safeParse(row.cultural_sources_json, []),
    approachAndAccessNote: String(row.approach_note || ""),
    planningAndRestrictionsNote: String(row.planning_note || ""),
    latitude: Number(row.latitude || 25.3708),
    longitude: Number(row.longitude || 86.4734),
    heroImage: row.hero_image ? String(row.hero_image) : null,
    heroCaption: String(row.hero_caption || ""),
    isPrimaryOrigin: Boolean(row.is_primary_origin),
  };
}

export function listPublishedDestinations(db: DatabaseSync = getDb()): DestinationRecord[] {
  const rows = db
    .prepare(
      `SELECT * FROM destinations WHERE publish_status = 'published' ORDER BY is_primary_origin DESC, name ASC`
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapDestinationRow);
}

export function listPublishedProperties(db: DatabaseSync = getDb()): Property[] {
  const rows = db
    .prepare(
      `SELECT * FROM properties WHERE publish_status = 'published' ORDER BY target_irr DESC, is_featured DESC`
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapPropertyRow);
}
