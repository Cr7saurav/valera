export type RoomId = 'overview' | 'living' | 'kitchen' | 'bedroom' | 'study' | 'balcony';
export type FinishId = 'slate-oak' | 'sage-walnut' | 'obsidian-sand';
export type LightMode = 'evening' | 'daylight';
export type SceneStage = 'skyline' | 'twist' | 'golf' | 'surroundings' | 'choose' | 'interior';
export type TowerId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
export type SegmentId =
  | '3bhk-elite'
  | '3bhk-deluxe'
  | '3bhk-luxury'
  | '4bhk-luxury'
  | 'duplex-penthouse';

export interface CanaryTowerSpec {
  id: TowerId;
  name: string;
  floors: number;
  wingType: 'h-wing' | 'linear';
  unitsPerFloor: number;
  configurations: string;
  availableSegments: SegmentId[];
  defaultSegment: SegmentId;
  outlook: string;
  hasDuplexCrown: boolean;
  pos: [number, number];
  rotY: number;
}

export const CANARY_TOWERS: CanaryTowerSpec[] = [
  {
    id: 'I',
    name: 'Tower I',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury (2,555), 4 BHK Luxury (3,355)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury'],
    defaultSegment: '3bhk-luxury',
    outlook: 'Sports Arena & Golf Course',
    hasDuplexCrown: false,
    pos: [-19.5, -13.5],
    rotY: 1.15,
  },
  {
    id: 'H',
    name: 'Tower H',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury (2,555), 4 BHK Luxury (3,355)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury'],
    defaultSegment: '3bhk-luxury',
    outlook: 'Half Football Field & Golf Greens',
    hasDuplexCrown: false,
    pos: [-16.8, -5.8],
    rotY: 1.38,
  },
  {
    id: 'G',
    name: 'Tower G',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury, 4 BHK Luxury, Duplex Penthouse (6,100)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury', 'duplex-penthouse'],
    defaultSegment: '4bhk-luxury',
    outlook: 'Event Lawn, Clubhouse & Golf Course',
    hasDuplexCrown: true,
    pos: [-12.6, 2.2],
    rotY: 1.92,
  },
  {
    id: 'F',
    name: 'Tower F',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury, 4 BHK Luxury, Duplex Penthouse (6,100)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury', 'duplex-penthouse'],
    defaultSegment: '3bhk-luxury',
    outlook: 'Grand Central Avenue, Pool & Golf Course',
    hasDuplexCrown: true,
    pos: [-7.4, 8.8],
    rotY: 2.38,
  },
  {
    id: 'E',
    name: 'Tower E',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury (2,555), 4 BHK Luxury (3,355)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury'],
    defaultSegment: '3bhk-luxury',
    outlook: 'Central Pool & Double-Decker Clubhouse',
    hasDuplexCrown: false,
    pos: [0.4, 13.6],
    rotY: 2.86,
  },
  {
    id: 'D',
    name: 'Tower D',
    floors: 29,
    wingType: 'linear',
    unitsPerFloor: 2,
    configurations: '3 BHK Luxury (2,555), 4 BHK Luxury (3,355)',
    availableSegments: ['3bhk-luxury', '4bhk-luxury'],
    defaultSegment: '3bhk-luxury',
    outlook: 'Forest Retreat & Clubhouse',
    hasDuplexCrown: false,
    pos: [7.6, 15.6],
    rotY: 3.04,
  },
  {
    id: 'C',
    name: 'Tower C',
    floors: 29,
    wingType: 'h-wing',
    unitsPerFloor: 4,
    configurations: '3 BHK Elite (1,700), 3 BHK Deluxe (2,040)',
    availableSegments: ['3bhk-elite', '3bhk-deluxe'],
    defaultSegment: '3bhk-deluxe',
    outlook: 'Forest Retreat & Yoga Lawn',
    hasDuplexCrown: false,
    pos: [14.8, 16.4],
    rotY: 3.12,
  },
  {
    id: 'B',
    name: 'Tower B',
    floors: 29,
    wingType: 'h-wing',
    unitsPerFloor: 4,
    configurations: '3 BHK Elite (1,700), 3 BHK Deluxe (2,040)',
    availableSegments: ['3bhk-elite', '3bhk-deluxe'],
    defaultSegment: '3bhk-elite',
    outlook: 'Landscaped Greens & Sports Courts',
    hasDuplexCrown: false,
    pos: [21.6, 16.4],
    rotY: 3.14,
  },
  {
    id: 'A',
    name: 'Tower A',
    floors: 28,
    wingType: 'h-wing',
    unitsPerFloor: 4,
    configurations: '3 BHK Elite (1,700), 3 BHK Deluxe (2,040)',
    availableSegments: ['3bhk-elite', '3bhk-deluxe'],
    defaultSegment: '3bhk-elite',
    outlook: 'Eastern Gardens & Sector 150 Avenue',
    hasDuplexCrown: false,
    pos: [28.4, 16.4],
    rotY: 3.14,
  },
];

