import { CANARY_TOWERS } from './canary3dData';
import {
  buildSurroundingContextForProperty,
  type ComputedSurroundingNode,
} from './geoContextNetwork';
import { getProject3DProfile, type Project3DProfile } from './project3dCatalog';
import type { Property } from './types';

export type TwinItemKind =
  | 'tower'
  | 'clubhouse'
  | 'commercial-block'
  | 'warehouse-bay'
  | 'plot'
  | 'gatehouse';

export type TwinArchStyle =
  | 'pious-spanish'
  | 'canary-fin'
  | 'modern-glass'
  | 'resort-villa'
  | 'peb-warehouse'
  | 'plotted-parcel';

export type TwinAmenityKind =
  | 'pool'
  | 'amphitheatre'
  | 'maze'
  | 'basketball'
  | 'tennis'
  | 'badminton'
  | 'cricket'
  | 'orchard-lawn'
  | 'golf-fairway';

export interface TwinStructureSpec {
  id: string;
  label: string;
  subtitle: string;
  kind: TwinItemKind;
  /** Local site-plan coordinates in metres before real-world bearing rotation: [rightM, downM] */
  localPosM: [number, number];
  rotYRad: number;
  widthM: number;
  depthM: number;
  floors: number;
  floorHeightM: number;
  baseElevationM?: number;
  archStyle: TwinArchStyle;
  isSelectable: boolean;
  availableVariantIndices?: number[];
  plotMeta?: {
    areaSqYd: number;
    facing: string;
    status: 'Available' | 'Reserved' | 'Sold';
    hasProposedConceptVilla?: boolean;
  };
}

export interface TwinAmenityZone {
  id: string;
  label: string;
  kind: TwinAmenityKind;
  localPosM: [number, number];
  widthM: number;
  depthM: number;
  rotYRad?: number;
}

export interface TwinCalibrationCheck {
  label: string;
  localMeters: [number, number];
  wgs84: [number, number]; // [lng, lat]
}

export interface TwinPoiItem {
  id: string;
  name: string;
  category:
    | 'society'
    | 'metro'
    | 'airport'
    | 'railway'
    | 'expressway'
    | 'transit'
    | 'retail'
    | 'parks'
    | 'dining'
    | 'health'
    | 'sports';
  wgs84: [number, number]; // [lng, lat]
  distanceLabel: string;
  sourceNote: string;
}

export interface PropertyDigitalTwinRecord {
  slug: string;
  projectTitle: string;
  shortTitle: string;
  city: string;
  assetClass: Property['assetClass'];
  modelMode: 'verified-layout' | 'illustrative-model' | 'schematic-parcels';
  modelBadge: string;
  sourceDate: string;
  accuracySummary: string;
  missingInputsNote?: string;
  originWgs84: {
    lat: number;
    lng: number;
    altitudeMeters: number;
  };
  /** Compass rotation clockwise from True North for local site-plan -Z (page up). */
  bearingDeg: number;
  /** Verified or approximate outer boundary polygon in WGS84 [lng, lat] order. */
  boundaryWgs84: [number, number][];
  boundaryLocalM: [number, number][];
  calibrationChecks: TwinCalibrationCheck[];
  heroAnchorLocalM: [number, number, number];
  priorityAnchors: {
    id: string;
    label: string;
    subtitle: string;
    localPosM: [number, number, number];
  }[];
  /** Ideal Aerial camera placement in local world meters (after bearing rotation). */
  aerialCameraPreset: {
    pos: [number, number, number];
    target: [number, number, number];
    mobilePos: [number, number, number];
    mobileTarget: [number, number, number];
  };
  structures: TwinStructureSpec[];
  amenities: TwinAmenityZone[];
  /** Explicit gate & internal access road strip widths inside site boundary only. */
  accessGatesLocalM: [number, number][];
  pois: TwinPoiItem[];
  surroundingContext?: ComputedSurroundingNode[];
  capabilities: {
    supportsTowers: boolean;
    supportsFloors: boolean;
    supportsUnits: boolean;
    supportsPlots: boolean;
    supportsConceptVillaOverlay: boolean;
  };
  profile: Project3DProfile;
}

const EARTH_RADIUS_M = 6378137;

