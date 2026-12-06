export type PageId =
  | 'home'
  | 'rentals'
  | 'how-it-works'
  | 'packages'
  | 'about'
  | 'faq';

export type EquipmentOption =
  | 'Banquet & Event Chairs'
  | 'Heavy-Duty Canopies'
  | 'Event Tables'
  | 'Soundproof Generator';

export type DeliveryAreaOption =
  | 'Aduwawa'
  | 'GRA'
  | 'Ugbowo'
  | 'Sapele Road'
  | 'Airport Road'
  | 'Ikpoba Hill'
  | 'Ekehuan Road'
  | 'Other Benin City Area';

export interface VerifiedCountChecklist {
  deliveryChecks: string[];
  returnChecks: string[];
  damageTrackingRule: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  categoryLabel: string;
  description: string;
  buttonLabel: string;
  imageSrc: string;
  fallbackImageSrc: string;
  imageAlt: string;
  preselectEquipment: EquipmentOption[];
  details: string[];
  verifiedChecklist: VerifiedCountChecklist;
}

export interface BookingStep {
  number: string;
  title: string;
  description: string;
}

export interface TrustPillar {
  title: string;
  description: string;
}

export interface ServiceAreaItem {
  name: string;
  label: string;
  formArea: DeliveryAreaOption;
  badge?: string;
  note: string;
  canopyClearance: string;
  generatorPlacement: string;
  venueAccess: string;
}

export type EventTypeOption =
  | 'Wedding Reception'
  | 'Burial / Thanksgiving'
  | 'Church Programme'
  | 'Birthday / Private Party'
  | 'Corporate Event';

export interface EventTypeConfig {
  id: EventTypeOption;
  shortLabel: string;
  chairStyleNote: string;
  guestsPerTable: number;
  guestsPerCanopy: number;
  chairBufferRatio: number;
  powerMultiplier: number;
}