export interface RoomNarrative {
  id: RoomId;
  label: string;
  eyebrow: string;
  titlePrefix: string;
  titleItalic: string;
  description: string;
  hotspotLabel: string;
  hotspotPos: [number, number, number];
  cameraOffset: [number, number, number];
  lookAtOffset: [number, number, number];
}

export interface FinishPalette {
  id: FinishId;
  name: string;
  swatchLeft: string;
  swatchRight: string;
  floorColor: string;
  wallColor: string;
  cabinetColor: string;
  stoneColor: string;
  sofaColor: string;
  rugColor: string;
  accentArtColor: string;
  woodTrimColor: string;
}

export const ROOM_NARRATIVES: RoomNarrative[] = [
  {
    id: 'overview',
    label: 'Overview',
    eyebrow: 'Full Plate Cutaway',
    titlePrefix: 'One long room ',
    titleItalic: 'of light',
    description:
      'Living, dining and kitchen flow straight onto a cantilevered private party deck overlooking Sector 150.',
    hotspotLabel: 'Overview',
    hotspotPos: [0, 1.4, 0],
    cameraOffset: [10.4, 8.2, 12.2],
    lookAtOffset: [-1.4, -0.1, 0.2],
  },
  {
    id: 'living',
    label: 'Living',
    eyebrow: 'Golf Frontage',
    titlePrefix: 'Sit above ',
    titleItalic: 'the greens',
    description:
      'Wall-to-wall glazing, oak joinery and uninterrupted views across Sector 150 greens.',
    hotspotLabel: 'Living',
    hotspotPos: [-2.2, 1.05, 0.9],
    cameraOffset: [2.2, 4.1, 7.6],
    lookAtOffset: [-1.8, 0.5, 0.6],
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    eyebrow: 'Culinary & Dining',
    titlePrefix: 'Stone, brass and ',
    titleItalic: 'a table for six',
    description:
      'Honed monolith island, modular cabinetry and warm pendant lighting beside the dining terrace.',
    hotspotLabel: 'Kitchen',
    hotspotPos: [2.05, 0.92, 0.15],
    cameraOffset: [2.0, 4.5, 6.9],
    lookAtOffset: [1.9, 0.55, 0.2],
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    eyebrow: 'Private Wing',
    titlePrefix: 'Quiet rooms ',
    titleItalic: 'at the back',
    description:
      'The master suite, dressing area and private bath sit away from the living and party deck zone.',
    hotspotLabel: 'Master suite',
    hotspotPos: [-2.3, 1.15, -2.5],
    cameraOffset: [-1.8, 5.2, 4.6],
    lookAtOffset: [-2.0, 0.4, -2.3],
  },
  {
    id: 'study',
    label: 'Study',
    eyebrow: 'Suite / Workspace',
    titlePrefix: 'Acoustic calm, ',
    titleItalic: 'crafted timber',
    description:
      'Guest bedroom, home-office alcove and lounge tailored for quiet indoor living.',
    hotspotLabel: 'Suite / Study',
    hotspotPos: [2.95, 1.38, -2.4],
    cameraOffset: [3.2, 4.8, 3.8],
    lookAtOffset: [2.2, 0.4, -2.3],
  },
  {
    id: 'balcony',
    label: 'Deck',
    eyebrow: 'Signature Outdoor Deck',
    titlePrefix: 'Private deck ',
    titleItalic: 'over the park',
    description:
      'A signature cantilevered outdoor deck built for twilight hosting above open landscaped greens.',
    hotspotLabel: 'Deck',
    hotspotPos: [-0.4, 0.9, 3.45],
    cameraOffset: [-4.6, 3.2, 8.6],
    lookAtOffset: [0, 0.5, 2.2],
  },
];

