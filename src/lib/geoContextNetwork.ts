import type { Property } from "./types";

export type ContextLandmarkKind =
  | "society"
  | "metro"
  | "airport"
  | "railway"
  | "expressway"
  | "parks";

export interface GeoLandmarkSeed {
  id: string;
  name: string;
  kind: ContextLandmarkKind;
  regionHints: string[];
  lat: number;
  lng: number;
  detail: string;
}

export interface ComputedSurroundingNode {
  id: string;
  name: string;
  kind: ContextLandmarkKind;
  detail: string;
  distanceKm: number;
  distanceLabel: string;
  compass: string;
  bearingDeg: number;
  wgs84: [number, number]; // [lng, lat]
  /** Horizon projection coordinates [x, y, z] in local Three.js scene metres */
  horizonLocalM: [number, number, number];
}

export const VERIFIED_REGIONAL_LANDMARKS: GeoLandmarkSeed[] = [
  // ================= NOIDA / GREATER NOIDA / YAMUNA CORRIDOR =================
  {
    id: "metro-sec-148",
    name: "Sector 148 Metro (Aqua Line)",
    kind: "metro",
    regionHints: ["noida", "sector 150", "sector 144", "sector 145", "jewar", "jattari"],
    lat: 28.4426,
    lng: 77.4956,
    detail: "Operational Aqua Line Metro",
  },
  {
    id: "metro-sec-144",
    name: "Sector 144 Metro (Aqua Line)",
    kind: "metro",
    regionHints: ["noida", "sector 144", "sector 145", "sector 150", "sector 128"],
    lat: 28.4744,
    lng: 77.4547,
    detail: "Operational Aqua Line Metro",
  },
  {
    id: "metro-kp2",
    name: "Knowledge Park II Metro",
    kind: "metro",
    regionHints: ["noida", "sector 150", "jewar", "yamuna"],
    lat: 28.4567,
    lng: 77.4998,
    detail: "Aqua Line · Pari Chowk Axis",
  },
  {
    id: "exp-noida-grnoida",
    name: "Noida–Greater Noida Expressway",
    kind: "expressway",
    regionHints: ["noida", "sector 150", "sector 144", "sector 145", "sector 128", "sector 45"],
    lat: 28.436,
    lng: 77.48,
    detail: "6-Lane Operational Expressway",
  },
  {
    id: "exp-yamuna",
    name: "Yamuna Expressway Corridor",
    kind: "expressway",
    regionHints: ["noida", "sector 150", "jewar", "jattari", "yamuna"],
    lat: 28.348,
    lng: 77.526,
    detail: "6-Lane High-Speed Airport Axis",
  },
  {
    id: "air-jewar-dxn",
    name: "Noida International Airport (Jewar DXN)",
    kind: "airport",
    regionHints: ["noida", "sector 150", "sector 144", "sector 145", "jewar", "jattari", "yamuna"],
    lat: 28.1742,
    lng: 77.6114,
    detail: "Operational Domestic Airport (June 2026)",
  },
  {
    id: "park-sec-150-golf",
    name: "Sector 150 9-Hole Golf Course (SC-02 Plan)",
    kind: "parks",
    regionHints: ["sector 150", "noida"],
    lat: 28.425,
    lng: 77.4855,
    detail: "45.8-Acre Approved Sports City 9-Hole Golf & Putting Green (Plot SC-02 · WNW of Prateek Canary)",
  },
  {
    id: "park-shaheed-bhagat-singh",
    name: "Shaheed Bhagat Singh Park (42 Acres)",
    kind: "parks",
    regionHints: ["sector 150", "noida"],
    lat: 28.4356,
    lng: 77.4794,
    detail: "42-Acre Central Public Park · Sector 150 Sports City",
  },
  {
    id: "rail-anand-vihar",
    name: "Anand Vihar Terminal / Ghaziabad Jn",
    kind: "railway",
    regionHints: ["noida", "sector 150", "sector 144", "sector 145", "garhmukteshwar"],
    lat: 28.6469,
    lng: 77.316,
    detail: "Major NCR Rail & RRTS Hub",
  },
  {
    id: "rail-dankaur-dadri",
    name: "Dankaur / Dadri Rail Corridor",
    kind: "railway",
    regionHints: ["noida", "sector 150", "jewar", "jattari", "yamuna"],
    lat: 28.3532,
    lng: 77.5542,
    detail: "NCR Regional Rail & Freight Corridor",
  },

  // ================= GURUGRAM CORRIDOR =================
  {
    id: "metro-sec-55-56",
    name: "Sector 55–56 Rapid Metro",
    kind: "metro",
    regionHints: ["gurugram", "sector 62", "sector 49", "golf course"],
    lat: 28.4237,
    lng: 77.1052,
    detail: "Operational Rapid Metro",
  },
  {
    id: "metro-millennium",
    name: "Millennium City Centre Metro",
    kind: "metro",
    regionHints: ["gurugram", "sector 76", "sector 80", "sector 89", "sector 36a", "sector 49"],
    lat: 28.4593,
    lng: 77.0725,
    detail: "Delhi Metro Yellow Line",
  },
  {
    id: "metro-yashobhoomi",
    name: "Yashobhoomi Dwarka Sec 25 Metro",
    kind: "metro",
    regionHints: ["gurugram", "sector 113", "sector 109", "dwarka"],
    lat: 28.5529,
    lng: 77.0581,
    detail: "Airport Express Metro Line",
  },
  {
    id: "exp-dwarka",
    name: "Dwarka Expressway (NH-248BB)",
    kind: "expressway",
    regionHints: ["gurugram", "sector 113", "sector 109", "sector 36a", "dwarka"],
    lat: 28.504,
    lng: 77.016,
    detail: "Operational 8-Lane Elevated Expressway",
  },
  {
    id: "exp-nh48-spr",
    name: "NH-48 / Southern Peripheral Rd (SPR)",
    kind: "expressway",
    regionHints: ["gurugram", "sector 76", "sector 80", "sector 62", "sector 49", "sector 89"],
    lat: 28.395,
    lng: 76.968,
    detail: "Operational Delhi–Jaipur Highway",
  },
  {
    id: "air-igi-t3",
    name: "Indira Gandhi International Airport (IGI T3)",
    kind: "airport",
    regionHints: ["gurugram", "noida", "sector 113", "sector 109", "sector 62", "sector 76", "sector 49"],
    lat: 28.5562,
    lng: 77.1,
    detail: "International Hub via NH-48 / Dwarka Expwy",
  },
  {
    id: "rail-gurugram",
    name: "Gurugram Railway Station",
    kind: "railway",
    regionHints: ["gurugram", "sector 113", "sector 109", "sector 36a", "sector 76", "sector 89"],
    lat: 28.4904,
    lng: 77.0117,
    detail: "Northern Railway Mainline",
  },

  // ================= GARHMUKTESHWAR / UTTARAKHAND / BIHAR =================
  {
    id: "exp-nh9-ganga",
    name: "NH-9 / Ganga Expressway Interchange",
    kind: "expressway",
    regionHints: ["garhmukteshwar", "kudeni"],
    lat: 28.768,
    lng: 78.172,
    detail: "6-Lane Delhi–Hapur–Moradabad Highway",
  },
  {
    id: "rail-garhmukteshwar",
    name: "Garhmukteshwar Railway Station",
    kind: "railway",
    regionHints: ["garhmukteshwar", "kudeni"],
    lat: 28.7866,
    lng: 78.0861,
    detail: "Northern Railway Delhi–Moradabad Line",
  },
  {
    id: "exp-delhi-dehradun",
    name: "Delhi–Dehradun Elevated Corridor",
    kind: "expressway",
    regionHints: ["dehradun", "rishikesh"],
    lat: 30.268,
    lng: 77.992,
    detail: "Expressway Access Corridor",
  },
  {
    id: "air-jolly-grant",
    name: "Dehradun Jolly Grant Airport (DED)",
    kind: "airport",
    regionHints: ["dehradun", "rishikesh", "haridwar"],
    lat: 30.1897,
    lng: 78.1803,
    detail: "Himalayan Regional Airport",
  },
  {
    id: "rail-yognagari-rishikesh",
    name: "Yog Nagari Rishikesh Station",
    kind: "railway",
    regionHints: ["rishikesh", "dehradun"],
    lat: 30.0972,
    lng: 78.2856,
    detail: "Char Dham Broad-Gauge Rail Terminus",
  },
  {
    id: "rail-ramnagar",
    name: "Ramnagar Railway Station",
    kind: "railway",
    regionHints: ["corbett", "ramnagar"],
    lat: 29.3948,
    lng: 79.1225,
    detail: "Corbett Broad-Gauge Terminus",
  },
  {
    id: "air-pantnagar",
    name: "Pantnagar Airport (PGH)",
    kind: "airport",
    regionHints: ["corbett", "ramnagar"],
    lat: 29.0334,
    lng: 79.4737,
    detail: "Kumaon Regional Airport",
  },
  {
    id: "exp-sri-krishna-setu",
    name: "Sri Krishna Setu (Munger Ganga Bridge)",
    kind: "expressway",
    regionHints: ["munger", "jamalpur"],
    lat: 25.398,
    lng: 86.486,
    detail: "3.69 km Operational Ganga Rail-Road Bridge",
  },
  {
    id: "rail-jamalpur",
    name: "Jamalpur Junction Railway Station",
    kind: "railway",
    regionHints: ["munger", "jamalpur"],
    lat: 25.3125,
    lng: 86.491,
    detail: "Eastern Railway Kiul–Bhagalpur Mainline",
  },
  {
    id: "air-patna",
    name: "Patna Airport (PAT) / Deoghar Corridor",
    kind: "airport",
    regionHints: ["munger", "gaya", "bodh gaya"],
    lat: 25.5913,
    lng: 85.088,
    detail: "Regional Bihar Aviation Hub",
  },
];

