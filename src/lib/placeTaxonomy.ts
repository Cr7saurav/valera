/**
 * Editorial collection & destination taxonomy for The House of Luxmi & Raadha.
 * Rules:
 * - A theme/collection describes buyer interest only; it never establishes permitted land use.
 * - Gaya Ji and Bodh Gaya remain strictly separate localities.
 * - External cultural links establish cultural context only, never property facts or image rights.
 */

export type CollectionSlug =
  | "spiritual-wealth"
  | "land-and-nature"
  | "connected-land"
  | "commercial";

export interface EditorialCollection {
  slug: CollectionSlug;
  title: string;
  subtitle: string;
  editorialNote: string;
}

export interface DestinationRecord {
  slug: string;
  name: string;
  state: string;
  collections: CollectionSlug[];
  aliases: string[];
  headline: string;
  storyLead: string;
  culturalContextSources: { label: string; url: string; scopeNote: string }[];
  approachAndAccessNote: string;
  planningAndRestrictionsNote: string;
  latitude: number;
  longitude: number;
  hasPublishableParcels?: boolean;
  heroImage: string | null;
  heroCaption: string;
  isPrimaryOrigin?: boolean;
}

export const EDITORIAL_COLLECTIONS: EditorialCollection[] = [
  {
    slug: "spiritual-wealth",
    title: "Spiritual Wealth",
    subtitle: "Quiet cultural and river-corridor geographies",
    editorialNote:
      "Editorial collection title describing geographic and cultural affinity. It implies no religious endorsement, merit, or guaranteed appreciation.",
  },
  {
    slug: "land-and-nature",
    title: "Land & Nature",
    subtitle: "Foothill, coastal, and agrarian sanctuaries",
    editorialNote:
      "Covers exact villages and sectors with explicit forest, coastal, and planning checks.",
  },
  {
    slug: "connected-land",
    title: "Connected Land",
    subtitle: "Expressway, metro, and airport infrastructure corridors",
    editorialNote:
      "Separates operational highways and rail links from under-construction or proposed corridors.",
  },
  {
    slug: "commercial",
    title: "Commercial",
    subtitle: "Noida Sector 150 Commercial & corridor commercial holdings",
    editorialNote:
      "Dedicated commercial collection distinguishing plots, shops, and offices independently from land.",
  },
];