export const EXTRA_HOTSPOTS: { label: string; pos: [number, number, number]; targetRoom: RoomId }[] = [
  { label: 'Bath', pos: [0.0, 1.15, -2.6], targetRoom: 'bedroom' },
  { label: 'Dining', pos: [1.55, 0.72, 1.65], targetRoom: 'kitchen' },
];

export const FINISH_PALETTES: FinishPalette[] = [
  {
    id: 'slate-oak',
    name: 'Slate & Natural Oak',
    swatchLeft: '#647687',
    swatchRight: '#C48A5A',
    floorColor: '#8B6244',
    wallColor: '#EDE7DC',
    cabinetColor: '#2A2521',
    stoneColor: '#F3EFE8',
    sofaColor: '#485463',
    rugColor: '#DDD6C9',
    accentArtColor: '#C8482B',
    woodTrimColor: '#7D563B',
  },
  {
    id: 'sage-walnut',
    name: 'Canary Sage & Smoked Walnut',
    swatchLeft: '#3E5E4F',
    swatchRight: '#7A543E',
    floorColor: '#5C4030',
    wallColor: '#E7E3D9',
    cabinetColor: '#2C3B33',
    stoneColor: '#E5DFD3',
    sofaColor: '#405348',
    rugColor: '#CEC8B8',
    accentArtColor: '#B5633B',
    woodTrimColor: '#4B3427',
  },
  {
    id: 'obsidian-sand',
    name: 'Obsidian & Italian Marble',
    swatchLeft: '#20232B',
    swatchRight: '#D6CCB9',
    floorColor: '#A99278',
    wallColor: '#F2EDE4',
    cabinetColor: '#191B20',
    stoneColor: '#DFD6C5',
    sofaColor: '#2A2D36',
    rugColor: '#D6CEBF',
    accentArtColor: '#DF5332',
    woodTrimColor: '#362B23',
  },
];

export interface UnitTypeSpec {
  id: SegmentId;
  label: string;
  shortLabel: string;
  totalSqFt: string;
  baths: string;
  aspect: string;
  towers: string;
  primaryTower: TowerId;
  recommendedFloor: number;
  description: string;
}

export const UNIT_TYPES: UnitTypeSpec[] = [
  {
    id: '3bhk-elite',
    label: '3 BHK Elite',
    shortLabel: '3 BHK · 1,700',
    totalSqFt: '1,700',
    baths: '3',
    aspect: 'Central Greens',
    towers: 'Towers A, B, C',
    primaryTower: 'A',
    recommendedFloor: 15,
    description: 'Smartly proportioned 3-bedroom residence with wide balconies and 3 full baths.',
  },
  {
    id: '3bhk-deluxe',
    label: '3 BHK Deluxe',
    shortLabel: '3 BHK · 2,040',
    totalSqFt: '2,040',
    baths: '3',
    aspect: 'Garden & Park',
    towers: 'Towers A, B, C (Garden Wing)',
    primaryTower: 'C',
    recommendedFloor: 18,
    description: 'Garden-facing wing featuring expanded living area and deeper 290 sq ft decks.',
  },
  {
    id: '3bhk-luxury',
    label: '3 BHK Luxury',
    shortLabel: '3 BHK · 2,555',
    totalSqFt: '2,555',
    baths: '3.5',
    aspect: 'Golf Course',
    towers: 'Towers D, E, F, G, H, I',
    primaryTower: 'F',
    recommendedFloor: 19,
    description: '2-units-per-floor luxury residence with an oversized golf-facing party deck.',
  },
  {
    id: '4bhk-luxury',
    label: '4 BHK Luxury',
    shortLabel: '4 BHK · 3,355',
    totalSqFt: '3,355',
    baths: '4.5',
    aspect: 'Golf & Park',
    towers: 'Towers D, E, F, G, H, I',
    primaryTower: 'G',
    recommendedFloor: 21,
    description: 'Corner 4-bedroom sanctuary with family lounge, 4 suites and 500+ sq ft party deck.',
  },
  {
    id: 'duplex-penthouse',
    label: 'Duplex Penthouse',
    shortLabel: 'Penthouse · 6,100',
    totalSqFt: '6,100',
    baths: '5.5',
    aspect: '270° Golf Horizon',
    towers: 'Towers F & G (Levels 28–29)',
    primaryTower: 'F',
    recommendedFloor: 28,
    description: 'Two-level sky residence with double-height living, floating stair and 1,100+ sq ft terrace.',
  },
];