export interface EquipmentEstimate {
  eventType: EventTypeOption;
  guestCount: number;
  guestDisplay: string;
  chairs: number;
  chairStyleNote: string;
  canopies: number;
  tables: number;
  generatorCapacity: string;
  generatorNote: string;
  recommendedEquipment: EquipmentOption[];
  formattedNotes: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const EVENT_TYPE_CONFIGS: EventTypeConfig[] = [
  {
    id: 'Wedding Reception',
    shortLabel: 'Wedding Reception',
    chairStyleNote: 'Sash-free champagne-gold Chiavari banquet chairs with seat cushions',
    guestsPerTable: 8,
    guestsPerCanopy: 45,
    chairBufferRatio: 1.08,
    powerMultiplier: 1.15,
  },
  {
    id: 'Burial / Thanksgiving',
    shortLabel: 'Burial / Thanksgiving',
    chairStyleNote: 'Mix of champagne-gold Chiavari seating & sturdy plastic chairs',
    guestsPerTable: 10,
    guestsPerCanopy: 50,
    chairBufferRatio: 1.1,
    powerMultiplier: 1.0,
  },
  {
    id: 'Church Programme',
    shortLabel: 'Church Programme',
    chairStyleNote: 'Durable event plastic chairs with front-row banquet seats',
    guestsPerTable: 12,
    guestsPerCanopy: 55,
    chairBufferRatio: 1.05,
    powerMultiplier: 1.1,
  },
  {
    id: 'Birthday / Private Party',
    shortLabel: 'Birthday / Private Party',
    chairStyleNote: 'Chiavari banquet chairs or spotless plastic seating',
    guestsPerTable: 8,
    guestsPerCanopy: 45,
    chairBufferRatio: 1.05,
    powerMultiplier: 1.0,
  },
  {
    id: 'Corporate Event',
    shortLabel: 'Corporate Event',
    chairStyleNote: 'Uniform Chiavari banquet seating for formal layout',
    guestsPerTable: 8,
    guestsPerCanopy: 40,
    chairBufferRatio: 1.05,
    powerMultiplier: 1.2,
  },
];

export const GUEST_PRESETS = [
  { value: 50, label: '50' },
  { value: 100, label: '100' },
  { value: 250, label: '250' },
  { value: 500, label: '500' },
  { value: 1000, label: '1,000+' },
] as const;

export function calculateEquipmentEstimate(
  eventType: EventTypeOption,
  guestCount: number
): EquipmentEstimate {
  const config =
    EVENT_TYPE_CONFIGS.find((item) => item.id === eventType) ?? EVENT_TYPE_CONFIGS[0];

  const safeGuests = Math.max(50, Math.min(1200, guestCount));
  const chairs = Math.ceil((safeGuests * config.chairBufferRatio) / 10) * 10;
  const canopies = Math.max(1, Math.ceil(safeGuests / config.guestsPerCanopy));
  const tables = Math.max(4, Math.ceil(safeGuests / config.guestsPerTable));

  const effectivePowerLoad = safeGuests * config.powerMultiplier;
  let generatorCapacity = '20 kVA Soundproof';
  let generatorNote = 'Covers event lighting, PA speakers & cooling fans';

  if (effectivePowerLoad > 900) {
    generatorCapacity = '100 kVA+ Heavy-Duty Soundproof';
    generatorNote = 'Sized for full concert audio, stage lighting & marquee cooling';
  } else if (effectivePowerLoad > 520) {
    generatorCapacity = '60–80 kVA Soundproof';
    generatorNote = 'Reliable load capacity for live band, DJ & multi-canopy lighting';
  } else if (effectivePowerLoad > 260) {
    generatorCapacity = '40–50 kVA Soundproof';
    generatorNote = 'Balanced silent power for reception sound, lighting & catering chillers';
  } else if (effectivePowerLoad > 120) {
    generatorCapacity = '30 kVA Soundproof';
    generatorNote = 'Ideal low-noise backup for mid-sized Benin City receptions';
  }

  const guestDisplay =
    safeGuests >= 1000 ? `${safeGuests.toLocaleString()}+` : safeGuests.toLocaleString();

  const formattedNotes = [
    `Estimated for: ${eventType} (${guestDisplay} guests)`,
    `- Banquet / Event Chairs: ~${chairs.toLocaleString()} (${config.chairStyleNote})`,
    `- Heavy-Duty Canopies: ~${canopies} unit${canopies > 1 ? 's' : ''}`,
    `- Event Tables: ~${tables} table${tables > 1 ? 's' : ''}`,
    `- Soundproof Generator: ${generatorCapacity}`,
    `Please confirm final quantities and provide a quote.`,
  ].join('\n');

  return {
    eventType,
    guestCount: safeGuests,
    guestDisplay,
    chairs,
    chairStyleNote: config.chairStyleNote,
    canopies,
    tables,
    generatorCapacity,
    generatorNote,
    recommendedEquipment: [
      'Banquet & Event Chairs',
      'Heavy-Duty Canopies',
      'Event Tables',
      'Soundproof Generator',
    ],
    formattedNotes,
  };
}

export const MEDIA_ASSETS = {
  logo: '/logo.png',
  logoFallback: '/assets/aistudio/logo_8f0c2bc9.png',
  heroVideo: '/hero-video.mp4',
  heroPoster: '/hero-poster.jpg',
  heroPosterFallback: '/assets/aistudio/hero-poster_90cb3e21.jpg',
  chairs: '/chairs.jpg',
  chairsFallback: '/assets/aistudio/chairs_aa06d205.jpg',
  canopies: '/canopies.jpg',
  canopiesFallback: '/assets/aistudio/canopies_94c33e35.jpg',
  tables: '/tables.jpg',
  tablesFallback: '/assets/aistudio/tables_c6fde629.jpg',
  generators: '/generators.jpg',
  generatorsFallback: '/assets/aistudio/generators_10ea8c5d.jpg',
} as const;

export const EQUIPMENT_OPTIONS: EquipmentOption[] = [
  'Banquet & Event Chairs',
  'Heavy-Duty Canopies',
  'Event Tables',
  'Soundproof Generator',
];

export const DELIVERY_AREA_OPTIONS: DeliveryAreaOption[] = [
  'Aduwawa',
  'GRA',
  'Ugbowo',
  'Sapele Road',
  'Airport Road',
  'Ikpoba Hill',
  'Ekehuan Road',
  'Other Benin City Area',
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'chairs',
    index: '01',
    title: 'Banquet & Event Chairs',
    shortTitle: 'Chairs',
    categoryLabel: 'Guest Seating',
    description:
      'Sturdy, washed plastic chairs and sash-free champagne-gold Chiavari banquet chairs with seat cushions for weddings, church programmes, and receptions.',
    buttonLabel: 'Request Chairs',
    imageSrc: MEDIA_ASSETS.chairs,
    fallbackImageSrc: MEDIA_ASSETS.chairsFallback,
    imageAlt:
      'Rows of clean sash-free champagne-gold Chiavari banquet chairs with white seat cushions arranged outdoors in Benin City',
    preselectEquipment: ['Banquet & Event Chairs'],
    details: [
      'Sash-free champagne-gold Chiavari chairs',
      'Durable washed event plastic chairs',
      'Verified Count logged on delivery & pickup',
    ],
    verifiedChecklist: {
      deliveryChecks: [
        'Count total stacked chairs and cushions at Aduwawa yard before loading',
        'Verify clean frame condition and tie-on cushion count on arrival with client',
        'Confirm exact chair count signed on the Verified Count slip upon drop-off',
      ],
      returnChecks: [
        'Count every stacked chair and cushion during venue pickup before truck departure',
        'Check for cracked frames, bent legs, or missing seat cushions',
        'Log any missing or damaged units on the return Verified Count sheet',
      ],
      damageTrackingRule:
        'Any missing or damaged chairs or cushions are documented directly during the return Verified Count check with the venue contact.',
    },
  },
  {
    id: 'canopies',
    index: '02',
    title: 'Heavy-Duty Canopies',
    shortTitle: 'Canopies',
    categoryLabel: 'Outdoor Shelter',
    description:
      'High-peak white heavy-duty event canopies anchored securely for sun and rain protection across compounds, lawns, and open fields.',
    buttonLabel: 'Request Canopies',
    imageSrc: MEDIA_ASSETS.canopies,
    fallbackImageSrc: MEDIA_ASSETS.canopiesFallback,
    imageAlt:
      'Crisp white high-peak heavy-duty event canopies pitched cleanly over a green outdoor lawn in Benin City',
    preselectEquipment: ['Heavy-Duty Canopies'],
    details: [
      'High-peak weather-shielding white roofs',
      'Steel poles, drapes & weighted anchors',
      'Verified Count logged on delivery & pickup',
    ],
    verifiedChecklist: {
      deliveryChecks: [
        'Verify canopy roof tarps, upright poles, crossbars, and anchor weights loaded',
        'Inspect canvas cleanliness and drape ties prior to pitching at venue',
        'Confirm pitched canopy unit count with client on Verified Count log',
      ],
      returnChecks: [
        'Count dismantled poles, roof tarps, drapes, and base weights after takedown',
        'Inspect canvas for tears, scorch marks, or bent structural poles',
        'Record any missing hardware or damaged panels on the return Verified Count log',
      ],
      damageTrackingRule:
        'Poles, anchors, tarps, and drapes are counted out and counted back in; missing or damaged parts are logged before dispatch leaves.',
    },
  },
  {
    id: 'tables',
    index: '03',
    title: 'Event Tables',
    shortTitle: 'Tables',
    categoryLabel: 'Dining & Setup',
    description:
      'Level, spotless round banquet tables and rectangular serving tables sized for formal dining, cake displays, and buffet lines.',
    buttonLabel: 'Request Tables',
    imageSrc: MEDIA_ASSETS.tables,
    fallbackImageSrc: MEDIA_ASSETS.tablesFallback,
    imageAlt:
      'Round banquet event tables dressed with crisp white linen and surrounded by Chiavari chairs under white canopies',
    preselectEquipment: ['Event Tables'],
    details: [
      'Round 8-seater & 10-seater banquet tables',
      'Rectangular buffet & high-table options',
      'Verified Count logged on delivery & pickup',
    ],
    verifiedChecklist: {
      deliveryChecks: [
        'Count round and rectangular tabletops plus folding leg locks before dispatch',
        'Verify level surfaces and steady leg hinges on placement',
        'Sign off delivered table quantity on the Verified Count slip',
      ],
      returnChecks: [
        'Re-count every table and optional linen cloth during return collection',
        'Check tabletop edges, hinges, and leg locks for breaks or burn damage',
        'Document any missing or damaged tables on the return Verified Count checklist',
      ],
      damageTrackingRule:
        'Each table is checked for sturdy hinges and clean surfaces at delivery and counted back at pickup to flag missing or damaged pieces.',
    },
  },
  {
    id: 'generators',
    index: '04',
    title: 'Soundproof Generators',
    shortTitle: 'Generators',
    categoryLabel: 'Silent Power',
    description:
      'Trailer-mounted acoustic-enclosure backup generators pre-tested for steady, low-noise power across lighting, DJ rigs, and chillers.',
    buttonLabel: 'Request Generator',
    imageSrc: MEDIA_ASSETS.generators,
    fallbackImageSrc: MEDIA_ASSETS.generatorsFallback,
    imageAlt:
      'Trailer-mounted white soundproof event generator with heavy-duty power distribution cables ready at an outdoor celebration',
    preselectEquipment: ['Soundproof Generator'],
    details: [
      '20 kVA to 100 kVA+ soundproof units',
      'Heavy-duty armored power cables included',
      'Verified Count & meter check on pickup',
    ],
    verifiedChecklist: {
      deliveryChecks: [
        'Log generator kVA unit ID, heavy-duty cable lengths, and changeover leads',
        'Confirm oil, coolant, and test load operation upon venue placement',
        'Confirm delivered power accessories on the Verified Count slip',
      ],
      returnChecks: [
        'Verify generator unit return, distribution boxes, and full cable lengths',
        'Inspect acoustic doors, trailer hitch, tires, and panel gauges',
        'Log any missing power cables or physical damage on the return Verified Count sheet',
      ],
      damageTrackingRule:
        'Generator unit, trailer fittings, and armored cable lengths are tallied on arrival and collection to catch missing leads or casing damage.',
    },
  },
];