/** Convert local site-plan coordinates [rightM, downM] to rotated metric East/South offset [eastM, southM]. */
export function rotateLocalSitePoint(
  localRightM: number,
  localDownM: number,
  bearingDeg: number,
): [number, number] {
  const rad = (bearingDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Site-plan "up" is -localDownM -> rotated clockwise by bearingDeg points (sin, -cos) in (East, South).
  const eastM = localRightM * cos - localDownM * sin;
  const southM = localRightM * sin + localDownM * cos;
  return [eastM, southM];
}

/** Convert local metric offsets [rightM, downM] + bearingDeg into exact [lng, lat] WGS84 coordinates. */
export function localSiteMetersToWgs84(
  origin: { lat: number; lng: number },
  localRightM: number,
  localDownM: number,
  bearingDeg: number,
): [number, number] {
  const [eastM, southM] = rotateLocalSitePoint(localRightM, localDownM, bearingDeg);
  const latRad = (origin.lat * Math.PI) / 180;
  const dLat = (-southM / EARTH_RADIUS_M) * (180 / Math.PI);
  const dLng = (eastM / (EARTH_RADIUS_M * Math.cos(latRad))) * (180 / Math.PI);
  return [Number((origin.lng + dLng).toFixed(6)), Number((origin.lat + dLat).toFixed(6))];
}

/** Inverse transform: [lng, lat] relative to origin -> [eastM, southM] metric offset. */
export function wgs84ToEastSouthMeters(
  origin: { lat: number; lng: number },
  lng: number,
  lat: number,
): [number, number] {
  const latRad = (origin.lat * Math.PI) / 180;
  const dLatRad = ((lat - origin.lat) * Math.PI) / 180;
  const dLngRad = ((lng - origin.lng) * Math.PI) / 180;
  const eastM = dLngRad * EARTH_RADIUS_M * Math.cos(latRad);
  const southM = -dLatRad * EARTH_RADIUS_M;
  return [eastM, southM];
}

/** Build verified record for ATS HomeKraft Pious Orchards (UPRERAPRJ183246, Plot SC-02/J&K, Sector 150). */
function buildPiousOrchardsRecord(property: Property, profile: Project3DProfile): PropertyDigitalTwinRecord {
  // UP-RERA UPRERAPRJ183246 Architect Certificate corners:
  // North: 28°25'6.96"N, 77°29'32.22"E -> [77.492283, 28.418600]
  // East:  28°25'3.47"N, 77°29'36.07"E -> [77.493353, 28.417631]
  // South: 28°24'57.91"N, 77°29'26.55"E -> [77.490708, 28.416086]
  // West:  28°25'0.19"N, 77°29'24.18"E -> [77.490050, 28.416719]
  const origin = { lat: 28.41726, lng: 77.49160, altitudeMeters: 0 };
  const bearingDeg = 29; // Long NNE axis matches UP-RERA DMS endpoints & Brochure page-6 compass

  const boundaryLocalM: [number, number][] = [
    [-49, -150], // NW corner (Tower 10 flank)
    [52, -150], // NE Gate & 30m road commercial corner
    [58, 150], // SE Gate & 30m road south corner
    [-58, 150], // SW corner along Pious Hideaways border
  ];
  const boundaryWgs84 = boundaryLocalM.map(([rx, dz]) =>
    localSiteMetersToWgs84(origin, rx, dz, bearingDeg),
  );

  // Brochure page-6 (Site-Layout.jpg) C/U-shaped layout: T1-T2 bottom, T3-T7 right (30M road), T8-T10 top
  const towerPositions: { id: string; label: string; pos: [number, number]; rot: number }[] = [
    { id: 'T1', label: 'Tower 1', pos: [-26, 128], rot: 0 },
    { id: 'T2', label: 'Tower 2', pos: [10, 128], rot: 0 },
    { id: 'T3', label: 'Tower 3', pos: [37, 88], rot: -Math.PI / 2 },
    { id: 'T4', label: 'Tower 4', pos: [37, 46], rot: -Math.PI / 2 },
    { id: 'T5', label: 'Tower 5', pos: [36, 4], rot: -Math.PI / 2 },
    { id: 'T6', label: 'Tower 6', pos: [35, -38], rot: -Math.PI / 2 },
    { id: 'T7', label: 'Tower 7', pos: [34, -80], rot: -Math.PI / 2 },
    { id: 'T8', label: 'Tower 8', pos: [16, -130], rot: 0 },
    { id: 'T9', label: 'Tower 9', pos: [-12, -130], rot: 0 },
    { id: 'T10', label: 'Tower 10', pos: [-40, -130], rot: 0 },
  ];

  const structures: TwinStructureSpec[] = towerPositions.map((t) => ({
    id: t.id,
    label: t.label,
    subtitle: 'G+31 · 2 Units / Floor (3.5 & 5 BHK)',
    kind: 'tower',
    localPosM: t.pos,
    rotYRad: t.rot,
    widthM: 22,
    depthM: 14,
    floors: 32,
    floorHeightM: 3.15,
    archStyle: 'pious-spanish',
    isSelectable: true,
    availableVariantIndices: [0, 1],
  }));

  // Upper-left Community Building (Clubhouse) & Upper-right convenience retail block
  structures.push({
    id: 'CLUB',
    label: 'Orchard Community Club',
    subtitle: 'Spanish Colonnade Clubhouse & Poolside Lounge',
    kind: 'clubhouse',
    localPosM: [-26, -78],
    rotYRad: 0.18,
    widthM: 28,
    depthM: 24,
    floors: 3,
    floorHeightM: 4.1,
    archStyle: 'pious-spanish',
    isSelectable: true,
  });

  structures.push({
    id: 'COMM',
    label: 'Retail Convenience Block',
    subtitle: 'NE Gate Plaza (30M Wide Road)',
    kind: 'commercial-block',
    localPosM: [36, -130],
    rotYRad: 0,
    widthM: 14,
    depthM: 16,
    floors: 2,
    floorHeightM: 3.8,
    archStyle: 'pious-spanish',
    isSelectable: false,
  });

  const amenities: TwinAmenityZone[] = [
    { id: 'pool', label: 'Swimming Pool & Cabana Deck', kind: 'pool', localPosM: [4, -78], widthM: 18, depthM: 32 },
    { id: 'amphi', label: 'Sunken Circular Amphitheatre', kind: 'amphitheatre', localPosM: [-6, -24], widthM: 24, depthM: 24 },
    { id: 'maze', label: 'Orchard Hedge Maze', kind: 'maze', localPosM: [-6, 6], widthM: 16, depthM: 16 },
    { id: 'courtyard', label: 'Central Orchard Trail & Lawns', kind: 'orchard-lawn', localPosM: [-4, 48], widthM: 44, depthM: 86 },
    { id: 'bball', label: 'Basketball & Volleyball Court', kind: 'basketball', localPosM: [-36, 16], widthM: 15, depthM: 24 },
    { id: 'badminton', label: 'Badminton Court', kind: 'badminton', localPosM: [-36, 44], widthM: 14, depthM: 14 },
    { id: 'futsal', label: 'Futsal & Tennis Court', kind: 'tennis', localPosM: [-36, 68], widthM: 15, depthM: 24 },
    { id: 'cricket', label: 'Cricket Practice Pitch', kind: 'cricket', localPosM: [-36, 98], widthM: 10, depthM: 18 },
  ];

  // Camera placed looking three-quarter across the open planted garden/sports left edge toward full T1-T10 rooflines & Clubhouse
  const [camE, camS] = rotateLocalSitePoint(-258, 172, bearingDeg);
  const [tgtE, tgtS] = rotateLocalSitePoint(6, -6, bearingDeg);
  const [mobE, mobS] = rotateLocalSitePoint(-312, 215, bearingDeg);

  return {
    slug: property.slug,
    projectTitle: property.title,
    shortTitle: 'ATS HomeKraft Pious Orchards',
    city: property.city,
    assetClass: property.assetClass,
    modelMode: 'verified-layout',
    modelBadge: 'Site Plan · Brochure p.6 + UP-RERA',
    sourceDate: 'Oct 2021 Brochure / UPRERAPRJ183246',
    accuracySummary:
      'U-shaped 10-tower layout traced from Brochure p.6 & Site-Layout.jpg; plot origin (28.4173°N, 77.4916°E) and +29° NNE compass azimuth derived from UP-RERA SC-02/J&K boundary corners.',
    missingInputsNote:
      'Individual unit stack numbers & per-floor availability matrix are illustrative placeholders pending developer allotment sheet; brochure shows Oct 2021 landscape concept.',
    originWgs84: origin,
    bearingDeg,
    boundaryLocalM,
    boundaryWgs84,
    calibrationChecks: [
      {
        label: 'NE Main Gate (30M Road)',
        localMeters: [52, -150],
        wgs84: localSiteMetersToWgs84(origin, 52, -150, bearingDeg),
      },
      {
        label: 'SE Corner Junction (30M Road)',
        localMeters: [58, 150],
        wgs84: localSiteMetersToWgs84(origin, 58, 150, bearingDeg),
      },
      {
        label: 'West Edge (Hideaways Border)',
        localMeters: [-58, 150],
        wgs84: localSiteMetersToWgs84(origin, -58, 150, bearingDeg),
      },
    ],
    heroAnchorLocalM: [-4, 114, -16],
    priorityAnchors: [
      {
        id: 'priority-club',
        label: 'Clubhouse & Pool',
        subtitle: 'Upper-left orchard amenity hub',
        localPosM: [-14, 16, -78],
      },
      {
        id: 'priority-road',
        label: '30M Wide Sector Road',
        subtitle: 'East access gates & corridor frontage',
        localPosM: [56, 8, 6],
      },
    ],
    aerialCameraPreset: {
      pos: [camE, 148, camS],
      target: [tgtE, 42, tgtS],
      mobilePos: [mobE, 178, mobS],
      mobileTarget: [tgtE, 38, tgtS],
    },
    structures,
    amenities,
    accessGatesLocalM: [
      [54, -104],
      [56, 126],
    ],
    pois: [
      {
        id: 'poi-noida-expy',
        name: 'Noida–Greater Noida Expressway',
        category: 'transit',
        wgs84: [77.4798, 28.4368],
        distanceLabel: '~5 mins drive',
        sourceNote: 'Property record connectivity',
      },
      {
        id: 'poi-sec148-metro',
        name: 'Sector 148 Aqua Line Metro',
        category: 'transit',
        wgs84: [77.4998, 28.4395],
        distanceLabel: '~7 mins drive',
        sourceNote: 'Property record connectivity',
      },
      {
        id: 'poi-sbs-park',
        name: 'Shaheed Bhagat Singh Park',
        category: 'parks',
        wgs84: [77.4865, 28.4265],
        distanceLabel: '~3 mins drive',
        sourceNote: 'Property record connectivity',
      },
      {
        id: 'poi-hideaways',
        name: 'ATS Pious Hideaways (Neighbor)',
        category: 'sports',
        wgs84: [77.4878, 28.4182],
        distanceLabel: 'Adjacent West SC-02 Parcel',
        sourceNote: 'HomeKraft 360° panorama & brochure p.6',
      },
    ],
    capabilities: {
      supportsTowers: true,
      supportsFloors: true,
      supportsUnits: true,
      supportsPlots: false,
      supportsConceptVillaOverlay: false,
    },
    profile,
  };
}

/** Plotted township typed record for Maxpine Skyline Aero Homes (explicit individual plot polygons + concept villa toggle). */
function buildSkylineAeroRecord(property: Property, profile: Project3DProfile): PropertyDigitalTwinRecord {
  const origin = { lat: property.latitude || 28.017, lng: property.longitude || 77.65, altitudeMeters: 0 };
  const bearingDeg = 8;
  const boundaryLocalM: [number, number][] = [
    [-95, -90],
    [95, -90],
    [95, 90],
    [-95, 90],
  ];
  const boundaryWgs84 = boundaryLocalM.map(([rx, dz]) =>
    localSiteMetersToWgs84(origin, rx, dz, bearingDeg),
  );

  const facings = ['East', 'North-East', 'North', 'West'];
  const statuses: ('Available' | 'Reserved' | 'Sold')[] = ['Available', 'Available', 'Reserved', 'Sold'];
  const sizes = [100, 150, 200, 300];
  const structures: TwinStructureSpec[] = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const idx = r * 4 + c;
      const plotSize = sizes[idx % sizes.length];
      const wM = plotSize >= 200 ? 18 : 13;
      const dM = plotSize >= 200 ? 16 : 13;
      const px = -64 + c * 38 + (c >= 2 ? 16 : 0);
      const pz = -54 + r * 36;
      structures.push({
        id: `P${idx + 1}`,
        label: `Plot P${idx + 1}`,
        subtitle: `${plotSize} sq.yd • ${facings[idx % facings.length]} Facing`,
        kind: 'plot',
        localPosM: [px, pz],
        rotYRad: 0,
        widthM: wM,
        depthM: dM,
        floors: 1,
        floorHeightM: 3.4,
        archStyle: 'plotted-parcel',
        isSelectable: true,
        availableVariantIndices: [idx % Math.max(1, property.floorPlans.length)],
        plotMeta: {
          areaSqYd: plotSize,
          facing: facings[idx % facings.length],
          status: statuses[idx % statuses.length],
          hasProposedConceptVilla: idx % 2 === 0,
        },
      });
    }
  }

  structures.push({
    id: 'CLUB',
    label: 'Township Clubhouse',
    subtitle: 'Central Community Pavilion',
    kind: 'clubhouse',
    localPosM: [0, 0],
    rotYRad: 0,
    widthM: 22,
    depthM: 14,
    floors: 2,
    floorHeightM: 3.8,
    archStyle: 'resort-villa',
    isSelectable: false,
  });

  const [camE, camS] = rotateLocalSitePoint(-175, 168, bearingDeg);

  return {
    slug: property.slug,
    projectTitle: property.title,
    shortTitle: 'Maxpine Skyline Aero Homes',
    city: property.city,
    assetClass: property.assetClass,
    modelMode: 'schematic-parcels',
    modelBadge: 'Schematic Parcel Plan • Concept Overlays Labelled',
    sourceDate: '2025–26 Catalogue Data',
    accuracySummary:
      'Anchored at Jattari NH-334D corridor origin (28.0170°N, 77.6500°E); parcel layout is an illustrative grid representing 100–300 sq.yd freehold plot tickets.',
    missingInputsNote:
      'Exact CAD Khasra/Plot subdivision survey file is unavailable in repo; individual plots use schematic parcel dimensions and optional proposed villa concept envelopes.',
    originWgs84: origin,
    bearingDeg,
    boundaryLocalM,
    boundaryWgs84,
    calibrationChecks: [
      { label: 'NH-334D Main Gate', localMeters: [0, 90], wgs84: localSiteMetersToWgs84(origin, 0, 90, bearingDeg) },
      { label: 'NE Site Corner', localMeters: [95, -90], wgs84: localSiteMetersToWgs84(origin, 95, -90, bearingDeg) },
      { label: 'SW Site Corner', localMeters: [-95, 90], wgs84: localSiteMetersToWgs84(origin, -95, 90, bearingDeg) },
    ],
    heroAnchorLocalM: [0, 14, 0],
    priorityAnchors: [
      { id: 'prio-gate', label: 'NH-334D Entry Gate', subtitle: 'Gated security entry', localPosM: [0, 8, 86] },
      { id: 'prio-club', label: 'Central Club & Pool', subtitle: 'Township greens', localPosM: [0, 8, 0] },
    ],
    aerialCameraPreset: {
      pos: [camE, 104, camS],
      target: [0, 4, 0],
      mobilePos: [camE * 1.18, 128, camS * 1.18],
      mobileTarget: [0, 4, 0],
    },
    structures,
    amenities: [
      { id: 'club-pool', label: 'Club Pool', kind: 'pool', localPosM: [0, 16], widthM: 16, depthM: 9 },
      { id: 'central-lawn', label: 'Central Green', kind: 'orchard-lawn', localPosM: [0, 0], widthM: 32, depthM: 42 },
    ],
    accessGatesLocalM: [[0, 88]],
    pois: [
      {
        id: 'poi-jewar',
        name: 'Noida International Airport (Jewar)',
        category: 'transit',
        wgs84: [77.610, 28.170],
        distanceLabel: '~18 min via NH-334D',
        sourceNote: 'Property connectivity record',
      },
    ],
    capabilities: {
      supportsTowers: false,
      supportsFloors: false,
      supportsUnits: false,
      supportsPlots: true,
      supportsConceptVillaOverlay: true,
    },
    profile,
  };
}

