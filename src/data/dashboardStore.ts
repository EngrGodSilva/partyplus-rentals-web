import type { DeliveryAreaOption, EquipmentOption } from './partyplus';

export type OrderStatus = 'New' | 'Quoted' | 'Confirmed' | 'Completed';

export const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'New',
  'Quoted',
  'Confirmed',
  'Completed',
];

export interface EnquiryRecord {
  id: string;
  submittedAt: string;
  fullName: string;
  phone: string;
  email: string;
  eventDate: string;
  deliveryArea: DeliveryAreaOption;
  equipment: EquipmentOption[];
  notes: string;
  isUrgent: boolean;
  status: OrderStatus;
  quoteAmountNgn: string;
  dispatchNotes: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unitLabel: string;
  totalStock: number;
  allocated: number;
  step: number;
  yardNote: string;
}

export const ENQUIRIES_STORAGE_KEY = 'partyplus_enquiries';
export const INVENTORY_STORAGE_KEY = 'partyplus_inventory';
export const OWNER_DEMO_PIN = '2026';

function getRelativeIsoDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getSeedEnquiries(): EnquiryRecord[] {
  const now = Date.now();
  return [
    {
      id: 'PP-BC2601',
      submittedAt: new Date(now - 1000 * 60 * 55).toISOString(),
      fullName: 'Mrs. Adesuwa Omoregie',
      phone: '0803 412 8891',
      email: 'adesuwa.omoregie@example.com',
      eventDate: getRelativeIsoDate(1),
      deliveryArea: 'Aduwawa',
      equipment: ['Banquet & Event Chairs', 'Heavy-Duty Canopies', 'Event Tables'],
      notes:
        'Urgent next-day family thanksgiving near Aduwawa Junction — 120 plastic chairs, 3 heavy-duty canopies, and 12 tables.',
      isUrgent: true,
      status: 'New',
      quoteAmountNgn: '',
      dispatchNotes: '',
    },
    {
      id: 'PP-BC2602',
      submittedAt: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
      fullName: 'Engr. Osagie Igbinedion',
      phone: '0809 774 3102',
      email: 'osagie.igbinedion@example.com',
      eventDate: getRelativeIsoDate(5),
      deliveryArea: 'GRA',
      equipment: [
        'Banquet & Event Chairs',
        'Heavy-Duty Canopies',
        'Event Tables',
        'Soundproof Generator',
      ],
      notes:
        'Wedding reception off Reservation Road, GRA — 300 gold Chiavari chairs, 7 white canopies, 36 round tables, and 60 kVA soundproof generator.',
      isUrgent: false,
      status: 'Confirmed',
      quoteAmountNgn: '685000',
      dispatchNotes:
        'Confirmed through driver coordination: Truck 1 + generator trailer cleared for estate gate entry. Offloading and post-reception pickup schedule agreed directly with host.',
    },
    {
      id: 'PP-BC2603',
      submittedAt: new Date(now - 1000 * 60 * 60 * 28).toISOString(),
      fullName: 'Pastor Monday Ekhator',
      phone: '0805 620 4418',
      email: '',
      eventDate: getRelativeIsoDate(9),
      deliveryArea: 'Ugbowo',
      equipment: ['Banquet & Event Chairs', 'Heavy-Duty Canopies', 'Soundproof Generator'],
      notes:
        'Annual church thanksgiving programme near UBTH, Ugbowo — 250 banquet chairs, 5 canopies, and 40 kVA low-noise generator.',
      isUrgent: false,
      status: 'Quoted',
      quoteAmountNgn: '340000',
      dispatchNotes:
        'Itemized quote shared by Mr. Ehi. Awaiting deposit confirmation before finalizing dispatch routing.',
    },
  ];
}

