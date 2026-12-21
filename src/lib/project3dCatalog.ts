import type { Property } from './types';

export type SceneArchetype =
  | 'canary-flagship'
  | 'highrise-residential'
  | 'resort-lowrise-villas'
  | 'plotted-township'
  | 'agro-estate'
  | 'commercial-plaza'
  | 'logistics-warehouse';

export type EnvironmentBackdrop =
  | 'golf-park'
  | 'park-front'
  | 'cricket-academy'
  | 'yamuna-orchards'
  | 'expressway-metro'
  | 'jewar-airport'
  | 'ganga-riverfront'
  | 'shivalik-hills'
  | 'himalayan-ganga';

export type CutawayStyle =
  | 'apartment'
  | 'villa-resort'
  | 'plot-villa'
  | 'agro-pavilion'
  | 'office-retail'
  | 'warehouse-bay';

export type LayoutPattern =
  | 'crescent'
  | 'courtyard-ring'
  | 'twin-rows'
  | 'resort-lagoon'
  | 'iconic-cluster'
  | 'cricket-stadium-ring'
  | 'towers-and-villas'
  | 'township-grid'
  | 'slope-terraces'
  | 'podium-tower'
  | 'logistics-bays';

export type TowerArchStyle =
  | 'canary-fin'
  | 'glass-grid'
  | 'spanish-arches'
  | 'art-deco-stepped'
  | 'neo-classical'
  | 'sandstone'
  | 'terracotta-sports'
  | 'resort-terraced'
  | 'igbc-green'
  | 'sky-villa-classical'
  | 'himalayan-gable';

export interface Project3DProfile {
  archetype: SceneArchetype;
  backdrop: EnvironmentBackdrop;
  cutawayStyle: CutawayStyle;
  layoutPattern: LayoutPattern;
  towerStyle: TowerArchStyle;
  towerCount: number;
  floorsPerTower: number;
  accentColor: string;
  facadeColorEvening: string;
  facadeColorDaylight: string;
  featureAmenity: string;
  stageLabels: {
    skyline: string;
    twist: string;
    golf: string;
    surroundings: string;
    choose: string;
    interior: string;
  };
  twistNarrative: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
  };
  contextNarrative: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
  };
}

