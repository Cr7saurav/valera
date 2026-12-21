/**
 * Auditable media provenance manifest & shoot list.
 * Rules:
 * - Never pass off a destination context photo or render as an audited plot photograph.
 * - Track source, scope, license/rights status, caption, and missing photography gaps.
 */

export type MediaScope =
  | "destination_context"
  | "representative_render"
  | "floor_plan_diagram"
  | "site_evidence";

export interface MediaAssetRecord {
  filePath: string;
  linkedSlug: string;
  scope: MediaScope;
  ownerOrSource: string;
  licenseStatus: "project_asset" | "internal_asset" | "verification_pending";
  captureDate: string;
  caption: string;
  alt: string;
  reviewer: string;
}

export interface ShootListGap {
  destinationOrSlug: string;
  requiredShots: string[];
  ownerRole: string;
  status: "missing_verified_photos" | "partial_context_only";
}

export const CURATED_MEDIA_MANIFEST: MediaAssetRecord[] = [
  {
    filePath: "/images/munger-ganga-yoga-hero.jpg",
    linkedSlug: "munger",
    scope: "representative_render",
    ownerOrSource: "House of Luxmi & Raadha Studio Architectural Render (2026-12)",
    licenseStatus: "internal_asset",
    captureDate: "2026-12",
    caption: "Conceptual Ganga Darshan sunrise & yoga pavilion visualization (Munger verified parcel photography pending)",
    alt: "Conceptual editorial sunrise view overlooking the Ganga river from Munger yoga terrace",
    reviewer: "Brand & Verification Desk",
  },
  {
    filePath: "/images/sector150-commercial-aerial.jpg",
    linkedSlug: "noida-sector-150-commercial",
    scope: "representative_render",
    ownerOrSource: "House of Luxmi & Raadha Studio 3D Aerial Render (2026-12)",
    licenseStatus: "internal_asset",
    captureDate: "2026-12",
    caption: "Conceptual 3D aerial view of Noida Sector 150 / Expressway commercial green corridor (not a parcel boundary photo)",
    alt: "Conceptual 3D aerial architectural render of Noida Sector 150 commercial plaza and green sports parks",
    reviewer: "Brand & Verification Desk",
  },
  {
    filePath: "/images/luxmi-raadha-land-aerial.jpg",
    linkedSlug: "land-and-nature",
    scope: "representative_render",
    ownerOrSource: "House of Luxmi & Raadha Studio 3D Aerial Render (2026-12)",
    licenseStatus: "internal_asset",
    captureDate: "2026-12",
    caption: "Conceptual golden-hour aerial masterplan of residential plots and orchard farmland (representative visual)",
    alt: "Conceptual aerial visualization of residential plots, approach roads, and orchard farmland",
    reviewer: "Brand & Verification Desk",
  },
  {
    filePath: "/images/sector150-skyline.jpg",
    linkedSlug: "noida",
    scope: "destination_context",
    ownerOrSource: "Seed project imagery archive (commercial redistribution check pending)",
    licenseStatus: "verification_pending",
    captureDate: "2026-01",
    caption: "Sector 150 Noida corridor context (not a specific parcel boundary photo)",
    alt: "Sector 150 Noida green residential corridor context",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/sector-144-noida-expressway-commercial.jpg",
    linkedSlug: "sector-144-noida-expressway-commercial",
    scope: "destination_context",
    ownerOrSource: "Wikimedia Commons — Noida Expressway SEZ Commercial Corridor",
    licenseStatus: "project_asset",
    captureDate: "2026-12",
    caption: "Noida Expressway SEZ commercial campus context (Wikimedia Commons real photo)",
    alt: "Noida Expressway SEZ commercial building corridor",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/sector-145-noida-sez-residential-commercial-plots.jpg",
    linkedSlug: "sector-145-noida-sez-residential-commercial-plots",
    scope: "destination_context",
    ownerOrSource: "Seed corridor archive (licensing audit pending)",
    licenseStatus: "verification_pending",
    captureDate: "2026-01",
    caption: "Sector 145 Noida SEZ plotted belt context",
    alt: "Sector 145 Noida SEZ plotted road infrastructure context",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/nandini-greens-garhmukteshwar-plots.jpg",
    linkedSlug: "nandini-greens-garhmukteshwar-plots",
    scope: "destination_context",
    ownerOrSource: "Official developer portal (nandinigreens.com)",
    licenseStatus: "project_asset",
    captureDate: "2026-12",
    caption: "Nandini Greens Garhmukteshwar official developer banner (nandinigreens.com)",
    alt: "Nandini Greens Garhmukteshwar plotted township visual",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/anugrah-homes-jattari-jewar-plots.webp",
    linkedSlug: "anugrah-homes-jattari-jewar-plots",
    scope: "site_evidence",
    ownerOrSource: "Official developer portal (anugrahhomes.com)",
    licenseStatus: "project_asset",
    captureDate: "2026-12",
    caption: "Anugrah Homes Jattari internal road & street lighting photo (anugrahhomes.com)",
    alt: "Anugrah Homes Jattari Jewar corridor real entrance and road photo",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/maxpine-skyline-aero-homes-jattari-jewar.jpg",
    linkedSlug: "maxpine-skyline-aero-homes-jattari-jewar",
    scope: "destination_context",
    ownerOrSource: "Official developer portal (skylineaerohomes.com)",
    licenseStatus: "project_asset",
    captureDate: "2026-12",
    caption: "Maxpine Skyline Aero Homes official aerial corridor visual (skylineaerohomes.com)",
    alt: "Maxpine Skyline Aero Homes Jewar airport corridor official visual",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/jim-corbett-managed-agro-eco-estates.jpg",
    linkedSlug: "jim-corbett-managed-agro-eco-estates",
    scope: "destination_context",
    ownerOrSource: "Regional hospitality/landscape context (does not depict park frontage)",
    licenseStatus: "verification_pending",
    captureDate: "2026-01",
    caption: "Jim Corbett region (Ramnagar) agricultural belt context only",
    alt: "Ramnagar foothills agrarian estate landscape context",
    reviewer: "Content & Media Desk",
  },
  {
    filePath: "/images/projects/rishikesh-ganga-valley-wellness-residences.jpg",
    linkedSlug: "rishikesh-ganga-valley-wellness-residences",
    scope: "destination_context",
    ownerOrSource: "Regional Tapovan corridor context",
    licenseStatus: "verification_pending",
    captureDate: "2026-01",
    caption: "Rishikesh Tapovan corridor context (not direct riverfront parcel claim)",
    alt: "Rishikesh hills and valley corridor context",
    reviewer: "Content & Media Desk",
  },
];