export function getInitialInventory(): InventoryItem[] {
  return [
    {
      id: 'banquet-chairs',
      name: 'Banquet Chairs',
      unitLabel: 'chairs',
      totalStock: 1200,
      allocated: 370,
      step: 10,
      yardNote: 'Washed white event plastic chairs at Aduwawa yard',
    },
    {
      id: 'chiavari-chairs',
      name: 'Chiavari Chairs',
      unitLabel: 'chairs',
      totalStock: 500,
      allocated: 300,
      step: 10,
      yardNote: 'Gold banquet frames with clean white seat cushions',
    },
    {
      id: 'canopies',
      name: 'Heavy-Duty Canopies',
      unitLabel: 'units',
      totalStock: 24,
      allocated: 15,
      step: 1,
      yardNote: 'Weather-shielding white outdoor event canopies',
    },
    {
      id: 'tables',
      name: 'Event Tables',
      unitLabel: 'tables',
      totalStock: 110,
      allocated: 48,
      step: 2,
      yardNote: 'Round and rectangular banquet dining tables',
    },
    {
      id: 'generators',
      name: 'Soundproof Generators',
      unitLabel: 'units',
      totalStock: 6,
      allocated: 2,
      step: 1,
      yardNote: 'Low-noise trailer units (20 kVA to 100 kVA)',
    },
  ];
}

function normalizeStatus(rawStatus: unknown): OrderStatus {
  if (rawStatus === 'New' || rawStatus === 'New Enquiry') return 'New';
  if (rawStatus === 'Quoted') return 'Quoted';
  if (rawStatus === 'Confirmed' || String(rawStatus || '').startsWith('Confirmed')) {
    return 'Confirmed';
  }
  if (rawStatus === 'Completed') return 'Completed';
  return 'New';
}

function normalizeRecord(raw: Partial<EnquiryRecord>): EnquiryRecord {
  return {
    id: raw.id || `PP-${Date.now().toString(36).toUpperCase()}`,
    submittedAt: raw.submittedAt || new Date().toISOString(),
    fullName: raw.fullName || 'Unnamed Client',
    phone: raw.phone || '',
    email: raw.email || '',
    eventDate: raw.eventDate || getRelativeIsoDate(3),
    deliveryArea: raw.deliveryArea || 'Aduwawa',
    equipment: Array.isArray(raw.equipment) ? raw.equipment : [],
    notes: raw.notes || '',
    isUrgent: Boolean(raw.isUrgent),
    status: normalizeStatus(raw.status),
    quoteAmountNgn: typeof raw.quoteAmountNgn === 'string' ? raw.quoteAmountNgn : '',
    dispatchNotes: typeof raw.dispatchNotes === 'string' ? raw.dispatchNotes : '',
  };
}

export function loadEnquiries(): EnquiryRecord[] {
  try {
    const stored = window.localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    if (!stored) {
      const seeds = getSeedEnquiries();
      window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeds = getSeedEnquiries();
      window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    return parsed.map((item) => normalizeRecord(item));
  } catch {
    return getSeedEnquiries();
  }
}

export function saveEnquiries(records: EnquiryRecord[]): void {
  try {
    window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Gracefully skip if storage is unavailable
  }
}

export function loadInventory(): InventoryItem[] {
  try {
    const stored = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!stored) {
      const initial = getInitialInventory();
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length !== 5) {
      return getInitialInventory();
    }
    return parsed as InventoryItem[];
  } catch {
    return getInitialInventory();
  }
}

export function saveInventory(items: InventoryItem[]): void {
  try {
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Gracefully skip if storage is unavailable
  }
}

export function formatNaira(amountRaw: string): string {
  const digits = amountRaw.replace(/[^\d]/g, '');
  if (!digits) return 'Not quoted';
  const num = Number(digits);
  if (Number.isNaN(num)) return 'Not quoted';
  return `₦${num.toLocaleString('en-NG')}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n|\r|\n/g, ' | ');
  if (/[",]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function exportEnquiriesToCsv(records: EnquiryRecord[]): void {
  const headers = [
    'Reference ID',
    'Submitted At',
    'Customer Name',
    'Phone / WhatsApp',
    'Email',
    'Event Date',
    'Benin City Area',
    'Urgent (Within 48h)',
    'Equipment Requested',
    'Customer Quantities & Notes',
    'Status',
    'Quote Amount (NGN)',
    'Dispatch Coordination Notes',
  ];

  const rows = records.map((record) => [
    record.id,
    record.submittedAt,
    record.fullName,
    record.phone,
    record.email,
    record.eventDate,
    record.deliveryArea,
    record.isUrgent ? 'YES' : 'NO',
    record.equipment.join('; '),
    record.notes,
    record.status,
    record.quoteAmountNgn ? formatNaira(record.quoteAmountNgn) : '',
    record.dispatchNotes,
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(String(cell ?? ''))).join(',')),
  ];

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const todayStamp = getRelativeIsoDate(0);
  link.href = url;
  link.download = `partyplus-rentals-enquiries-${todayStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