function attachSurroundings(
  property: Property,
  base: PropertyDigitalTwinRecord,
): PropertyDigitalTwinRecord {
  const surroundingContext = buildSurroundingContextForProperty(property);
  const existingNames = new Set(base.pois.map((p) => p.name.toLowerCase()));
  const enrichedPois: TwinPoiItem[] = [
    ...surroundingContext
      .filter((s) => !existingNames.has(s.name.toLowerCase()))
      .map((s) => ({
        id: s.id,
        name: s.name,
        category: s.kind as TwinPoiItem['category'],
        wgs84: s.wgs84,
        distanceLabel: s.distanceLabel,
        sourceNote: s.detail,
      })),
    ...base.pois,
  ];
  return {
    ...base,
    pois: enrichedPois,
    surroundingContext,
  };
}

/** Generic reusable data-driven adapter converting any remaining VALERA Property into a typed metric Twin Record. */
export function getPropertyDigitalTwinRecord(property: Property): PropertyDigitalTwinRecord {
  const profile = getProject3DProfile(property);
  if (property.slug === 'ats-pious-orchards-sector-150-noida') {
    return attachSurroundings(property, buildPiousOrchardsRecord(property, profile));
  }
  if (
    property.slug === 'maxpine-skyline-aero-homes-jattari-jewar' ||
    property.assetClass === 'Plot' ||
    property.assetClass === 'Agriculture Land'
  ) {
    return attachSurroundings(property, buildSkylineAeroRecord(property, profile));
  }

  const origin = {
    lat: Number.isFinite(property.latitude) ? property.latitude : 28.42,
    lng: Number.isFinite(property.longitude) ? property.longitude : 77.49,
    altitudeMeters: 0,
  };
  const bearingDeg = 12;
  const isWarehouse = profile.archetype === 'logistics-warehouse';
  const isCommercial = profile.archetype === 'commercial-plaza';
  const isLargeCampus = !isWarehouse && profile.towerCount >= 14;
  const halfW = isWarehouse ? 95 : isLargeCampus ? 115 : 80;
  const halfD = isWarehouse ? 72 : isLargeCampus ? 104 : 76;
  const boundaryLocalM: [number, number][] = [
    [-halfW, -halfD],
    [halfW, -halfD],
    [halfW, halfD],
    [-halfW, halfD],
  ];
  const boundaryWgs84 = boundaryLocalM.map(([rx, dz]) =>
    localSiteMetersToWgs84(origin, rx, dz, bearingDeg),
  );

  const structures: TwinStructureSpec[] = [];
  if (property.slug === 'prateek-canary-sector-150-noida') {
    CANARY_TOWERS.forEach((spec) => {
      structures.push({
        id: spec.id,
        label: spec.name,
        subtitle: spec.outlook,
        kind: 'tower',
        localPosM: [spec.pos[0] * 3.2, spec.pos[1] * 3.2],
        rotYRad: spec.rotY,
        widthM: spec.floors >= 28 ? 20 : 17,
        depthM: 12,
        floors: spec.floors,
        floorHeightM: 3.15,
        archStyle: 'canary-fin',
        isSelectable: true,
      });
    });
  } else if (isWarehouse) {
    const bayCount = Math.min(profile.towerCount, 4);
    for (let i = 0; i < bayCount; i++) {
      structures.push({
        id: `BAY-${String.fromCharCode(65 + i)}`,
        label: `Bay ${String.fromCharCode(65 + i)}`,
        subtitle: 'FM2 Super-Flat PEB Warehouse Bay',
        kind: 'warehouse-bay',
        localPosM: [-36 + (i % 2) * 72, -26 + Math.floor(i / 2) * 52],
        rotYRad: 0,
        widthM: 52,
        depthM: 32,
        floors: 1,
        floorHeightM: 12,
        archStyle: 'peb-warehouse',
        isSelectable: true,
      });
    }
  } else {
    const count = Math.min(profile.towerCount, 20);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      structures.push({
        id: `T${i + 1}`,
        label: isCommercial ? `Block ${String.fromCharCode(65 + i)}` : `Tower ${i + 1}`,
        subtitle: profile.featureAmenity,
        kind: isCommercial ? 'commercial-block' : 'tower',
        localPosM: [Math.cos(ang) * (count >= 14 ? 82 : 46), Math.sin(ang) * (count >= 14 ? 74 : 42)],
        rotYRad: -ang,
        widthM: isCommercial ? 24 : count >= 14 ? 15 : 18,
        depthM: isCommercial ? 18 : count >= 14 ? 11 : 12,
        floors: profile.floorsPerTower,
        floorHeightM: 3.15,
        archStyle: isCommercial ? 'modern-glass' : profile.towerStyle === 'spanish-arches' ? 'pious-spanish' : 'canary-fin',
        isSelectable: true,
      });
    }
  }

  const [camE, camS] = rotateLocalSitePoint(-135, 118, bearingDeg);
  const genericRecord: PropertyDigitalTwinRecord = {
    slug: property.slug,
    projectTitle: property.title,
    shortTitle: property.title.split('—')[0].trim(),
    city: property.city,
    assetClass: property.assetClass,
    modelMode: 'illustrative-model',
    modelBadge: 'Illustrative 3D Massing · Project Specs',
    sourceDate: '2025–26 Catalogue Record',
    accuracySummary: `Anchored at property WGS84 origin (${origin.lat.toFixed(4)}°N, ${origin.lng.toFixed(4)}°E). Massing follows catalog tower count and storey parameters.`,
    missingInputsNote: isWarehouse
      ? 'Boundary and bay blocks illustrate project scale without surveyed CAD dock drawings.'
      : undefined,
    originWgs84: origin,
    bearingDeg,
    boundaryLocalM,
    boundaryWgs84,
    calibrationChecks: [
      { label: 'Site Access Gate', localMeters: [0, halfD], wgs84: localSiteMetersToWgs84(origin, 0, halfD, bearingDeg) },
      { label: 'NE Parcel Corner', localMeters: [halfW, -halfD], wgs84: localSiteMetersToWgs84(origin, halfW, -halfD, bearingDeg) },
      { label: 'SW Parcel Corner', localMeters: [-halfW, halfD], wgs84: localSiteMetersToWgs84(origin, -halfW, halfD, bearingDeg) },
    ],
    heroAnchorLocalM: [0, isWarehouse ? 18 : 72, 0],
    priorityAnchors: [
      { id: 'prio-entry', label: 'Primary Gate', subtitle: 'Corridor access', localPosM: [0, 8, halfD] },
    ],
    aerialCameraPreset: {
      pos: [camE, isWarehouse ? 68 : 96, camS],
      target: [0, isWarehouse ? 6 : 28, 0],
      mobilePos: [camE * 1.15, isWarehouse ? 84 : 114, camS * 1.15],
      mobileTarget: [0, isWarehouse ? 6 : 26, 0],
    },
    structures,
    amenities: isWarehouse
      ? []
      : [{ id: 'central-greens', label: 'Central Courtyard', kind: 'orchard-lawn', localPosM: [0, 0], widthM: 48, depthM: 42 }],
    accessGatesLocalM: [[0, halfD]],
    pois: (property.connectivity || []).slice(0, 4).map((c, idx) => {
      const ang = (idx / 4) * Math.PI * 2 + 0.5;
      return {
        id: `poi-${idx}`,
        name: c.label,
        category: idx % 2 === 0 ? 'transit' : 'parks',
        wgs84: localSiteMetersToWgs84(origin, Math.cos(ang) * 420, Math.sin(ang) * 420, 0),
        distanceLabel: c.distance,
        sourceNote: 'Property record connectivity',
      };
    }),
    capabilities: {
      supportsTowers: !isWarehouse,
      supportsFloors: !isWarehouse,
      supportsUnits: !isWarehouse,
      supportsPlots: false,
      supportsConceptVillaOverlay: false,
    },
    profile,
  };
  return attachSurroundings(property, genericRecord);
}