export const DEFAULT_DESTINATIONS: DestinationRecord[] = [
  {
    slug: "munger",
    name: "Munger",
    state: "Bihar",
    collections: ["spiritual-wealth"],
    aliases: ["munger", "munger bihar", "yoga nagari", "monghyr"],
    headline: "Our roots are in Munger, Bihar.",
    storyLead:
      "We come from Munger, Bihar, a city known for its tradition of yoga. For us, choosing land begins with a simple question. What do you want to do with this place? That is why we show you the approach road, what the records say and what it could cost to hold, before you plan a visit.",
    culturalContextSources: [
      {
        label: "District Administration Munger — Economy & Heritage",
        url: "https://munger.nic.in/economy/",
        scopeNote: "Cultural and district economic context only; does not verify any parcel or image rights.",
      },
    ],
    approachAndAccessNote:
      "Connected via Munger Ganga Rail-cum-Road Bridge, Jamalpur Junction, and NH-333B. Specific parcel approach widths are audited prior to publishing any plot.",
    planningAndRestrictionsNote:
      "Ganga flood-plain zoning, Bihar Mutation/Jamabandi verification, and municipal ward boundaries must be checked per khasra before any offer goes live.",
    latitude: 25.3708,
    longitude: 86.4734,
    heroImage: null,
    heroCaption: "Munger, Bihar · Founding origin (verified site photography in production shoot list)",
    isPrimaryOrigin: true,
  },
  {
    slug: "gaya-ji",
    name: "Gaya Ji",
    state: "Bihar",
    collections: ["spiritual-wealth"],
    aliases: ["gaya", "gaya ji", "gayaji"],
    headline: "Gaya Ji — Distinct Heritage & Urban Plots",
    storyLead:
      "Evaluated strictly under Gaya municipal and Gaya district revenue records, completely separate from Bodh Gaya boundaries.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Served by Gaya Junction, Gaya Airport corridor, and NH-22 / Dobhi road axis.",
    planningAndRestrictionsNote:
      "Separate revenue circle from Bodh Gaya. Never re-label a Gaya Ji parcel as Bodh Gaya.",
    latitude: 24.7914,
    longitude: 85.0002,
    heroImage: "/images/destinations/gaya-ji-vishnupad.jpg",
    heroCaption: "Vishnupad Temple & Phalgu Belt, Gaya Ji, Bihar (Wikimedia Commons real location photo; parcel boundary photos pending)",
  },
  {
    slug: "bodh-gaya",
    name: "Bodh Gaya",
    state: "Bihar",
    collections: ["spiritual-wealth"],
    aliases: ["bodh gaya", "bodhgaya"],
    headline: "Bodh Gaya — International Buddhist Heritage Belt",
    storyLead:
      "Anchored near the UNESCO World Heritage Mahabodhi Temple Complex, subject to strict heritage buffer and urban zoning rules.",
    culturalContextSources: [
      {
        label: "UNESCO World Heritage List #1056 — Mahabodhi Temple Complex",
        url: "https://whc.unesco.org/en/list/1056",
        scopeNote: "Cultural heritage context only; confers no property development rights or photo license.",
      },
    ],
    approachAndAccessNote:
      "Accessed via Gaya International Airport and NH-22 Bodh Gaya Bypass; buffer zones around heritage monuments are strictly regulated.",
    planningAndRestrictionsNote:
      "ASI / heritage buffer height and commercial-use constraints verified parcel by parcel. Distinct from Gaya Ji.",
    latitude: 24.6961,
    longitude: 84.987,
    heroImage: "/images/destinations/bodh-gaya-mahabodhi.jpg",
    heroCaption: "Mahabodhi Temple Complex, Bodh Gaya, Bihar (Wikimedia Commons real location photo; parcel boundary photos pending)",
  },
  {
    slug: "vrindavan",
    name: "Vrindavan",
    state: "Uttar Pradesh",
    collections: ["spiritual-wealth"],
    aliases: ["vrindavan", "mathura vrindavan", "braj"],
    headline: "Vrindavan — Mathura–Vrindavan Heritage Corridor",
    storyLead:
      "Accessed via Yamuna Expressway (Chhatikara / Vrindavan exit) and NH-19, audited against MVDA (Mathura–Vrindavan Development Authority) layout norms.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Verify MVDA layout approval, Chhatikara–Parikrama approach road width, and Yamuna flood-zone demarcation.",
    planningAndRestrictionsNote:
      "Distinct agricultural vs residential land-use conversion (Section 80 UP Revenue Code) checked before listing.",
    latitude: 27.565,
    longitude: 77.6593,
    heroImage: "/images/destinations/vrindavan-heritage.jpg",
    heroCaption: "Vrindavan Heritage Corridor, Uttar Pradesh (Wikimedia Commons real location photo; parcel photos pending)",
  },
  {
    slug: "haridwar",
    name: "Haridwar",
    state: "Uttarakhand",
    collections: ["spiritual-wealth"],
    aliases: ["haridwar"],
    headline: "Haridwar — Upper Ganga Foothill Corridor",
    storyLead:
      "Connected via NH-334 Delhi–Haridwar Highway; evaluated independently for HRDA layout norms and non-resident Uttarakhand land rules.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Direct NH-334 and Roorkee–Haridwar corridor connectivity; verify Ganga canal setback and highway widening alignment.",
    planningAndRestrictionsNote:
      "Uttarakhand Section 154 land-ceiling/domicile compliance required for agricultural vs approved plotted/residential purchases.",
    latitude: 29.9457,
    longitude: 78.1642,
    heroImage: "/images/destinations/haridwar-har-ki-pauri.jpg",
    heroCaption: "Har Ki Pauri Evening Ganga View, Haridwar, Uttarakhand (Wikimedia Commons real location photo; parcel photos pending)",
  },
  {
    slug: "rishikesh",
    name: "Rishikesh",
    state: "Uttarakhand",
    collections: ["spiritual-wealth", "land-and-nature"],
    aliases: ["rishikesh", "tapovan", "laxman jhula"],
    headline: "Rishikesh — Himalayan Gateway & Tapovan Axis",
    storyLead:
      "Independent foothills chapter with verified Tapovan access, Jolly Grant Airport proximity (~22 km), and river-setback screening.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Badrinath Highway (NH-7) & Tapovan ridge roads; seasonal monsoon drainage and slope stability verified.",
    planningAndRestrictionsNote:
      "UK-RERA, Ganga NGT setback norms, and Uttarakhand residential eligibility checked per asset.",
    latitude: 30.1258,
    longitude: 78.3186,
    heroImage: "/images/destinations/rishikesh-ganga-valley.jpg",
    heroCaption: "Rishikesh Ganga Valley & Tapovan Bridge Corridor (Wikimedia Commons real location photo)",
  },
  {
    slug: "garhmukteshwar",
    name: "Garhmukteshwar",
    state: "Uttar Pradesh",
    collections: ["spiritual-wealth", "connected-land"],
    aliases: ["garhmukteshwar", "garh mukteshwar", "brijghat", "kudeni"],
    headline: "Garhmukteshwar — NH-9 & Ganga Expressway Belt",
    storyLead:
      "Independent chapter along the operational NH-9 corridor and upcoming Ganga Expressway interchange, anchored by Village Kudeni.",
    culturalContextSources: [],
    approachAndAccessNote:
      "800m off NH-9 (Delhi–Hapur–Moradabad 6-lane highway); Brijghat Ganga riverfront ~4 km away (not river-fronting on parcel unless surveyed).",
    planningAndRestrictionsNote:
      "Revenue mutation, 100+ sq.yd plotted dimensions, and local authority layout compliance verified per plot.",
    latitude: 28.762,
    longitude: 78.1799,
    heroImage: "/images/destinations/garhmukteshwar-ganga.jpg",
    heroCaption: "Ganga Corridor at Garhmukteshwar, UP (Wikimedia Commons real location photo)",
  },
  {
    slug: "jim-corbett",
    name: "Jim Corbett",
    state: "Uttarakhand",
    collections: ["land-and-nature"],
    aliases: ["jim corbett", "corbett", "ramnagar"],
    headline: "Jim Corbett Region (Ramnagar) — Agrarian & Foothill Estates",
    storyLead:
      "Evaluated strictly by exact village/tehsil outside forest buffer zones; regional photographs never imply park entry or resort rights.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Accessed via NH-309 Ramnagar corridor; forest boundary distance and perennial road access verified.",
    planningAndRestrictionsNote:
      "Agricultural classification does not permit farmhouse or commercial resort construction without explicit state CLU approval.",
    latitude: 29.4018,
    longitude: 79.1265,
    heroImage: "/images/projects/jim-corbett-managed-agro-eco-estates.jpg",
    heroCaption: "Ramnagar / Corbett Foothill Region, Uttarakhand · Regional landscape context",
  },
  {
    slug: "goa",
    name: "Goa",
    state: "Goa",
    collections: ["land-and-nature"],
    aliases: ["goa", "north goa", "south goa"],
    headline: "Goa — Coastal & Hinterland Planning Zones",
    storyLead:
      "Assessed strictly under CRZ (Coastal Regulation Zone), Goa Regional Plan 2021, and Mundkar/Tenancy clear-title checks.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Mopa (Manohar International Airport) & Dabolim access verified by exact taluka and village.",
    planningAndRestrictionsNote:
      "No implied beachfront or villa construction rights without CRZ-III/II clearance and conversion sanad.",
    latitude: 15.4909,
    longitude: 73.8278,
    heroImage: "/images/destinations/goa-coastal-chapora.jpg",
    heroCaption: "Chapora Coastal Ridge, North Goa (Wikimedia Commons real location photo; parcel photos pending)",
  },
  {
    slug: "panchkula",
    name: "Panchkula",
    state: "Haryana",
    collections: ["land-and-nature", "connected-land"],
    aliases: ["panchkula", "morni", "pinjore"],
    headline: "Panchkula — Shivalik Foothills & Chandigarh Tri-City Belt",
    storyLead:
      "Checked strictly against HSVP / HARERA Panchkula sector plans and Aravalli/Shivalik eco-sensitive zone boundaries.",
    culturalContextSources: [],
    approachAndAccessNote:
      "NH-5 Himalayan Expressway & Chandigarh Ring Road connectivity checked by sector/village.",
    planningAndRestrictionsNote:
      "Forest/PLPA Section 4 & 5 restrictions must be cleared on every foothill parcel before publishing.",
    latitude: 30.6942,
    longitude: 76.8606,
    heroImage: "/images/destinations/panchkula-morni-hills.jpg",
    heroCaption: "Morni Hills & Shivalik Foothills, Panchkula, Haryana (Wikimedia Commons real location photo; parcel photos pending)",
  },
  {
    slug: "dehradun",
    name: "Dehradun",
    state: "Uttarakhand",
    collections: ["land-and-nature", "commercial"],
    aliases: ["dehradun", "rajpur road", "jakhan", "mussoorie road"],
    headline: "Dehradun — Shivalik Foothills, Rajpur Road & Family Legacy",
    storyLead:
      "Evaluated along the Rajpur Road, Jakhan, and Mussoorie foothill contour belt — pairing residential villa plots and triple-net high-street hospitality assets with strict Uttarakhand land-ceiling checks.",
    culturalContextSources: [
      {
        label: "Uttarakhand Tourism & Dehradun District Planning Portal",
        url: "https://dehradun.nic.in/",
        scopeNote: "Civic & district geography context only; title & MDDA clearances checked per khasra.",
      },
    ],
    approachAndAccessNote:
      "Connected via Jolly Grant Airport (~45 min), Delhi–Dehradun Elevated Corridor corridor upgrades, and Rajpur Road.",
    planningAndRestrictionsNote:
      "MDDA map approval, slope-stability setback, and Uttarakhand Section 154 land-ceiling rules (for out-of-state buyers of agrarian land) checked before purchase.",
    latitude: 30.3752,
    longitude: 78.0811,
    heroImage: "/images/destinations/dehradun-valley.jpg",
    heroCaption: "Doon Valley & Shivalik Foothills Vista, Dehradun (Wikimedia Commons real location photo)",
  },
  {
    slug: "noida",
    name: "Noida",
    state: "Uttar Pradesh",
    collections: ["connected-land"],
    aliases: ["noida", "sector 150", "sector 144", "sector 145", "noida expressway"],
    headline: "Noida — Sector 150 Sports City & Expressway SEZ Belt",
    storyLead:
      "Operational Noida–Greater Noida Expressway and Aqua Line Metro corridors, with phase-by-phase UP-RERA verification.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Direct operational access via Noida–Greater Noida Expressway (Sector 144/145/150 exits) and Aqua Line stations.",
    planningAndRestrictionsNote:
      "Noida Authority lease terms, Sports City SC/sub-lease relief checks, and UP stamp duty (7%) verified per phase.",
    latitude: 28.435,
    longitude: 77.475,
    heroImage: "/images/destinations/noida-expressway-city.jpg",
    heroCaption: "Noida Expressway & SEZ Tech Corridor, UP (Wikimedia Commons real location photo)",
  },
  {
    slug: "jewar",
    name: "Jewar",
    state: "Uttar Pradesh",
    collections: ["connected-land"],
    aliases: ["jewar", "jattari", "yamuna", "yamuna expressway", "sector 22d"],
    headline: "Jewar & Yamuna Corridor — Airport Growth Axis",
    storyLead:
      "Separates operational Yamuna Expressway & NH-334D roads from under-construction Noida International Airport milestones.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Accessed via operational Yamuna Expressway and Aligarh–Palwal NH-334D highway.",
    planningAndRestrictionsNote:
      "Distinguish YEIDA notified sector plots from Section 143 freehold abadi/residential layouts in Jattari.",
    latitude: 28.14,
    longitude: 77.605,
    heroImage: "/images/destinations/jewar-yamuna-corridor.jpg",
    heroCaption: "Yamuna Expressway — Jewar Airport Corridor, UP (Wikimedia Commons real location photo)",
  },
  {
    slug: "noida-sector-150-commercial",
    name: "Noida Sector 150 Commercial",
    state: "Uttar Pradesh",
    collections: ["commercial"],
    aliases: [
      "sector 150 commercial",
      "noida sector 150 commercial",
      "commercial noida",
    ],
    headline: "Noida Sector 150 Commercial — Dedicated Commercial Desk",
    storyLead:
      "Permanent first-class commercial vertical separating retail shops, offices, and commercial plots from residential listings.",
    culturalContextSources: [],
    approachAndAccessNote:
      "Noida–Greater Noida Expressway frontage at Sector 144/145/150 junction and Aqua Line Metro connectivity.",
    planningAndRestrictionsNote:
      "Sector 150 commercial inventory depends on documented authority commercial allotment and lease proof; missing unit subtypes trigger direct verification.",
    latitude: 28.426,
    longitude: 77.482,
    heroImage: "/images/projects/sector-144-noida-expressway-commercial.jpg",
    heroCaption: "Noida Expressway Commercial Frontage (Sector 144 adjacent context)",
  },
];