export const BOOKING_STEPS: BookingStep[] = [
  {
    number: '01',
    title: 'Select or Estimate Equipment',
    description:
      'Choose your equipment (chairs with sash-free champagne-gold Chiavari styling, canopies, tables, and generators), calculate counts in our Estimator, and open the item-request form.',
  },
  {
    number: '02',
    title: 'Submit Request & Get Reference',
    description:
      'Submit your booking request inside the item-request form—reviewing the form’s scheduling notice badge—to receive your PP-XXXXXXXX tracking reference.',
  },
  {
    number: '03',
    title: 'Ehi Confirms Dispatch With Driver',
    description:
      'Mr. Ehi Osayande checks yard availability and confirms logistics directly with driver Musa—never promising or guaranteeing a specific delivery time.',
  },
  {
    number: '04',
    title: 'Verified Count Delivery & Return',
    description:
      'Complete the Verified Count check at delivery and again at pickup/return, clearly accounting for any missing or damaged items.',
  },
];

export const TRUST_PILLARS: TrustPillar[] = [
  {
    title: 'Clean, Event-Ready Inventory',
    description:
      'Every chair, table surface, canopy sheet, and generator unit is washed, checked, and prepared at our Aduwawa yard before loading.',
  },
  {
    title: 'Transparent, Straightforward Quotes',
    description:
      'Clear itemized pricing in Naira (₦) based on your quantities and Benin City venue location, shared directly before dispatch.',
  },
  {
    title: 'Verified Count & Owner Accountability',
    description:
      'Mr. Ehi Osayande oversees every reservation personally, pairs Verified Count checks on every dispatch, and confirms routing directly with the driver.',
  },
];