export interface NeighbouringSociety {
  id: string;
  name: string;
  developer: string;
  distance: string;
  direction: string;
  summary: string;
  towerCount: number;
  styleType: 'stepped-modern' | 'glass-grid' | 'resort-lowrise' | 'sandstone' | 'terracotta-sports' | 'urban-podium';
  pos: [number, number];
  labelPos: [number, number, number];
}

export const NEIGHBOURING_SOCIETIES: NeighbouringSociety[] = [
  {
    id: 'ace-parkway',
    name: 'ACE Parkway',
    developer: 'ACE Group · Plot SC-02/G',
    distance: '~4 min drive',
    direction: 'West · Sports City',
    summary: 'Ready-to-move luxury towers arranged around stepped landscaped greens and sports courts.',
    towerCount: 5,
    styleType: 'stepped-modern',
    pos: [-42, -8],
    labelPos: [-42, 16, -8],
  },
  {
    id: 'tata-eureka',
    name: 'Tata Eureka Park',
    developer: 'Tata Housing · Sector 150',
    distance: '~5 min drive',
    direction: 'North-West · Expressway Link',
    summary: 'Smart-home high-rise community featuring cool grey-and-white towers and expansive green courts.',
    towerCount: 6,
    styleType: 'glass-grid',
    pos: [-24, -46],
    labelPos: [-24, 15.5, -46],
  },
  {
    id: 'godrej-palm',
    name: 'Godrej Palm Retreat',
    developer: 'Godrej Properties · Sector 150',
    distance: '~6 min drive',
    direction: 'North-East · Beyond Golf Greens',
    summary: 'Resort-themed terraced low-rise and mid-rise residences surrounding palm lagoon pools.',
    towerCount: 5,
    styleType: 'resort-lowrise',
    pos: [46, -42],
    labelPos: [46, 10.5, -42],
  },
  {
    id: 'ats-pious',
    name: 'ATS Pious Orchards',
    developer: 'ATS Infrastructure · Sector 150',
    distance: '~5 min drive',
    direction: 'East · Green Boulevard',
    summary: 'Low-density warm sandstone residential cluster overlooking orchards and Yamuna green belts.',
    towerCount: 5,
    styleType: 'sandstone',
    pos: [52, 8],
    labelPos: [52, 16, 8],
  },
  {
    id: 'eldeco-greens',
    name: 'Eldeco Live By The Greens',
    developer: 'Eldeco Group · Sports City',
    distance: '~4 min drive',
    direction: 'South-West · Cricket Academy',
    summary: 'Sports-centric residential enclave situated beside the Sports City cricket academy oval.',
    towerCount: 4,
    styleType: 'terracotta-sports',
    pos: [-36, 36],
    labelPos: [-36, 14.5, 36],
  },
  {
    id: 'samridhi-luxuriya',
    name: 'Samridhi Luxuriya Avenue',
    developer: 'Samridhi Group · Sector 150',
    distance: '~6 min drive',
    direction: 'South-East · Sector Spine',
    summary: 'Established multi-tower residential community framed by perimeter gardens and wide avenues.',
    towerCount: 5,
    styleType: 'urban-podium',
    pos: [24, 46],
    labelPos: [24, 15, 46],
  },
];