export interface DestinationResearchProfile {
  historyAndSpiritualMeaning: string;
  governmentPlanningUpdates: { title: string; status: string; detail: string }[];
  priceTrendSummary: string;
  localUnitsAndRegistryNote: string;
  lifeAndBuyerProfile?: string;
  disadvantagesAndExitRisks?: string;
  conceptualVisualUrl?: string;
  conceptualVisualCaption?: string;
}

export const DESTINATION_RESEARCH: Record<string, DestinationResearchProfile> = {
  munger: {
    historyAndSpiritualMeaning:
      "Before cities and highways, yoga begins with stillness—just as responsible land ownership begins with clarity. Known historically as Modagiri (Monghyr) along the sweeping curve of the Ganga, Munger blends ancient spiritual roots from Karna Chaura and Kashtharini Ghat with modern global yogic discipline. Founded in 1963 by Sri Swami Satyananda Saraswati, the Bihar School of Yoga (Ganga Darshan hilltop ashram) and Bihar Yoga Bharati (est. 1994, the world's first state-recognized Yoga University) anchored Munger worldwide as the City of Yoga—teaching balance, breath (Prana), mindfulness (Dhyana), and disciplined stewardship (Parampara).",
    governmentPlanningUpdates: [
      {
        title: "Sri Krishna Setu (3.69 km Munger Ganga Bridge)",
        status: "Operational (Rail 2016 · Road Feb 2022)",
        detail: "Double-deck rail-cum-road bridge linking Munger directly with Khagaria & Begusarai, transforming North–South Bihar transit.",
      },
      {
        title: "Mokama–Munger 4-Lane High-Speed Corridor (HAM)",
        status: "Union Cabinet Approved",
        detail: "Greenfield access-controlled stretch of the Buxar–Bhagalpur High-Speed Corridor paired with the Munger–Bariyarpur–Sultanganj Ganga Path.",
      },
      {
        title: "Sangrampur Industrial Park & Jamalpur Mother Dairy",
        status: "Land Cleared / Under Rollout (2025–2026)",
        detail: "466+ acres cleared across Asarganj & Dhuria Arazi plus a ₹250 Cr dairy processing plant in Jamalpur Industrial Area.",
      },
      {
        title: "Bihar School of Yoga Ring Road & Kashtharani Ghat / Rishikund Renewal",
        status: "State & Urban Renewal (BUIDCo)",
        detail: "Targeted 4-lane ring road access toward Ganga Darshan plus heritage beautification at Kashtharani Ghat and Rishikund hot springs.",
      },
    ],
    priceTrendSummary:
      "Bihar revised Minimum Value Register (MVR) circle rates (~2x urban / ~1.6x rural over 2016 baselines) with an automatic 5% annual escalation rule. Ground residential plots across Munger Town, Kasim Bazar, Jamalpur, and Bariarpur trade broadly in the ₹2,600–₹5,500+/sq.ft range depending on road width, touching higher along prime arterial fronts.",
    localUnitsAndRegistryNote:
      "1 Decimal = 435.6 sq.ft (100 Decimals = 1 Acre). Regional Kattha measurements vary locally (~1,360–1,362 sq.ft)—always cross-verify exact circle MVR on Bihar Bhumijankari before booking.",
    lifeAndBuyerProfile:
      "Mornings by open water, mindful silence over rush, and multi-generational family roots inspired by Munger's yoga tradition. Suited for seekers, Bihar-origin families, retirement retreat planners, and patient stewards who value harmony and clear title ahead of speculation.",
    disadvantagesAndExitRisks:
      "Slower institutional resale liquidity than Delhi-NCR; requires careful Bihar Jamabandi/mutation verification and strict flood-plain setback inspection before transaction.",
    conceptualVisualUrl: "/images/munger-yoga-owner.jpg",
    conceptualVisualCaption: "Munger Yoga Sanctuary Vision — stillness at sunrise over calm waters (curated visual; on-site parcel boundary photographs pending).",
  },
  noida: {
    historyAndSpiritualMeaning:
      "Sector 150 and Sector 144/145 sit along the Noida–Greater Noida Expressway green belt near the Yamuna–Hindon confluence, designed around low-density Sports City green zoning (~70–80% open/sports reserve).",
    governmentPlanningUpdates: [
      {
        title: "Sector 150 Sports City Conditional OC & Registry Relief",
        status: "Active Administrative Framework (2025–2026)",
        detail: "Noida Authority conditional compliance lifted longstanding registry freezes while maintaining ~70% green/sports allocation.",
      },
      {
        title: "Sector 148–150 Pillarless Arch Flyover & Sector 142 Metro Link",
        status: "DPR Vetted (₹84.16 Cr Flyover)",
        detail: "IIT Roorkee-vetted expressway flyover DPR and proposed Sector 142–Botanical/Expressway metro extension.",
      },
    ],
    priceTrendSummary:
      "Sector 150 luxury residential projects appreciated strongly over 2021–2026 (~₹11,500–₹18,500+/sq.ft across smart & ultra-luxury towers) alongside conditional registry clarity.",
    localUnitsAndRegistryNote:
      "UP Stamp Duty generally 7% (rebates apply per state deed rules); verify UP-RERA phase registration and Noida Authority sub-lease status.",
    lifeAndBuyerProfile:
      "Tree-lined wide boulevards, ~80% low-density greens, sports academies, and Aqua Line metro convenience tailored for NCR CXOs, HNIs, and NRI end-users.",
    disadvantagesAndExitRisks:
      "High entry tickets (₹1.25 Cr–₹6 Cr+), builder consortium registry compliance must be checked phase-by-phase, and rental yields remain ~2.5%–3.5% on residential units.",
    conceptualVisualUrl: "/images/sector150-commercial-aerial.jpg",
    conceptualVisualCaption: "Conceptual 3D aerial view of Noida Sector 150 & Expressway green corridor.",
  },
  "noida-sector-150-commercial": {
    historyAndSpiritualMeaning:
      "Noida Sector 150 Commercial serves the growing affluent catchment of Sports City, Sector 144 IT/SEZ offices, and Expressway commuters seeking verified retail, office, and commercial plot holdings.",
    governmentPlanningUpdates: [
      {
        title: "Expressway Flyover (Sec 148–150) & Aqua Line Access",
        status: "DPR Submitted / Operational Metro",
        detail: "Direct Aqua Line stations at Sector 144, 145 & 148 plus ₹84.16 Cr arch flyover easing Expressway junction bottlenecks.",
      },
      {
        title: "Strict Commercial Allotment Audit",
        status: "Diligence Rule",
        detail: "Sector 150 proper commercial shops/offices require explicit Noida Authority commercial allotment and UP-RERA commercial filings; adjacent Sec 144/145 holdings are shown separately.",
      },
    ],
    priceTrendSummary:
      "Adjacent Sector 144 Grade-A commercial units start near ₹55 Lakh+ and Sector 145 SEZ plots near ₹1.14 Cr+, while pure Sector 150 retail/office units remain pending independent verification.",
    localUnitsAndRegistryNote:
      "Always inspect super vs carpet area efficiency, lock-in lease clauses, parking rights, and GST input rules.",
    conceptualVisualUrl: "/images/sector150-commercial-aerial.jpg",
    conceptualVisualCaption: "Conceptual 3D aerial render of Noida Sector 150 / Expressway Commercial belt (not a specific unit boundary photo).",
  },
  jewar: {
    historyAndSpiritualMeaning:
      "Historically fertile Doab farmland along the Yamuna basin, now anchored by Noida International Airport (Jewar / DXN) and planned YEIDA industrial townships.",
    governmentPlanningUpdates: [
      {
        title: "Noida International Airport (Jewar / DXN)",
        status: "Domestic Commercial Flights Operational (June 15, 2026)",
        detail: "~40 daily aircraft movements across ~16 domestic routes; Multi-Modal Cargo Hub (MMCH) active and early 2027 international target.",
      },
      {
        title: "YEIDA Film City (Sec 21), Medical Device & EV Parks",
        status: "Allotted & Under Development",
        detail: "Strong spillover into Sector 22D and nearby freehold abadi belts in Jattari along NH-334D.",
      },
    ],
    priceTrendSummary:
      "Jattari / Yamuna plotted corridors trade around ₹36,000–₹45,000/sq.yd in private gated layouts (~₹45 Lakh+ for 100 sq.yd), reflecting airport milestone pricing.",
    localUnitsAndRegistryNote:
      "Distinguish YEIDA allotted sector plots from UP Revenue Code Section 143 freehold plots cleanly before transacting.",
    conceptualVisualUrl: "/images/luxmi-raadha-land-aerial.jpg",
    conceptualVisualCaption: "Conceptual golden-hour aerial render of curated residential plots along North Indian corridor.",
  },
  garhmukteshwar: {
    historyAndSpiritualMeaning:
      "Ancient Ganga-bank pilgrimage corridor (Brijghat / Garhmukteshwar), cherished for peaceful weekend sanctuaries and highway access along NH-9.",
    governmentPlanningUpdates: [
      {
        title: "Ganga Expressway & NH-9 Corridor Upgrades",
        status: "Under Execution / Operational NH-9",
        detail: "NHAI highway upgrades and Ganga Expressway connector ramps reduce travel time from Delhi-NCR and Meerut.",
      },
    ],
    priceTrendSummary:
      "Freehold residential plots near Village Kudeni / NH-9 trade around ₹18,000–₹24,000/sq.yd (~₹18L–₹45L+ entry bands).",
    localUnitsAndRegistryNote:
      "Confirm Section 143 residential conversion, exact distance from Brijghat riverbed, and 800m NH-9 approach width.",
    conceptualVisualUrl: "/images/luxmi-raadha-land-aerial.jpg",
    conceptualVisualCaption: "Conceptual aerial view of plotted estates and orchard avenues along Ganga corridor.",
  },
  rishikesh: {
    historyAndSpiritualMeaning:
      "Global capital of traditional yoga along the upper Himalayan Ganga, sought for calm wellness residences and disciplined long-term holdings.",
    governmentPlanningUpdates: [
      {
        title: "₹735+ Cr 4-Lane Rishikesh Bypass & Bhaniyawala Widening",
        status: "Prioritized with Wildlife Underpasses",
        detail: "Alleviates Char Dham transit bottlenecks while integrating elephant-corridor underpasses.",
      },
      {
        title: "125 km Rishikesh–Karnaprayag Rail Link",
        status: "Heavy Tunneling Phase Active",
        detail: "Links Himalayan rail corridor through Garhwal foothills alongside Jolly Grant Airport expansion.",
      },
    ],
    priceTrendSummary:
      "Tapovan & Ganga-valley wellness residences command strong seasonal hospitality yields alongside scarce hill land supply.",
    localUnitsAndRegistryNote:
      "Verify UK-RERA registration, NGT river-setback compliance, and Uttarakhand non-resident purchase ceilings.",
    lifeAndBuyerProfile:
      "Serene Himalayan foothills, Ganga breezes, yoga halls, and boutique hospitality suited for wellness seekers, retirees, and second-home buyers.",
    disadvantagesAndExitRisks:
      "Monsoon landslide/drainage sensitivity, narrow internal mountain roads, and Uttarakhand non-resident land purchase ceiling (250 sq.m outside municipal limits).",
  },
  dehradun: {
    historyAndSpiritualMeaning:
      "Set in the Doon Valley between the Ganga and Yamuna watersheds framed by Shivalik ridges, Dehradun blends educational heritage (Doon School, FRI) with sought-after Rajpur Road foothill living.",
    governmentPlanningUpdates: [
      {
        title: "Delhi–Dehradun Expressway (NH-307 / Elevated Ganeshpur Link)",
        status: "Nearing Full Operational Commissioning",
        detail: "Reduces Delhi–Dehradun drive closer to 2.5–3 hours, driving foothill residential and high-street hospitality interest.",
      },
    ],
    priceTrendSummary:
      "Rajpur Road residential plots and high-street spaces reflect scarcity of developable flat contours near Mussoorie Road.",
    localUnitsAndRegistryNote:
      "Verify MDDA building map sanction, slope gradient norms, and Uttarakhand Section 154 land ceiling caps.",
    lifeAndBuyerProfile:
      "Crisp foothill mornings, walkable leafy cafés around Jakhan & Rajpur, top boarding schools, and retirement-friendly urban healthcare.",
    disadvantagesAndExitRisks:
      "Peak weekend highway congestion along Rajpur–Mussoorie axis and strict contour/hillside construction cost premiums.",
    conceptualVisualUrl: "/images/projects/dehradun-rajpur-foothills-plots.jpg",
    conceptualVisualCaption: "Dehradun / Rajpur Foothills · Conceptual aerial plot visualization",
  },
  "jim-corbett": {
    historyAndSpiritualMeaning:
      "Named after naturalist Jim Corbett near the Kosi River & Dhikuli forest reserve in Kumaon foothills, famed for orchard plantations and low-impact wilderness retreats.",
    governmentPlanningUpdates: [
      {
        title: "Kumaon Eco-Tourism & Ramnagar Transit Road Improvements",
        status: "State Highway / Rail Link Operational",
        detail: "Served by Ramnagar Railway Station, Pantnagar Airport corridor, and upgraded Haldwani–Ramnagar links.",
      },
    ],
    priceTrendSummary:
      "Managed agricultural/orchard land and Eco-resort zones depend heavily on exact forest/river setback distance and khatauni title quality.",
    localUnitsAndRegistryNote:
      "1 Bigha varies regionally in Uttarakhand; verify Eco-Sensitive Zone (ESZ) map boundaries and revenue agriculture limits before any construction assumptions.",
    lifeAndBuyerProfile:
      "Mango/litchi orchard mornings, birdlife, and clean foothill air tailored for agrarian stewards and nature-conscious resident families.",
    disadvantagesAndExitRisks:
      "NRI/OCI buyers cannot purchase agricultural land under FEMA; wildlife corridor ESZ restrictions strictly limit brick-and-mortar hotel/villa footprints.",
    conceptualVisualUrl: "/images/projects/jim-corbett-managed-agro-eco-estates.jpg",
    conceptualVisualCaption: "Ramnagar / Corbett Agro & Orchard Estate visualization",
  },
  vrindavan: {
    historyAndSpiritualMeaning:
      "Heartland of Braj bhakti and heritage along the Yamuna River, anchored by ancient temples and lifelong devotional retreat communities.",
    governmentPlanningUpdates: [
      {
        title: "Mathura–Vrindavan Heritage Corridor & NH-19 / Yamuna Exp Access",
        status: "State Heritage Plan / Operational Highways",
        detail: "Ongoing MVDA civic improvements and direct exit proximity off the 6-lane Yamuna Expressway.",
      },
    ],
    priceTrendSummary:
      "Evaluated parcel-by-parcel for MVDA approved colonies vs unapproved peripheral layouts; zero parcels published without MVDA/RERA verification.",
    localUnitsAndRegistryNote:
      "Confirm MVDA zoning, Yamuna floodplain flood lines, and UP Section 143 residential conversion strictly.",
    lifeAndBuyerProfile:
      "Devotional rhythm, temple bells, and retirement sanctuaries for spiritual seekers and senior families connected to Braj.",
    disadvantagesAndExitRisks:
      "High incidence of unauthorized farmland colonies lacking MVDA sanction; never rely on verbal assurances of residential permission.",
  },
  haridwar: {
    historyAndSpiritualMeaning:
      "Sacred Sapta Puri gateway where the Ganga descends onto the plains at Har Ki Pauri, paired with modern SIDCUL industrial corridors.",
    governmentPlanningUpdates: [
      {
        title: "Delhi–Dehradun Economic Corridor Spur & Haridwar Ring Road",
        status: "Active / Upgraded NH-334",
        detail: "Improves NCR–Haridwar highway access alongside SIDCUL employment zones.",
      },
    ],
    priceTrendSummary:
      "Must separate ashram-belt hospitality demand cleanly from outer agricultural/industrial belts; field verification underway.",
    localUnitsAndRegistryNote:
      "Verify HRDA approval, NGT Ganga bank buffer rules, and UK-RERA registration before commitment.",
    lifeAndBuyerProfile:
      "Pilgrimage heritage mixed with quiet foothill residential colonies suited for multi-generational elders and spiritual retreats.",
    disadvantagesAndExitRisks:
      "Festive seasonal traffic bottlenecks along the ghats and strict NGT riparian buffers.",
  },
  goa: {
    historyAndSpiritualMeaning:
      "Blend of Konkan coastal ecology and Indo-Portuguese village architecture across North and South Goa.",
    governmentPlanningUpdates: [
      {
        title: "Manohar International Airport (Mopa) & Konkan Highway",
        status: "Operational International Airport",
        detail: "Expanded North Goa connectivity alongside existing Dabolim infrastructure.",
      },
    ],
    priceTrendSummary:
      "Severe dispersion between Regional Plan 2021 Settlement Zones and non-developable Orchard/No-Development/CRZ zones.",
    localUnitsAndRegistryNote:
      "Require Goa Conversion Sanad, TCP/CRZ zoning extract, Form I & XIV, and Mundkar/Tenancy clearance before any offer.",
    lifeAndBuyerProfile:
      "Artisanal cafes, lush monsoon greens, and slower coastal living favored by second-home families and NRIs (subject to Settlement Zone legality).",
    disadvantagesAndExitRisks:
      "Complex hereditary/Mundkar title disputes, tight CRZ-III setbacks, and high cost of misclassifying Orchard land as buildable.",
  },
  panchkula: {
    historyAndSpiritualMeaning:
      "Planned Tri-City satellite at the foot of Morni Hills near Chandigarh, blending broad HSVP sectors with Shivalik trails.",
    governmentPlanningUpdates: [
      {
        title: "NH-5 Himalayan Expressway & Chandigarh Ring Road Links",
        status: "Operational / Upgrading",
        detail: "Connects Panchkula cleanly to Zirakpur, Shimla highway, and Mohali International Airport.",
      },
    ],
    priceTrendSummary:
      "Established HSVP sector pricing differs sharply from peripheral Morni/Pinjore revenue belts.",
    localUnitsAndRegistryNote:
      "Verify HARERA Panchkula, HSVP allotment records, and Punjab Land Preservation Act (PLPA Sec 4 & 5) non-forest certificates.",
    lifeAndBuyerProfile:
      "Organized Chandigarh-belt family living with clean sector parks and Shivalik trail access.",
    disadvantagesAndExitRisks:
      "Strict PLPA forest notifications around foothills restrict non-approved construction permanently.",
  },
  "gaya-ji": {
    historyAndSpiritualMeaning:
      "Ancient sacred Moksha pilgrimage city on the Phalgu River (Vishnupad Mandir), kept strictly distinct in zoning and revenue records from Bodh Gaya.",
    governmentPlanningUpdates: [
      {
        title: "Vishnupad Corridor & Gaya Junction Redevelopment",
        status: "Sanctioned Heritage Civic Upgrades",
        detail: "NH-22 and Gaya Airport access serve regional and international travellers independently of Bodh Gaya.",
      },
    ],
    priceTrendSummary:
      "Urban residential/commercial parcels around Vishnupad, Rampur, and AP Colony follow distinct Bihar MVR circle rates from Bodh Gaya.",
    localUnitsAndRegistryNote:
      "Inspect Gaya Municipal limits, Bihar Mutation extract, and Phalgu floodplain clearances carefully.",
    lifeAndBuyerProfile:
      "Heritage pilgrimage rhythm and South Bihar commercial-residential trade hub.",
    disadvantagesAndExitRisks:
      "Narrow old-city streets around core wards and frequent confusion in unverified ads between Gaya Ji vs Bodh Gaya parcels.",
  },
  "bodh-gaya": {
    historyAndSpiritualMeaning:
      "Global Buddhist sacred town anchored around the UNESCO World Heritage Mahabodhi Temple Complex (Insc. #1056).",
    governmentPlanningUpdates: [
      {
        title: "Bodh Gaya Cultural Corridor & Gaya Airport Intl Upgrades",
        status: "Regulated Heritage Planning",
        detail: "Focused on international monastery tourism while protecting monument buffer zones.",
      },
    ],
    priceTrendSummary:
      "Hospitality and plotted demand clustered strictly outside heritage height-restricted buffers.",
    localUnitsAndRegistryNote:
      "Verify ASI monument proximity setbacks, Bodh Gaya Nagar Parishad rules, and Bihar revenue mutation.",
    lifeAndBuyerProfile:
      "International monastery silence, winter retreat tourism, and boutique hospitality.",
    disadvantagesAndExitRisks:
      "Strict heritage buffer height/build caps and seasonal hospitality occupancy skew (Oct–Mar peak).",
  },
};