export const OCCASIONS_SERVED = [
  'Weddings & Traditional Marriages',
  'Birthday Celebrations',
  'Burials & Memorials',
  'Church Programmes',
  'Corporate & Civic Gatherings',
];

export const SERVICE_AREAS: ServiceAreaItem[] = [
  {
    name: 'Aduwawa',
    label: 'Aduwawa (Main Hub)',
    formArea: 'Aduwawa',
    badge: 'Main Hub',
    note: 'Home dispatch yard & immediate neighbourhood coverage',
    canopyClearance:
      'Ideal for family compounds, church grounds, and street-side setups—leave at least 3 ft clearance around overhead power lines and compound walls for smooth canopy pitching.',
    generatorPlacement:
      'Position soundproof generators near the front gate or side driveway with clear exhaust airflow away from seated guests and catering stations.',
    venueAccess:
      'Direct dispatch from our Aduwawa yard allows fast loading and turnaround; let us know if street closure permits or narrow side lanes apply.',
  },
  {
    name: 'GRA',
    label: 'GRA',
    formArea: 'GRA',
    note: 'Hotels, garden receptions & private estates',
    canopyClearance:
      'Well-suited for manicured hotel lawns and spacious private compounds—please confirm whether weighted base plates are preferred over ground pegs on interlocked stone.',
    generatorPlacement:
      'Residential estate noise rules make our low-noise soundproof generators essential; allow a flat paved spot 15–20 metres from the main seating marquee for quiet ambiance.',
    venueAccess:
      'Many GRA streets and private estates require gate clearance for commercial delivery vehicles—share estate security instructions ahead of dispatch.',
  },
  {
    name: 'Ugbowo',
    label: 'Ugbowo',
    formArea: 'Ugbowo',
    note: 'Campus halls, churches & residential venues',
    canopyClearance:
      'Open school fields, church premises, and multi-canopy reception grounds accommodate linked canopies cleanly when level ground is cleared prior to arrival.',
    generatorPlacement:
      'Set generators on firm ground at the rear perimeter of the hall or open field, keeping heavy-duty power cables neatly routed away from guest walkways.',
    venueAccess:
      'Benin-Lagos Expressway traffic near Ugbowo peaks mid-morning and late afternoon; booking early lets Mr. Ehi plan smooth routing with our driver.',
  },
  {
    name: 'Sapele Road',
    label: 'Sapele Road',
    formArea: 'Sapele Road',
    note: 'Event centres, banquets & corporate spaces',
    canopyClearance:
      'Popular for large halls with outdoor overflow courtyards—verify courtyard width and overhead signage before selecting multiple linked canopies.',
    generatorPlacement:
      'Event centres along Sapele Road typically have dedicated generator bays; confirm changeover switch access with your venue caretaker beforehand.',
    venueAccess:
      'Busy commercial corridor with active roadside parking—keeping a designated unloading bay clear speeds up chair and table offloading significantly.',
  },
  {
    name: 'Airport Road',
    label: 'Airport Road',
    formArea: 'Airport Road',
    note: 'Reception grounds & hospitality venues',
    canopyClearance:
      'Paved reception arenas and hospitality gardens work seamlessly with white heavy-duty canopies and round banquet table layouts.',
    generatorPlacement:
      'Trailer-mounted soundproof generators fit comfortably near service entrances while maintaining quiet acoustics across VIP seating areas.',
    venueAccess:
      'Wide main road access makes large-volume chair and canopy drop-offs straightforward; confirm venue manager contact for early gate opening.',
  },
  {
    name: 'Ihama',
    label: 'Ihama',
    formArea: 'GRA',
    note: 'Boutique ceremonies & compound celebrations',
    canopyClearance:
      'Leafy residential compounds and boutique garden venues benefit from tailored canopy spacing around mature trees and perimeter lighting.',
    generatorPlacement:
      'Place our acoustic-enclosure generator outside the immediate seating terrace with an adequate cable run to keep speeches and music crisp.',
    venueAccess:
      'Quiet residential lanes require tidy single-lane offloading—sharing a landmark near your compound gate helps our driver arrive without delay.',
  },
  {
    name: 'Ekehuan Road',
    label: 'Ekehuan Road',
    formArea: 'Ekehuan Road',
    note: 'Family gatherings, parishes & open grounds',
    canopyClearance:
      'Parish fields and large residential yards along Ekehuan Road easily host multi-row plastic or Chiavari seating under linked weather-shielding canopies.',
    generatorPlacement:
      'Ensure firm, dry footing for trailer generators during Benin City rainy-season dates and keep exhaust directed away from canopy sidewalls.',
    venueAccess:
      'Confirm whether your venue lies directly off Ekehuan Road or via an inner street so our crew brings the right vehicle configuration.',
  },
  {
    name: 'Ikpoba Hill',
    label: 'Ikpoba Hill',
    formArea: 'Ikpoba Hill',
    note: 'Direct route from our Aduwawa base',
    canopyClearance:
      'Easy reach from Aduwawa for churches, halls, and family celebrations—clear parked vehicles from the canopy footprint before setup begins.',
    generatorPlacement:
      'Level the generator trailer safely on gently sloped compounds using wheel chocks and route power cables along compound walls.',
    venueAccess:
      'Short transit along Benin-Auchi Road from our Aduwawa hub; share street landmark details to coordinate smooth arrival and post-event pickup.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'equipment',
    question: 'What equipment does PartyPlus Rentals supply?',
    answer:
      'We supply clean plastic chairs and gold Chiavari banquet chairs, heavy-duty white outdoor canopies, round and rectangular event tables, and dependable low-noise soundproof generators. Everything is maintained at our Aduwawa yard and tracked with a Verified Count check before dispatch.',
  },
  {
    id: 'areas',
    question: 'Which areas in Benin City do you deliver to?',
    answer:
      'From our hub in Aduwawa, we deliver across Benin City—including GRA, Ugbowo, Sapele Road, Airport Road, Ihama, Ekehuan Road, Ikpoba Hill, and surrounding Benin City neighbourhoods. Select your area in the item-request form for accurate routing.',
  },
  {
    id: 'delivery-times',
    question: 'How are delivery times confirmed?',
    answer:
      'Delivery times are never promised automatically online. Once your request is logged, Mr. Ehi Osayande checks stock and confirms delivery and pickup routing directly with the driver before sharing your confirmed window.',
  },
  {
    id: 'verified-count',
    question: 'How does the Verified Count checklist work?',
    answer:
      'On delivery and again on return pickup, quantities of chairs, canopies, tables, and generator cables are counted and confirmed against your Verified Count record so any missing or damaged items are spotted clearly and fairly.',
  },
  {
    id: 'tracking-support',
    question: 'How can I check my quote or talk to the assistant?',
    answer:
      'After submitting an item request, you receive a PP-XXXXXXXX reference code. Use Track My Booking on this page to check your Naira quote and status anytime, or open the Ehi assistant for quick answers about equipment sizing and Benin City logistics.',
  },
];
