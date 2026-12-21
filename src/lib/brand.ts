/**
 * Centralised brand configuration for The House of Luxmi & Raadha.
 * Working brand identity pending formal trademark clearance (no ® / ™ claims).
 */
export const BRAND = {
  brandName: "The House of Luxmi & Raadha",
  shortName: "Luxmi Raadha",
  monogram: "LR",
  legalName: "Luxmi Raadha & Sons Infra Private Limited",
  descriptor: "Private Real Estate Advisory & Property Management",
  tagline: "Land. Love. Legacy.",
  quote: "For the land you own and the legacy you leave.",
  philosophy: "Prosperity with Purpose.",
  originCity: "Munger, Bihar",
  originTitle: "Born in Munger — India's Yoga Capital",
  narrative:
    "Wealth begins with opportunity. Its purpose comes from the people we love. Its true value is measured across generations.",
  mission:
    "To guide families toward mindful, data-verified real estate wealth — uniting Luxmi (financial discipline and prosperity) with Raadha (devotion, care, and family purpose), anchored in Munger's timeless Yoga ethos of clarity, balance, and peace of mind.",
  vision:
    "To bring Munger's heritage of yogic awareness and inner harmony into Indian real estate — curating clear-title land and estates where disciplined research replaces speculation and ownership brings lasting calm.",
  yogaEthos:
    "Rooted in Munger along the sacred Ganga — renowned worldwide as a center of Yoga — we view asset acquisition as mindful stewardship: clear knowledge (Viveka), balanced structure (Sadhana), and enduring peace (Shanti) for every family.",
  domain: "theholr.in",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://theholr.in",
  advisoryEmail: "advisory@theholr.in",
  hqShort: "Munger Origin • Sector 144 Noida Desk",
  hqFull:
    "Heritage Origin: Munger (Yoga Capital, Bihar) • NCR Advisory Office: Sector 144, Noida–Greater Noida Expressway, UP 201306",
  primaryCorridors:
    "Munger (Bihar • Yoga Heritage Belt) • Noida (144 / 145 / 150) • Gurugram (GCE / SPR / Dwarka) • Jewar & Yamuna • Garhmukteshwar • Uttarakhand",
  pillars: [
    {
      code: "01",
      name: "LUXMI",
      subtitle: "Prosperity & Discipline",
      description:
        "Evidence-led underwriting, clear financial math, and responsible wealth creation across residential, plotted land, commercial, and wellness corridors.",
    },
    {
      code: "02",
      name: "RAADHA",
      subtitle: "Purpose, Devotion & Calm",
      description:
        "Stewardship anchored in love, family relationships, and yogic clarity — ensuring every property brings genuine peace of mind.",
    },
    {
      code: "03",
      name: "SONS",
      subtitle: "Generational Continuity",
      description:
        "Clear titles, RERA diligence, and patient multi-decade asset planning designed to serve families across generations.",
    },
  ],
} as const;

export const BRAND_COLORS = {
  imperialBurgundy: "#310D19",
  deepOxblood: "#230811",
  heritageWine: "#4A1426",
  antiqueGold: "#B99A61",
  champagneGold: "#E2C188",
  royalIvory: "#F7F3EA",
  warmPorcelain: "#FCFAF6",
  charcoal: "#211D1A",
  mutedBronze: "#8B7350",
  secondaryText: "#6C625B",
  positive: "#17634B",
  negative: "#A63838",
  caution: "#926313",
  neutral: "#52606D",
} as const;