export const LOCATION_SHOOT_LIST: ShootListGap[] = [
  {
    destinationOrSlug: "Munger, Bihar (Origin)",
    requiredShots: [
      "Morning light town/Ganga ghat wide destination frame (founder permission)",
      "Approach road width & junction markers to candidate parcel",
      "Entrance gate, parcel interior, neighbouring land use & utility poles",
    ],
    ownerRole: "Founder / Field Photography Team (Munger)",
    status: "missing_verified_photos",
  },
  {
    destinationOrSlug: "Noida Sector 150 Commercial",
    requiredShots: [
      "Exact commercial plot/high-street frontage from main sector road",
      "Floor access, lift lobby, unit interior & parking entry",
      "Adjacent tenant occupancy & signage snapshot with capture date",
    ],
    ownerRole: "Noida Commercial Advisory Team",
    status: "missing_verified_photos",
  },
  {
    destinationOrSlug: "Gaya Ji & Bodh Gaya, Bihar",
    requiredShots: [
      "Separate Gaya Ji municipal road & approach proof",
      "Separate Bodh Gaya parcel approach outside heritage buffer",
    ],
    ownerRole: "Bihar Regional Field Team",
    status: "missing_verified_photos",
  },
  {
    destinationOrSlug: "Vrindavan, Haridwar, Goa & Panchkula",
    requiredShots: [
      "Wide context, approach road, entrance, parcel interior & adjacent use per parcel",
    ],
    ownerRole: "Regional Field Scouts",
    status: "missing_verified_photos",
  },
  {
    destinationOrSlug: "Noida / Jewar / Garhmukteshwar / Uttarakhand Active Seed Inventory",
    requiredShots: [
      "Replace marketing/portal renders with timestamped on-site approach & parcel photos with explicit license release",
    ],
    ownerRole: "Media Compliance & Field Verification",
    status: "partial_context_only",
  },
];

export function resolveMediaCaption(imageUrl: string, fallbackTitle: string): {
  caption: string;
  scopeLabel: string;
} {
  const match = CURATED_MEDIA_MANIFEST.find((m) => m.filePath === imageUrl);
  if (match) {
    return {
      caption: match.caption,
      scopeLabel:
        match.scope === "site_evidence"
          ? "Site Evidence Photo"
          : match.scope === "floor_plan_diagram"
          ? "Floor Plan Diagram"
          : "Destination / Corridor Context",
    };
  }
  return {
    caption: `${fallbackTitle} · Corridor / developer context image (field photo verification pending)`,
    scopeLabel: "Corridor Context",
  };
}