// Neighbouring real residential/commercial peers per micro-market for realistic surrounding blocks
export const NEIGHBOURING_SOCIETY_ANCHORS: {
  name: string;
  cityHint: string;
  lat: number;
  lng: number;
  detail: string;
}[] = [
  { name: "Tata Eureka Park", cityHint: "sector 150", lat: 28.4235, lng: 77.4888, detail: "Smart Residential Towers (OC Ready)" },
  { name: "Godrej Nest", cityHint: "sector 150", lat: 28.4268, lng: 77.4842, detail: "Low-Density Sports City Residences" },
  { name: "ATS Pious Hideaways", cityHint: "sector 150", lat: 28.4198, lng: 77.4935, detail: "Spanish-Theme Residential Cluster" },
  { name: "ATS Pious Orchards", cityHint: "sector 150", lat: 28.4162, lng: 77.4958, detail: "River-Facing Luxury Residences" },
  { name: "Ace Parkway", cityHint: "sector 150", lat: 28.4292, lng: 77.4875, detail: "51-Amenity Park Front Society" },
  { name: "Prateek Canary", cityHint: "sector 150", lat: 28.4246, lng: 77.4945, detail: "Dual-Core Corner Residences" },
  { name: "Eldeco Live by the Greens", cityHint: "sector 150", lat: 28.4278, lng: 77.4962, detail: "Cricket Academy Society" },
  { name: "Samridhi Luxuriya Avenue", cityHint: "sector 150", lat: 28.4312, lng: 77.485, detail: "Mid-Rise Family Condominiums" },
  { name: "Sector 144 Expressway Commercial", cityHint: "noida", lat: 28.4585, lng: 77.4562, detail: "Expressway Grade-A Retail & Office" },
  { name: "Sector 145 SEZ Plots", cityHint: "noida", lat: 28.4512, lng: 77.4628, detail: "Mixed-Use Expressway Plots" },
  { name: "Maxpine Skyline Aero Homes", cityHint: "jattari", lat: 28.0558, lng: 77.674, detail: "Jattari Jewar Corridor Plots" },
  { name: "Anugrah Homes Jattari", cityHint: "jattari", lat: 28.0512, lng: 77.6695, detail: "Section 143 Gated Plotted Enclave" },
  { name: "DLF Privana West Sec 76", cityHint: "gurugram", lat: 28.3821, lng: 76.989, detail: "SPR Integrated Luxury Township" },
  { name: "DLF The Arbour Sec 63", cityHint: "gurugram", lat: 28.4042, lng: 77.0815, detail: "Golf Course Extension Ultra-Luxury" },
  { name: "Emaar Urban Oasis Sec 62", cityHint: "gurugram", lat: 28.411, lng: 77.079, detail: "GCE Urban Residences" },
  { name: "M3M Mansion Sec 113", cityHint: "gurugram", lat: 28.526, lng: 77.0225, detail: "Dwarka Expressway Mixed-Use" },
  { name: "Tata La Vida Sec 113", cityHint: "gurugram", lat: 28.529, lng: 77.0285, detail: "Dwarka Expressway Condominiums" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function compassDirection(lat1: number, lng1: number, lat2: number, lng2: number): { label: string; deg: number } {
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const f1 = (lat1 * Math.PI) / 180;
  const f2 = (lat2 * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(f2);
  const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dLng);
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return { label: dirs[Math.round(deg / 45) % 8], deg };
}

export function buildSurroundingContextForProperty(property: Property): ComputedSurroundingNode[] {
  const originLat = property.latitude;
  const originLng = property.longitude;
  const blob = `${property.title} ${property.city} ${property.state} ${property.microMarket}`.toLowerCase();

  const nodes: ComputedSurroundingNode[] = [];

  const toHorizonPoint = (bearingDeg: number, radiusM: number, yM: number): [number, number, number] => {
    const rad = (bearingDeg * Math.PI) / 180;
    return [
      Number((Math.sin(rad) * radiusM).toFixed(1)),
      yM,
      Number((-Math.cos(rad) * radiusM).toFixed(1)),
    ];
  };

  // 1. Add up to 4 closest Neighbouring Societies (excluding self)
  const peerCandidates = new Map<string, { name: string; lat: number; lng: number; detail: string }>();
  for (const peer of NEIGHBOURING_SOCIETY_ANCHORS) {
    if (property.title.toLowerCase().includes(peer.name.toLowerCase())) continue;
    const dist = haversineKm(originLat, originLng, peer.lat, peer.lng);
    if (dist <= 18) {
      peerCandidates.set(peer.name, peer);
    }
  }
  // Include explicit property.nearbyProjects near the site if not already covered (exclude parks/golf handled below)
  (property.nearbyProjects || []).forEach((name, idx) => {
    if (name.toLowerCase().includes("golf") || name.toLowerCase().includes("park")) return;
    if (!peerCandidates.has(name) && !property.title.toLowerCase().includes(name.toLowerCase())) {
      const ang = (idx * 75 + 35) * (Math.PI / 180);
      const offsetKm = 0.55 + idx * 0.25;
      const dLat = (Math.cos(ang) * offsetKm) / 111;
      const dLng = (Math.sin(ang) * offsetKm) / (111 * Math.cos((originLat * Math.PI) / 180));
      peerCandidates.set(name, {
        name,
        lat: Number((originLat + dLat).toFixed(5)),
        lng: Number((originLng + dLng).toFixed(5)),
        detail: "Adjacent / Neighbouring Development",
      });
    }
  });

  const sortedPeers = Array.from(peerCandidates.values())
    .map((p) => {
      const d = Math.max(0.2, haversineKm(originLat, originLng, p.lat, p.lng));
      const { label, deg } = compassDirection(originLat, originLng, p.lat, p.lng);
      return { ...p, dist: d, label, deg };
    })
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 5);

  sortedPeers.forEach((p, i) => {
    const r = 215 + i * 24;
    nodes.push({
      id: `soc-${i}-${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: p.name,
      kind: "society",
      detail: p.detail,
      distanceKm: Number(p.dist.toFixed(1)),
      distanceLabel: `${p.dist < 1 ? `${Math.round(p.dist * 1000)}m` : `${p.dist.toFixed(1)} km`} ${p.label}`,
      compass: p.label,
      bearingDeg: p.deg,
      wgs84: [p.lng, p.lat],
      horizonLocalM: toHorizonPoint(p.deg, r, 16),
    });
  });

  // 2. Add closest Metro, Expressway, Parks/Golf, Railway, and Airport from VERIFIED_REGIONAL_LANDMARKS
  const kinds: ContextLandmarkKind[] = ["metro", "expressway", "parks", "railway", "airport"];
  for (const kind of kinds) {
    const candidates = VERIFIED_REGIONAL_LANDMARKS.filter((lm) => lm.kind === kind)
      .map((lm) => {
        const d = haversineKm(originLat, originLng, lm.lat, lm.lng);
        const hintMatch = lm.regionHints.some((h) => blob.includes(h));
        return { lm, dist: d, score: hintMatch ? d : d + 200 };
      })
      .sort((a, b) => a.score - b.score);

    const maxCount = kind === "metro" || kind === "expressway" || kind === "parks" ? 2 : 1;
    for (const item of candidates.slice(0, maxCount)) {
      if (item.dist > 140) continue;
      if (kind === "parks" && item.dist > 12) continue;
      const { label, deg } = compassDirection(originLat, originLng, item.lm.lat, item.lm.lng);
      const ringRadius =
        kind === "parks" ? 232 : kind === "expressway" ? 260 : kind === "metro" ? 310 : 370;
      nodes.push({
        id: item.lm.id,
        name: item.lm.name,
        kind,
        detail: item.lm.detail,
        distanceKm: Number(item.dist.toFixed(1)),
        distanceLabel: `${item.dist < 1 ? `${Math.round(item.dist * 1000)}m` : `${item.dist.toFixed(1)} km`} ${label}`,
        compass: label,
        bearingDeg: deg,
        wgs84: [item.lm.lng, item.lm.lat],
        horizonLocalM: toHorizonPoint(deg, ringRadius, kind === "airport" ? 26 : kind === "parks" ? 12 : 18),
      });
    }
  }

  return nodes;
}