/** Normalizes spelling variants & locality queries to canonical destination slugs. */
export function resolveDestinationSlug(input: string): string | null {
  const norm = input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
  if (!norm) return null;

  // Pass 1: exact match on slug, name, or alias
  for (const d of DEFAULT_DESTINATIONS) {
    if (d.slug === norm || d.name.toLowerCase() === norm || d.aliases.includes(norm)) {
      return d.slug;
    }
  }

  // Pass 2: longest alias substring match so "bodh gaya" matches before "gaya"
  const candidates: { slug: string; len: number }[] = [];
  for (const d of DEFAULT_DESTINATIONS) {
    for (const a of d.aliases) {
      if (norm.includes(a)) {
        candidates.push({ slug: d.slug, len: a.length });
      }
    }
  }
  if (candidates.length > 0) {
    candidates.sort((a, b) => b.len - a.len);
    return candidates[0].slug;
  }
  return null;
}

/** Matches a Property record cleanly to a canonical destination slug without conflating Gaya Ji & Bodh Gaya. */
export function matchesDestination(
  property: { city: string; microMarket: string; title: string; assetClass: string },
  destSlug: string
): boolean {
  const cityLow = property.city.toLowerCase();
  const marketLow = property.microMarket.toLowerCase();
  const titleLow = property.title.toLowerCase();
  const blob = `${cityLow} ${marketLow} ${titleLow}`;

  switch (destSlug) {
    case "munger":
      return blob.includes("munger");
    case "gaya-ji":
      return blob.includes("gaya") && !blob.includes("bodh");
    case "bodh-gaya":
      return blob.includes("bodh gaya") || blob.includes("bodhgaya");
    case "vrindavan":
      return blob.includes("vrindavan");
    case "haridwar":
      return blob.includes("haridwar");
    case "rishikesh":
      return blob.includes("rishikesh");
    case "garhmukteshwar":
      return blob.includes("garhmukteshwar") || blob.includes("garh mukteshwar") || blob.includes("kudeni");
    case "jim-corbett":
      return blob.includes("corbett") || blob.includes("ramnagar");
    case "goa":
      return blob.includes("goa");
    case "panchkula":
      return blob.includes("panchkula");
    case "dehradun":
      return blob.includes("dehradun") || blob.includes("rajpur");
    case "noida":
      return cityLow.includes("noida") && property.assetClass !== "Commercial";
    case "jewar":
      return blob.includes("jewar") || blob.includes("jattari") || blob.includes("yamuna");
    case "noida-sector-150-commercial":
      return (
        property.assetClass === "Commercial" &&
        (cityLow.includes("noida") || marketLow.includes("144") || marketLow.includes("150"))
      );
    default:
      return blob.includes(destSlug.replace(/-/g, " "));
  }
}