export const PROJECT_3D_PROFILES: Record<string, Project3DProfile> = {
  'prateek-canary-sector-150-noida': {
    archetype: 'canary-flagship',
    backdrop: 'golf-park',
    cutawayStyle: 'apartment',
    layoutPattern: 'crescent',
    towerStyle: 'canary-fin',
    towerCount: 9,
    floorsPerTower: 29,
    accentColor: '#DF5332',
    facadeColorEvening: '#1E2532',
    facadeColorDaylight: '#DCD7CE',
    featureAmenity: '9 Crescent Towers (A–I), Green-Roof Clubhouse & 9-Hole Golf',
    stageLabels: {
      skyline: '9 Towers',
      twist: 'Party Decks',
      golf: 'Golf View 3D',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Residence',
    },
    twistNarrative: {
      eyebrow: 'Signature Architecture',
      title: 'Staggered',
      highlight: 'party decks',
      description:
        'Twin-portal roof crowns, checkered side fins and staggered 9-ft decks over 87% open greens.',
    },
    contextNarrative: {
      eyebrow: 'Golf-Facing 3D Perspective',
      title: 'Unbroken',
      highlight: 'golf greens',
      description:
        'Looking northeast across the palm pool, linear green-roof clubhouse and Sector 150 golf course.',
    },
  },
  'tata-eureka-park-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'expressway-metro',
    cutawayStyle: 'apartment',
    layoutPattern: 'twin-rows',
    towerStyle: 'glass-grid',
    towerCount: 20,
    floorsPerTower: 25,
    accentColor: '#94A3B8',
    facadeColorEvening: '#1C232D',
    facadeColorDaylight: '#E6E8EB',
    featureAmenity: '20 Smart Towers (22–28F), 25,000 sq.ft Central Club & 20.74-Acre Parks',
    stageLabels: {
      skyline: 'Smart Towers',
      twist: '25k Club Hub',
      golf: 'Expy & Metro',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Smart Suite 3D',
    },
    twistNarrative: {
      eyebrow: '20.74 Acres • IGBC Gold',
      title: 'Minimalist',
      highlight: 'smart-grid towers',
      description:
        'Clean off-white and slate neutral towers framing the 25,000 sq.ft clubhouse and water court.',
    },
    contextNarrative: {
      eyebrow: 'Sector 150 Expressway',
      title: 'Smart-city',
      highlight: 'green belt',
      description:
        '70% open landscaped lawns looking out toward Noida Expressway and Aqua Metro.',
    },
  },
  'godrej-palm-retreat-sector-150-noida': {
    archetype: 'resort-lowrise-villas',
    backdrop: 'golf-park',
    cutawayStyle: 'villa-resort',
    layoutPattern: 'resort-lagoon',
    towerStyle: 'resort-terraced',
    towerCount: 8,
    floorsPerTower: 24,
    accentColor: '#2DD4BF',
    facadeColorEvening: '#24221E',
    facadeColorDaylight: '#EDE6DA',
    featureAmenity: 'Low-Rise Resort Wings + 26F Outer Towers around Cascading Lagoon',
    stageLabels: {
      skyline: 'Resort & Lagoon',
      twist: 'Cascading Falls',
      golf: 'Golf Horizon',
      surroundings: 'Neighbourhood',
      choose: 'Wing Select',
      interior: 'Resort 3D',
    },
    twistNarrative: {
      eyebrow: 'Godrej & ACE Joint Resort',
      title: 'Terraced wings',
      highlight: '& waterfall lagoon',
      description:
        'Horizontal low-rise resort blocks wrapping a tiered waterfall lagoon while outer high-rises frame the horizon.',
    },
    contextNarrative: {
      eyebrow: 'Tropical Resort Masterplan',
      title: 'Lagoon &',
      highlight: 'palm groves',
      description:
        'Wrap-around glass balconies overlooking sunlit water cascades, spa islands and Sector 150 greens.',
    },
  },
  'godrej-nest-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'golf-park',
    cutawayStyle: 'apartment',
    layoutPattern: 'iconic-cluster',
    towerStyle: 'igbc-green',
    towerCount: 10,
    floorsPerTower: 31,
    accentColor: '#10B981',
    facadeColorEvening: '#172320',
    facadeColorDaylight: '#E3EAE5',
    featureAmenity: '10 Towers + Soaring 31-Floor Iconic Tower D1 (70% Open Greens)',
    stageLabels: {
      skyline: '7 Towers + D1',
      twist: 'Iconic Tower D1',
      golf: '80% Greens',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Suite 3D',
    },
    twistNarrative: {
      eyebrow: 'Plot SC-02/HI • Landmark Core',
      title: 'Iconic',
      highlight: 'Tower D1 (31F)',
      description:
        'Towers A1–C1 open onto lush central greens anchored by the taller 31-storey Iconic Tower D1.',
    },
    contextNarrative: {
      eyebrow: '80% Vehicle-Lite Podium',
      title: 'Sports City',
      highlight: 'panorama',
      description:
        'Floor-to-ceiling fenestrations framing golf-adjacent greenery across 8.9 acres.',
    },
  },
  'ats-pious-hideaways-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'park-front',
    cutawayStyle: 'apartment',
    layoutPattern: 'courtyard-ring',
    towerStyle: 'spanish-arches',
    towerCount: 12,
    floorsPerTower: 31,
    accentColor: '#C8784A',
    facadeColorEvening: '#2C211A',
    facadeColorDaylight: '#E6D0B8',
    featureAmenity: '12 Hafeez Contractor Spanish-Arched Towers (G+31) on Central Greens',
    stageLabels: {
      skyline: '12 Spanish Towers',
      twist: 'Arched Arcades',
      golf: '40-Acre Park',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Residence 3D',
    },
    twistNarrative: {
      eyebrow: 'Arch. Hafeez Contractor',
      title: 'Royal Spanish',
      highlight: 'arches & stucco',
      description:
        '12 soaring towers dressed in arched ground colonnades, warm cornice rafters and terracotta trim.',
    },
    contextNarrative: {
      eyebrow: 'Plot SC-02/J&K Frontage',
      title: 'Shaheed Park',
      highlight: '40-acre greens',
      description:
        '2-units-per-floor corner layouts opening onto the 40-acre botanical park and Spanish clubhouse.',
    },
  },
  'ace-parkway-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'cricket-academy',
    cutawayStyle: 'apartment',
    layoutPattern: 'courtyard-ring',
    towerStyle: 'art-deco-stepped',
    towerCount: 11,
    floorsPerTower: 26,
    accentColor: '#D89B6C',
    facadeColorEvening: '#222630',
    facadeColorDaylight: '#E7DDD0',
    featureAmenity: '11 Art Deco G+26 Towers (Hafeez Contractor) + Gauri Khan Club',
    stageLabels: {
      skyline: '11 Art Deco',
      twist: 'Gauri Khan Club',
      golf: '42-Acre Park',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Art Deco 3D',
    },
    twistNarrative: {
      eyebrow: 'Hafeez Contractor • Gauri Khan',
      title: 'Art Deco',
      highlight: 'stepped crowns',
      description:
        '11 symmetrical Art Deco towers with fluted vertical piers wrapping the 51-amenity sunken sports club.',
    },
    contextNarrative: {
      eyebrow: 'Three-Side Open Plot',
      title: 'Parkway',
      highlight: '42-acre greens',
      description:
        'G+26 elevations overlooking the 42-acre Shaheed Bhagat Singh green belt and sports courts.',
    },
  },
  'eldeco-live-by-the-greens-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'cricket-academy',
    cutawayStyle: 'apartment',
    layoutPattern: 'cricket-stadium-ring',
    towerStyle: 'terracotta-sports',
    towerCount: 17,
    floorsPerTower: 22,
    accentColor: '#DF5332',
    facadeColorEvening: '#261D1B',
    facadeColorDaylight: '#E5DAD0',
    featureAmenity: '17 G+22 Towers Encircling Official Cricket Ground & 20-Acre Greens',
    stageLabels: {
      skyline: 'Stadium Ring',
      twist: 'Cricket Academy',
      golf: 'Pitch & Berms',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Home 3D',
    },
    twistNarrative: {
      eyebrow: '20 Acres • CricKingdom Academy',
      title: 'Central oval',
      highlight: 'cricket ground',
      description:
        'Residential wings angled directly onto the floodlit cricket stadium, sloped grass berms and tennis courts.',
    },
    contextNarrative: {
      eyebrow: 'Sports City Match Sightline',
      title: 'Direct turf',
      highlight: 'stadium view',
      description:
        'Wide balcony overhangs engineered for live stadium views from every apartment tier.',
    },
  },
  'ats-pristine-golf-villas-sector-150-noida': {
    archetype: 'resort-lowrise-villas',
    backdrop: 'golf-park',
    cutawayStyle: 'villa-resort',
    layoutPattern: 'towers-and-villas',
    towerStyle: 'neo-classical',
    towerCount: 17,
    floorsPerTower: 24,
    accentColor: '#D4B06A',
    facadeColorEvening: '#28211B',
    facadeColorDaylight: '#EAE0D2',
    featureAmenity: '17 Hafeez Contractor G+24 Towers + Independent 350–500 sq.yd Golf Villas (18 Acres)',
    stageLabels: {
      skyline: 'Towers & Villas',
      twist: 'Villa Enclave',
      golf: 'Fairway View',
      surroundings: 'Neighbourhood',
      choose: 'Villa Select',
      interior: 'Golf Villa 3D',
    },
    twistNarrative: {
      eyebrow: '350 & 500 sq.yd Independent Villas',
      title: '3-storey',
      highlight: 'Golf Villas',
      description:
        'G+2 contemporary stone-and-glass villas fronting serene golf water hazards beside G+24 towers.',
    },
    contextNarrative: {
      eyebrow: '18-Acre Low-Density Golf Belt',
      title: 'Fairway',
      highlight: '& green vistas',
      description:
        'Two-per-floor residences and private villa terraces overlooking rolling golf fairways.',
    },
  },
  'ats-le-grandiose-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'park-front',
    cutawayStyle: 'apartment',
    layoutPattern: 'twin-rows',
    towerStyle: 'sandstone',
    towerCount: 19,
    floorsPerTower: 26,
    accentColor: '#B89B72',
    facadeColorEvening: '#29221C',
    facadeColorDaylight: '#E8E0D4',
    featureAmenity: '20-Acre Symmetrical 19 ATS Towers (G+26) on Off-White & Cream Core Greens',
    stageLabels: {
      skyline: '12 ATS Towers',
      twist: 'Symmetrical Lawn',
      golf: '80% Open Park',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Residence 3D',
    },
    twistNarrative: {
      eyebrow: 'ATS Greens Signature Palette',
      title: 'Sober beige',
      highlight: '& central lawns',
      description:
        'Symmetrical off-white, cream and subtle grey G+26 towers flanking central water fountains and club.',
    },
    contextNarrative: {
      eyebrow: '20-Acre Low-Density Campus',
      title: 'Unobstructed',
      highlight: 'garden spine',
      description:
        '80% landscaped surface keeping internal driveways green and pedestrian-safe.',
    },
  },
  'ats-pious-orchards-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'yamuna-orchards',
    cutawayStyle: 'apartment',
    layoutPattern: 'twin-rows',
    towerStyle: 'spanish-arches',
    towerCount: 10,
    floorsPerTower: 32,
    accentColor: '#D99B58',
    facadeColorEvening: '#2B211A',
    facadeColorDaylight: '#E7D1B7',
    featureAmenity: '10 Spanish-Arched Towers (G+32) amidst Fruit Orchards & Yamuna Belt',
    stageLabels: {
      skyline: '10 Towers (32F)',
      twist: 'Fruit Orchards',
      golf: 'Yamuna Horizon',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: '3.5/5 BHK 3D',
    },
    twistNarrative: {
      eyebrow: '9.3 Acres • 2 Units Per Floor',
      title: 'Spanish arches',
      highlight: '& fruit orchards',
      description:
        'Ten G+32 towers crowned with Mediterranean arches overlooking lush orchards and herb gardens.',
    },
    contextNarrative: {
      eyebrow: 'Yamuna Riverfront Belt',
      title: 'Green belt',
      highlight: 'orchard views',
      description:
        'Expansive 3.5 & 5 BHK balconies opening east toward orchards and the Yamuna biodiversity reserve.',
    },
  },
  'ace-golfshire-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'golf-park',
    cutawayStyle: 'apartment',
    layoutPattern: 'crescent',
    towerStyle: 'neo-classical',
    towerCount: 5,
    floorsPerTower: 22,
    accentColor: '#8FB8D8',
    facadeColorEvening: '#1F242D',
    facadeColorDaylight: '#EAE3D6',
    featureAmenity: '5 Neo-Classical Hafeez Contractor Towers (G+22) on Sanju Bose Greens',
    stageLabels: {
      skyline: '5 Neo-Classical',
      twist: 'Towers 4 & 5',
      golf: 'Golf Fairway',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Penthouse 3D',
    },
    twistNarrative: {
      eyebrow: 'Hafeez Contractor • Sanju Bose',
      title: 'Neo-classical',
      highlight: 'pediment crowns',
      description:
        'Five completed G+22 towers with grand cornice columns and themed rooftop penthouses.',
    },
    contextNarrative: {
      eyebrow: '75 Units/Acre Ready Precinct',
      title: 'Sanju Bose',
      highlight: 'golf gardens',
      description:
        'Tree-lined boulevards and tranquil water bodies overlooking Sector 150 fairways.',
    },
  },
  'godrej-nurture-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'park-front',
    cutawayStyle: 'apartment',
    layoutPattern: 'courtyard-ring',
    towerStyle: 'igbc-green',
    towerCount: 5,
    floorsPerTower: 31,
    accentColor: '#34D399',
    facadeColorEvening: '#172320',
    facadeColorDaylight: '#DEE7E1',
    featureAmenity: '5 G+31 Mivan Towers on 6.51-Acre Traffic-Free Child Learning Podium',
    stageLabels: {
      skyline: '5 Towers',
      twist: 'Vehicle-Free Deck',
      golf: '80% Play Greens',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Suite 3D',
    },
    twistNarrative: {
      eyebrow: '6.5 Acres • Elevated Podium',
      title: 'Car-free',
      highlight: 'nurture podium',
      description:
        'Five three-side-open towers bridged over a central academy plaza, play lawn and pool.',
    },
    contextNarrative: {
      eyebrow: 'Child-Centric Masterplan',
      title: '80% open',
      highlight: 'play sanctuary',
      description:
        'Sunlight-maximized elevations opening onto landscaped learning gardens and sports tracks.',
    },
  },
  'samridhi-luxuriya-avenue-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'cricket-academy',
    cutawayStyle: 'apartment',
    layoutPattern: 'twin-rows',
    towerStyle: 'igbc-green',
    towerCount: 12,
    floorsPerTower: 21,
    accentColor: '#4ADE80',
    facadeColorEvening: '#1D242B',
    facadeColorDaylight: '#DFE4E8',
    featureAmenity: '12 IGBC Green Mivan Towers (21F, Riddhi & Siddhi Wings) on 45m Road Frontage',
    stageLabels: {
      skyline: '8 Mivan Towers',
      twist: 'Palm Avenue',
      golf: 'Green Corridor',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Residence 3D',
    },
    twistNarrative: {
      eyebrow: 'Monolithic Mivan • IGBC Green',
      title: 'Cantilevered',
      highlight: 'Riddhi & Siddhi',
      description:
        'Monolithic concrete towers with wide curved balconies overlooking central palm avenues and solar deck.',
    },
    contextNarrative: {
      eyebrow: '10-Acre Sector 150 Parcel',
      title: 'Corner open',
      highlight: 'clubhouse lawn',
      description:
        'Spacious tower spacing beside neighbouring Eldeco cricket greens and amphitheater gardens.',
    },
  },
  'samridhi-daksh-avenue-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'golf-park',
    cutawayStyle: 'apartment',
    layoutPattern: 'courtyard-ring',
    towerStyle: 'art-deco-stepped',
    towerCount: 7,
    floorsPerTower: 22,
    accentColor: '#F59E0B',
    facadeColorEvening: '#1E232D',
    facadeColorDaylight: '#E4E0D8',
    featureAmenity: '7 Towers (A–G, G+22) Crowned with Penthouse Roof Gardens (85% Open)',
    stageLabels: {
      skyline: '7 Towers (A–G)',
      twist: 'Fin Crowns',
      golf: '85% Tropical Green',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Residence 3D',
    },
    twistNarrative: {
      eyebrow: '455 Units • Towers A through G',
      title: 'Architectural fins',
      highlight: '& sky gardens',
      description:
        'Seven G+22 towers topped with vertical structural fins and 5 BHK penthouse roof terraces.',
    },
    contextNarrative: {
      eyebrow: '8 Acres • 85% Open Tropical Plot',
      title: '3-Side Open',
      highlight: 'golf vista',
      description:
        'Generously spaced three-side-open floorplates overlooking central tropical gardens.',
    },
  },
  'mahagun-meadows-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'golf-park',
    cutawayStyle: 'apartment',
    layoutPattern: 'towers-and-villas',
    towerStyle: 'sky-villa-classical',
    towerCount: 6,
    floorsPerTower: 28,
    accentColor: '#84CC16',
    facadeColorEvening: '#1F2620',
    facadeColorDaylight: '#E5DFD2',
    featureAmenity: 'Hafeez Contractor Roman Towers + Plunge-Pool Sky Villas (Sanju Bose)',
    stageLabels: {
      skyline: 'Meadows & Villas',
      twist: 'Plunge Sky Villas',
      golf: 'Golf Spine',
      surroundings: 'Neighbourhood',
      choose: 'Tower Select',
      interior: 'Sky Villa 3D',
    },
    twistNarrative: {
      eyebrow: 'Hafeez Contractor • IGBC Gold',
      title: 'Roman towers',
      highlight: '& sky villas',
      description:
        'Classical grand-proportion towers paired with private plunge-pool Sky Villas along a green spine.',
    },
    contextNarrative: {
      eyebrow: 'Sanju Bose Landscape Spine',
      title: 'Summer & winter',
      highlight: 'golf greens',
      description:
        'Golf-centric neighborhood views framed by sculptural water features and woodland trails.',
    },
  },
  'max-antara-wellness-sector-150-noida': {
    archetype: 'highrise-residential',
    backdrop: 'park-front',
    cutawayStyle: 'apartment',
    layoutPattern: 'courtyard-ring',
    towerStyle: 'stepped-modern' as unknown as TowerArchStyle,
    towerCount: 4,
    floorsPerTower: 28,
    accentColor: '#EAB308',
    facadeColorEvening: '#262420',
    facadeColorDaylight: '#EFEAE0',
    featureAmenity: '4 Towering Wellness Wings (G+28) Linked by Therapeutic Courtyard',
    stageLabels: {
      skyline: '4 Wings (G+28)',
      twist: 'Wellness Court',
      golf: 'Park Perimeter',
      surroundings: 'Neighbourhood',
      choose: 'Suite Select',
      interior: 'Sanctuary 3D',
    },
    twistNarrative: {
      eyebrow: 'Max Group • Senior Sanctuary',
      title: 'Ergonomic',
      highlight: 'healing courtyard',
      description:
        'Four G+28 wings anchored around reflexology gardens, heated wellness pool and clinical clubhouse.',
    },
    contextNarrative: {
      eyebrow: '75% Car-Free Botanical Ring',
      title: 'Tranquil',
      highlight: 'park horizon',
      description:
        'Deep shaded balconies overlooking quiet walking promenades and Sector 150 green belt.',
    },
  },
  'maxpine-skyline-aero-homes-jattari-jewar': {
    archetype: 'plotted-township',
    backdrop: 'jewar-airport',
    cutawayStyle: 'plot-villa',
    layoutPattern: 'township-grid',
    towerStyle: 'art-deco-stepped',
    towerCount: 16,
    floorsPerTower: 2,
    accentColor: '#10B981',
    facadeColorEvening: '#1E2A25',
    facadeColorDaylight: '#E4DFD3',
    featureAmenity: '50-Acre Gated NH-334D Township · Grand Security Gate, Club & Pool',
    stageLabels: {
      skyline: '50-Acre Grid',
      twist: 'Gate & Club',
      golf: 'Jewar Airport',
      surroundings: 'NH-334D Belt',
      choose: 'Plot Select',
      interior: 'Plot & Villa 3D',
    },
    twistNarrative: {
      eyebrow: '50 Acres • 1,291 Plots • Boom-Barrier Gate',
      title: 'Monumental',
      highlight: 'entry & avenues',
      description:
        'Walled township with guard-post entry gate, wide bitumen avenues, central club & swimming pool.',
    },
    contextNarrative: {
      eyebrow: 'Noida International Airport Belt',
      title: 'Jewar Cargo',
      highlight: '& Expy Axis',
      description:
        'Aligarh–Palwal Rd (NH-334D) frontage looking toward Jewar Airport terminal and Yamuna Expressway.',
    },
  },
  'anugrah-homes-jattari-jewar-plots': {
    archetype: 'plotted-township',
    backdrop: 'jewar-airport',
    cutawayStyle: 'plot-villa',
    layoutPattern: 'township-grid',
    towerStyle: 'sandstone',
    towerCount: 16,
    floorsPerTower: 2,
    accentColor: '#D9B664',
    facadeColorEvening: '#26211B',
    facadeColorDaylight: '#E8DEC8',
    featureAmenity: 'Grand Entry Arch, Musical Fountain Park, Front Retail & 100–500 sq.yd Plots',
    stageLabels: {
      skyline: 'Township Grid',
      twist: 'Fountain & Arch',
      golf: 'Jewar Axis',
      surroundings: 'Corridor 3D',
      choose: 'Plot Select',
      interior: 'Plot & Villa 3D',
    },
    twistNarrative: {
      eyebrow: 'Jattari-Jewar Grid Masterplan',
      title: 'Musical fountain',
      highlight: '& grand arch',
      description:
        'Walled Vastu grid featuring monumental security gatehouse, front convenience shops and central parks.',
    },
    contextNarrative: {
      eyebrow: '10–20 Mins to Jewar Airport',
      title: 'Film City',
      highlight: '& Aviation Hub',
      description:
        'Direct NH-334D alignment beside Maxpine Skyline Aero Homes and YEIDA logistics zone.',
    },
  },
  'nandini-greens-garhmukteshwar-plots': {
    archetype: 'plotted-township',
    backdrop: 'ganga-riverfront',
    cutawayStyle: 'plot-villa',
    layoutPattern: 'township-grid',
    towerStyle: 'igbc-green',
    towerCount: 16,
    floorsPerTower: 2,
    accentColor: '#34D399',
    facadeColorEvening: '#1B2822',
    facadeColorDaylight: '#E3DFD3',
    featureAmenity: '200-Bigha NH-9 Township · Guarded Gatehouse, Yoga Park & Farmhouse Plots',
    stageLabels: {
      skyline: '200-Bigha 3D',
      twist: 'Yoga & Club',
      golf: 'Brijghat Ganga',
      surroundings: 'NH-9 Corridor',
      choose: 'Plot Select',
      interior: 'Farmhouse 3D',
    },
    twistNarrative: {
      eyebrow: 'Village Kudeni • 800m off NH-9',
      title: 'Stylized gate',
      highlight: '& yoga greens',
      description:
        '250 to 1,000 sq.yd villa & farmhouse blocks with entrance retail strip, clubhouse, pool & yoga lawn.',
    },
    contextNarrative: {
      eyebrow: 'NH-9 & Ganga Expressway',
      title: 'Brijghat',
      highlight: 'Ganga corridor',
      description:
        'Open highway-connected greenery stretching toward the sacred Ganga riverfront.',
    },
  },
  'sector-145-noida-sez-residential-commercial-plots': {
    archetype: 'plotted-township',
    backdrop: 'expressway-metro',
    cutawayStyle: 'plot-villa',
    layoutPattern: 'township-grid',
    towerStyle: 'glass-grid',
    towerCount: 14,
    floorsPerTower: 4,
    accentColor: '#38BDF8',
    facadeColorEvening: '#1B2330',
    facadeColorDaylight: '#D3DBE4',
    featureAmenity: 'Noida Authority B+4 Grid beside Aqua Line Station & Oxygen Glass SEZ',
    stageLabels: {
      skyline: 'Authority Grid',
      twist: 'B+4 Corners',
      golf: 'Aqua Metro & SEZ',
      surroundings: 'Sector 145 3D',
      choose: 'Plot Select',
      interior: 'B+4 Floor 3D',
    },
    twistNarrative: {
      eyebrow: '60–300 sq.mtr Authority Mixed-Use',
      title: 'Orthogonal',
      highlight: 'B+4 street blocks',
      description:
        'Wide Noida Authority grid roads featuring corner B+4 residential/retail plots steps from Metro.',
    },
    contextNarrative: {
      eyebrow: 'Sector 145 Aqua Metro Station',
      title: 'Oxygen SEZ',
      highlight: '& FNG Link',
      description:
        'Directly overlooked by elevated Aqua Line trains and champagne-silver ACP SEZ IT towers.',
    },
  },
  'dehradun-rajpur-foothills-plots': {
    archetype: 'plotted-township',
    backdrop: 'shivalik-hills',
    cutawayStyle: 'plot-villa',
    layoutPattern: 'slope-terraces',
    towerStyle: 'himalayan-gable',
    towerCount: 12,
    floorsPerTower: 2,
    accentColor: '#E6CA82',
    facadeColorEvening: '#26211B',
    facadeColorDaylight: '#E7DED0',
    featureAmenity: 'Contour-Terraced Hillside Plots, Slate Retaining Walls & Pitched Villas',
    stageLabels: {
      skyline: 'Hill Terraces',
      twist: 'Mountain Villas',
      golf: 'Shivalik Ridge',
      surroundings: 'Rajpur Belt',
      choose: 'Plot Select',
      interior: 'Hill Villa 3D',
    },
    twistNarrative: {
      eyebrow: 'Shivalik Contour Masterplan',
      title: 'Terraced slate',
      highlight: '& gable villas',
      description:
        'Multi-tier contour steps retained in grey Dehradun stone supporting pitched-roof mountain villas.',
    },
    contextNarrative: {
      eyebrow: 'Mussoorie Foothill Vista',
      title: 'North-facing',
      highlight: 'valley views',
      description:
        'Sweeping ridge views across pine groves and stacked mountain horizons along Rajpur Road.',
    },
  },
  'sector-144-noida-expressway-commercial': {
    archetype: 'commercial-plaza',
    backdrop: 'expressway-metro',
    cutawayStyle: 'office-retail',
    layoutPattern: 'podium-tower',
    towerStyle: 'glass-grid',
    towerCount: 4,
    floorsPerTower: 16,
    accentColor: '#38BDF8',
    facadeColorEvening: '#152232',
    facadeColorDaylight: '#CFD9E3',
    featureAmenity: 'Champagne-Silver ACP Glass IT Campus (Oxygen-Style) & High-Street',
    stageLabels: {
      skyline: 'IT SEZ Towers',
      twist: 'Retail Piazza',
      golf: 'Expy & Metro',
      surroundings: 'Sec 144 Hub',
      choose: 'Floor Select',
      interior: 'Office / Retail 3D',
    },
    twistNarrative: {
      eyebrow: 'LEED Gold IT & High-Street Hub',
      title: 'Glass towers',
      highlight: '& silver ribs',
      description:
        'Champagne-silver ACP framed glass IT blocks flanking a central landscaped F&B high-street plaza.',
    },
    contextNarrative: {
      eyebrow: '25,000+ SEZ Tech Professionals',
      title: 'Expressway',
      highlight: '& Aqua Line',
      description:
        'Fronting the 6-lane Noida Expressway beside Sector 144 Metro and Embassy Oxygen Park.',
    },
  },
  'rishikesh-ganga-valley-wellness-residences': {
    archetype: 'highrise-residential',
    backdrop: 'himalayan-ganga',
    cutawayStyle: 'villa-resort',
    layoutPattern: 'slope-terraces',
    towerStyle: 'himalayan-gable',
    towerCount: 5,
    floorsPerTower: 6,
    accentColor: '#2DD4BF',
    facadeColorEvening: '#24221D',
    facadeColorDaylight: '#ECE6DC',
    featureAmenity: 'Stepped Stone & Cedar Gable Suites over Ganga & Bajrang Setu',
    stageLabels: {
      skyline: 'Valley Suites',
      twist: 'Stone & Cedar',
      golf: 'Ganga Setu',
      surroundings: 'Tapovan 3D',
      choose: 'Suite Select',
      interior: 'Duplex 3D',
    },
    twistNarrative: {
      eyebrow: 'Tapovan Himalayan Design',
      title: 'Stacked stone',
      highlight: '& sloped gables',
      description:
        'Stepped riverside hospitality blocks with traditional pitched roofs, cedar balconies and yoga decks.',
    },
    contextNarrative: {
      eyebrow: 'Sacred Ganga Riverfront',
      title: 'River bend',
      highlight: '& suspension bridge',
      description:
        'Terraced views overlooking forested foothills, swirling emerald Ganga and Bajrang Setu cables.',
    },
  },
  'jim-corbett-managed-agro-eco-estates': {
    archetype: 'agro-estate',
    backdrop: 'shivalik-hills',
    cutawayStyle: 'agro-pavilion',
    layoutPattern: 'township-grid',
    towerStyle: 'himalayan-gable',
    towerCount: 12,
    floorsPerTower: 2,
    accentColor: '#22C55E',
    facadeColorEvening: '#20261C',
    facadeColorDaylight: '#D9DEC9',
    featureAmenity: 'Mango/Litchi Orchards, River Irrigation, Solar Grid & Eco-Glamping',
    stageLabels: {
      skyline: 'Orchards 3D',
      twist: 'Eco Cottages',
      golf: 'Corbett Forest',
      surroundings: 'Dhikuli Belt',
      choose: 'Estate Select',
      interior: 'Eco-Villa 3D',
    },
    twistNarrative: {
      eyebrow: 'Dhikuli Agro & Eco Desk',
      title: 'Solar & timber',
      highlight: 'orchard cottages',
      description:
        'Organic fruit-tree estate parcels fed by stone irrigation channels with pitched eco-glamping cottages.',
    },
    contextNarrative: {
      eyebrow: 'Kumaon Woodland Reserve',
      title: 'Forest',
      highlight: '& foothill edge',
      description:
        'Surrounded by Bijrani forest canopies and clean all-season agricultural water streams.',
    },
  },
  'dehradun-commercial-hospitality-plaza': {
    archetype: 'commercial-plaza',
    backdrop: 'shivalik-hills',
    cutawayStyle: 'office-retail',
    layoutPattern: 'podium-tower',
    towerStyle: 'himalayan-gable',
    towerCount: 3,
    floorsPerTower: 5,
    accentColor: '#E6CA82',
    facadeColorEvening: '#23201D',
    facadeColorDaylight: '#EAE3D8',
    featureAmenity: 'Rajpur Road High-Street Stone & Glass Showrooms + Café Piazza',
    stageLabels: {
      skyline: 'Rajpur Retail',
      twist: 'Showroom Arcade',
      golf: 'Shivalik Strip',
      surroundings: 'Jakhan 3D',
      choose: 'Store Select',
      interior: 'Showroom 3D',
    },
    twistNarrative: {
      eyebrow: '8.2% Triple-Net High-Street',
      title: 'Hill-modern',
      highlight: 'retail piazza',
      description:
        'Double-height illuminated showroom bays accented with grey stone piers, timber louvers and pitched gables.',
    },
    contextNarrative: {
      eyebrow: 'Jakhan — Pacific Mall Axis',
      title: 'Foothill',
      highlight: 'high-street',
      description:
        'Anchored on Dehradun’s busiest retail avenue with Shivalik peaks framing the northern horizon.',
    },
  },
  'jewar-yamuna-expressway-logistics-park': {
    archetype: 'logistics-warehouse',
    backdrop: 'jewar-airport',
    cutawayStyle: 'warehouse-bay',
    layoutPattern: 'logistics-bays',
    towerStyle: 'glass-grid',
    towerCount: 4,
    floorsPerTower: 2,
    accentColor: '#F59E0B',
    facadeColorEvening: '#1E232B',
    facadeColorDaylight: '#D3D9E0',
    featureAmenity: '40ft Clear-Height PEB Bays, Dock Shelters, PV Solar & Cargo Trucks',
    stageLabels: {
      skyline: 'PEB Logistics',
      twist: 'Docks & Solar',
      golf: 'Airport Cargo',
      surroundings: 'YEIDA Corridor',
      choose: 'Bay Select',
      interior: 'FM2 Bay 3D',
    },
    twistNarrative: {
      eyebrow: 'FM2 Laser-Screed • 9.2% Yield',
      title: 'PEB clear-span',
      highlight: '& dock levelers',
      description:
        'Monumental 40ft-clear industrial boxes with dock shelters, polycarbonate skylights, 18-wheelers & solar.',
    },
    contextNarrative: {
      eyebrow: 'Noida Int’l Airport Air-Cargo Loop',
      title: 'Jewar terminal',
      highlight: '& EV fleet bay',
      description:
        'Minutes from Noida International Airport runways and Film City Sector 21 on Yamuna Expressway.',
    },
  },
};

// Fix type alias compat for max-antara above cleanly without casting workaround
PROJECT_3D_PROFILES['max-antara-wellness-sector-150-noida'].towerStyle = 'igbc-green';

export function getProject3DProfile(property: Property): Project3DProfile {
  const exact = PROJECT_3D_PROFILES[property.slug];
  if (exact) return exact;

  if (property.assetClass === 'Plot') {
    return PROJECT_3D_PROFILES['maxpine-skyline-aero-homes-jattari-jewar'];
  }
  if (property.assetClass === 'Commercial') {
    return PROJECT_3D_PROFILES['sector-144-noida-expressway-commercial'];
  }
  if (property.assetClass === 'Warehouse') {
    return PROJECT_3D_PROFILES['jewar-yamuna-expressway-logistics-park'];
  }
  if (property.assetClass === 'Agriculture Land') {
    return PROJECT_3D_PROFILES['jim-corbett-managed-agro-eco-estates'];
  }
  return PROJECT_3D_PROFILES['tata-eureka-park-sector-150-noida'];
}
