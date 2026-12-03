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

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  categoryLabel: string;
  description: string;
  buttonLabel: string;
  imageSrc: string;
  imageAlt: string;
  preselectEquipment: EquipmentOption[];
  details: string[];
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
    chairStyleNote: 'Chiavari banquet chairs with seat cushions',
    guestsPerTable: 8,
    guestsPerCanopy: 45,
    chairBufferRatio: 1.08,
    powerMultiplier: 1.15,
  },
  {
    id: 'Burial / Thanksgiving',
    shortLabel: 'Burial / Thanksgiving',
    chairStyleNote: 'Mix of Chiavari VIP seating & sturdy plastic chairs',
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
  heroVideo: '/assets/aistudio/hero-video_40c13578.mp4',
  heroPoster: '/assets/aistudio/hero-poster_be24051b.jpg',
  serviceChairs: '/assets/aistudio/service-chairs_c8865496.jpg?v=2',
  serviceCanopiesTables: '/assets/aistudio/service-canopies-tables_86407d7e.jpg',
  serviceGenerator: '/assets/aistudio/service-generator_b53ea07c.jpg',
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
    categoryLabel: 'Guest Seating',
    description:
      'Sturdy, spotless plastic chairs and elegant Chiavari banquet chairs suited for weddings, receptions, church conventions, and outdoor celebrations.',
    buttonLabel: 'Request Chair Quote',
    imageSrc: MEDIA_ASSETS.serviceChairs,
    imageAlt:
      'Rows of gold Chiavari banquet chairs with white cushions and emerald-green satin bows arranged outdoors for a Benin City celebration',
    preselectEquipment: ['Banquet & Event Chairs'],
    details: [
      'Chiavari banquet chairs with cushions',
      'Durable event plastic chairs',
      'Washed and inspected before dispatch',
    ],
  },
  {
    id: 'canopies-tables',
    index: '02',
    title: 'Heavy-Duty Canopies & Event Tables',
    categoryLabel: 'Shelter & Dining',
    description:
      'Weather-shielding white event canopies paired with round and rectangular banquet tables for comfortable, shaded guest seating.',
    buttonLabel: 'Request Canopy & Table Quote',
    imageSrc: MEDIA_ASSETS.serviceCanopiesTables,
    imageAlt:
      'Crisp white heavy-duty event canopies set up over round banquet tables on an outdoor lawn in Benin City',
    preselectEquipment: ['Heavy-Duty Canopies', 'Event Tables'],
    details: [
      'Reinforced white outdoor canopies',
      'Round & rectangular banquet tables',
      'Steady setup for sun or rain',
    ],
  },
  {
    id: 'generator',
    index: '03',
    title: 'Soundproof Event Generators',
    categoryLabel: 'Uninterrupted Power',
    description:
      'Dependable, low-noise backup power generators to keep lighting, sound systems, and cooling running seamlessly throughout your event.',
    buttonLabel: 'Request Generator Quote',
    imageSrc: MEDIA_ASSETS.serviceGenerator,
    imageAlt:
      'Trailer-mounted white and emerald green soundproof event generator supplying power to an outdoor celebration',
    preselectEquipment: ['Soundproof Generator'],
    details: [
      'Low-noise acoustic enclosure',
      'Stable output for DJ & lighting rigs',
      'Pre-tested ahead of every event',
    ],
  },
];

export const BOOKING_STEPS: BookingStep[] = [
  {
    number: '01',
    title: 'Tell Us Your Event Details',
    description:
      'Share your event date, Benin City delivery location, and equipment quantities via our enquiry form or live assistant Silva.',
  },
  {
    number: '02',
    title: 'Logistics & Availability Check',
    description:
      'Mr. Ehi Osayande reviews your order and coordinates directly with our dispatch driver, Musa, to confirm availability and delivery scheduling.',
  },
  {
    number: '03',
    title: 'Smooth Delivery & Pickup',
    description:
      'Clean equipment delivered to your venue in Benin City and collected promptly after your event wraps up.',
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
      'Clear itemized pricing based on your quantities and Benin City venue location, with no surprise add-ons on the morning of your occasion.',
  },
  {
    title: 'Direct Owner Accountability',
    description:
      'Mr. Ehi Osayande oversees every reservation personally and aligns transport directly through our dispatch team so nothing falls through the cracks.',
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
      'Benin-Lagos Expressway traffic near Ugbowo peaks mid-morning and late afternoon; booking early lets Mr. Ehi plan smooth routing with our dispatch team.',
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
      'We supply clean, sturdy plastic chairs and elegant Chiavari banquet chairs, heavy-duty white outdoor canopies, round and rectangular event tables, and dependable low-noise soundproof generators. Everything is maintained at our Aduwawa base and inspected ahead of every event.',
  },
  {
    id: 'areas',
    question: 'Which areas in Benin City do you deliver to?',
    answer:
      'From our headquarters in Aduwawa, we deliver across Benin City—including GRA, Ugbowo, Sapele Road, Airport Road, Ihama, Ekehuan Road, Ikpoba Hill, and surrounding Benin City neighbourhoods. Simply select your area or specify your venue address in the enquiry form.',
  },
  {
    id: 'advance-booking',
    question: 'How far in advance should I book?',
    answer:
      'For weekend weddings, traditional marriages, burials, and large church programmes, booking 1 to 3 weeks ahead helps secure your exact chair styles, canopy count, and generator capacity. Mid-week and smaller gatherings can often be arranged on shorter notice depending on stock availability.',
  },
  {
    id: 'delivery-times',
    question: 'How are delivery times confirmed?',
    answer:
      'We never issue automated delivery-hour promises. Once your enquiry is logged, Mr. Ehi Osayande reviews your order and coordinates directly with our dispatch team to confirm realistic routing and exact delivery and pickup timing for your venue.',
  },
  {
    id: 'urgent-orders',
    question: 'What if I have an urgent next-day order or need help with an active booking?',
    answer:
      'Submit the enquiry form right away and toggle "Urgent / Event Within 48 Hours" (or reach out via Silva, our virtual assistant). Mr. Ehi Osayande prioritizes time-sensitive Benin City requests and will verify immediate dispatch availability through driver coordination before getting back to you.',
  },
];
