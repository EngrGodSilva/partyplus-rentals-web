import { supabase } from '../lib/supabase';
import {
  EQUIPMENT_OPTIONS,
  type DeliveryAreaOption,
  type EquipmentOption,
} from './partyplus';

export type OrderStatus = 'Pending Review' | 'Quoted' | 'Confirmed' | 'Completed';

export const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending Review',
  'Quoted',
  'Confirmed',
  'Completed',
];

export interface VerifiedCountTracking {
  deliveryVerified: boolean;
  returnVerified: boolean;
  driverAssigned: string;
  deliveredSummary: string;
  missingItemsCount: number;
  damagedItemsCount: number;
  conditionNote: string;
  updatedAt?: string;
}

export interface EnquiryRecord {
  id: string; // Reference code e.g. PP-MX7PGC9Y
  submittedAt: string;
  fullName: string;
  phone: string;
  email: string;
  eventDate: string;
  deliveryArea: DeliveryAreaOption;
  equipment: EquipmentOption[];
  equipmentDetailsText?: string;
  notes: string;
  isUrgent: boolean;
  status: OrderStatus;
  quoteAmountNgn: string;
  dispatchNotes: string;
  verifiedCount?: VerifiedCountTracking;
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

export interface SupabaseBookingRow {
  id?: string;
  created_at?: string;
  reference_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  event_date: string;
  delivery_area: string;
  equipment_details: string;
  is_urgent: boolean;
  status: string;
  quoted_price?: number | string | null;
  owner_note?: string | null;
}

export const ENQUIRIES_STORAGE_KEY = 'partyplus_enquiries';
export const INVENTORY_STORAGE_KEY = 'partyplus_inventory';
export const VERIFIED_COUNTS_STORAGE_KEY = 'partyplus_verified_counts';
export const OWNER_DEMO_PIN = '2026';

export function getDefaultVerifiedCount(): VerifiedCountTracking {
  return {
    deliveryVerified: false,
    returnVerified: false,
    driverAssigned: 'Musa',
    deliveredSummary: '',
    missingItemsCount: 0,
    damagedItemsCount: 0,
    conditionNote: '',
  };
}

function loadVerifiedCountMap(): Record<string, VerifiedCountTracking> {
  try {
    const raw = window.localStorage.getItem(VERIFIED_COUNTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, VerifiedCountTracking>) : {};
  } catch {
    return {};
  }
}

export function saveVerifiedCountForOrder(
  referenceCode: string,
  tracking: VerifiedCountTracking
): void {
  try {
    const map = loadVerifiedCountMap();
    map[referenceCode.toUpperCase()] = {
      ...tracking,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(VERIFIED_COUNTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Gracefully skip if storage is unavailable
  }
}

export function getVerifiedCountForOrder(referenceCode: string): VerifiedCountTracking {
  const map = loadVerifiedCountMap();
  const stored = map[referenceCode.toUpperCase()];
  if (stored) {
    return {
      ...getDefaultVerifiedCount(),
      ...stored,
    };
  }
  return getDefaultVerifiedCount();
}

export function generateReferenceCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 8; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 8; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }

  return `PP-${suffix}`;
}

export function formatEquipmentDetailsForDb(
  equipment: EquipmentOption[],
  notes: string
): string {
  const selected = equipment.length > 0 ? equipment.join(', ') : 'General event equipment';
  const trimmedNotes = notes.trim();
  if (!trimmedNotes) {
    return selected;
  }
  return `${selected}\n\nQuantities & Notes:\n${trimmedNotes}`;
}

function parseEquipmentDetailsFromDb(rawDetails: string): {
  equipment: EquipmentOption[];
  notes: string;
  equipmentDetailsText: string;
} {
  const trimmed = (rawDetails || '').trim();
  if (!trimmed) {
    return { equipment: [], notes: '', equipmentDetailsText: '' };
  }

  const marker = '\n\nQuantities & Notes:\n';
  let equipmentPart = trimmed;
  let notesPart = '';

  const markerIndex = trimmed.indexOf(marker);
  if (markerIndex !== -1) {
    equipmentPart = trimmed.slice(0, markerIndex).trim();
    notesPart = trimmed.slice(markerIndex + marker.length).trim();
  }

  const matchedEquipment = EQUIPMENT_OPTIONS.filter((opt) =>
    equipmentPart.toLowerCase().includes(opt.toLowerCase())
  );

  if (markerIndex === -1 && matchedEquipment.length === 0) {
    notesPart = trimmed;
  }

  return {
    equipment: matchedEquipment,
    notes: notesPart,
    equipmentDetailsText: trimmed,
  };
}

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
      id: 'PP-BC2601AD',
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
      status: 'Pending Review',
      quoteAmountNgn: '',
      dispatchNotes: '',
      verifiedCount: {
        deliveryVerified: false,
        returnVerified: false,
        driverAssigned: 'Musa',
        deliveredSummary: '120 Chairs · 3 Canopies · 12 Tables',
        missingItemsCount: 0,
        damagedItemsCount: 0,
        conditionNote: '',
      },
    },
    {
      id: 'PP-BC2602GR',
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
        'Confirmed after checking with driver Musa: Truck 1 + generator trailer cleared for estate gate entry. Delivery & pickup schedule agreed directly with host.',
      verifiedCount: {
        deliveryVerified: true,
        returnVerified: false,
        driverAssigned: 'Musa',
        deliveredSummary: '300 Chiavari Chairs · 7 Canopies · 36 Tables · 60 kVA Gen',
        missingItemsCount: 0,
        damagedItemsCount: 0,
        conditionNote: 'Delivery tally signed at gate.',
      },
    },
    {
      id: 'PP-BC2603UG',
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
        'Itemized quote shared by Mr. Ehi. Awaiting deposit confirmation before confirming delivery window with driver Musa.',
      verifiedCount: {
        deliveryVerified: false,
        returnVerified: false,
        driverAssigned: 'Musa',
        deliveredSummary: '250 Chairs · 5 Canopies · 40 kVA Gen',
        missingItemsCount: 0,
        damagedItemsCount: 0,
        conditionNote: '',
      },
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

export function normalizeStatus(rawStatus: unknown): OrderStatus {
  if (rawStatus === 'Pending Review' || rawStatus === 'New' || rawStatus === 'New Enquiry') {
    return 'Pending Review';
  }
  if (rawStatus === 'Quoted') return 'Quoted';
  if (rawStatus === 'Confirmed' || String(rawStatus || '').startsWith('Confirmed')) {
    return 'Confirmed';
  }
  if (rawStatus === 'Completed') return 'Completed';
  return 'Pending Review';
}

function normalizeRecord(raw: Partial<EnquiryRecord>): EnquiryRecord {
  const id = raw.id || generateReferenceCode();
  const storedVerified = getVerifiedCountForOrder(id);
  return {
    id,
    submittedAt: raw.submittedAt || new Date().toISOString(),
    fullName: raw.fullName || 'Unnamed Client',
    phone: raw.phone || '',
    email: raw.email || '',
    eventDate: raw.eventDate || getRelativeIsoDate(3),
    deliveryArea: raw.deliveryArea || 'Aduwawa',
    equipment: Array.isArray(raw.equipment) ? raw.equipment : [],
    equipmentDetailsText:
      typeof raw.equipmentDetailsText === 'string' ? raw.equipmentDetailsText : undefined,
    notes: raw.notes || '',
    isUrgent: Boolean(raw.isUrgent),
    status: normalizeStatus(raw.status),
    quoteAmountNgn:
      typeof raw.quoteAmountNgn === 'string'
        ? raw.quoteAmountNgn.replace(/[^\d]/g, '')
        : '',
    dispatchNotes: typeof raw.dispatchNotes === 'string' ? raw.dispatchNotes : '',
    verifiedCount: raw.verifiedCount
      ? { ...getDefaultVerifiedCount(), ...raw.verifiedCount }
      : storedVerified,
  };
}

function mapSupabaseRowToEnquiry(row: SupabaseBookingRow): EnquiryRecord {
  const parsedEquipment = parseEquipmentDetailsFromDb(row.equipment_details);
  const quoteDigits =
    row.quoted_price !== null && row.quoted_price !== undefined
      ? String(row.quoted_price).replace(/[^\d]/g, '')
      : '';

  return {
    id: row.reference_code,
    submittedAt: row.created_at || new Date().toISOString(),
    fullName: row.customer_name || 'Unnamed Client',
    phone: row.customer_phone || '',
    email: row.customer_email || '',
    eventDate: row.event_date || '',
    deliveryArea: (row.delivery_area as DeliveryAreaOption) || 'Other Benin City Area',
    equipment: parsedEquipment.equipment,
    equipmentDetailsText: parsedEquipment.equipmentDetailsText,
    notes: parsedEquipment.notes,
    isUrgent: Boolean(row.is_urgent),
    status: normalizeStatus(row.status),
    quoteAmountNgn: quoteDigits,
    dispatchNotes: row.owner_note || '',
    verifiedCount: getVerifiedCountForOrder(row.reference_code),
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

export function upsertLocalEnquiry(record: EnquiryRecord): EnquiryRecord[] {
  if (record.verifiedCount) {
    saveVerifiedCountForOrder(record.id, record.verifiedCount);
  }
  const existing = loadEnquiries();
  const idx = existing.findIndex(
    (item) => item.id.toUpperCase() === record.id.toUpperCase()
  );
  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? record : item))
      : [record, ...existing];
  saveEnquiries(next);
  return next;
}

function formatSupabaseErrorMessage(rawMessage: string): string {
  const trimmed = (rawMessage || '').trim();
  if (/permission denied/i.test(trimmed)) {
    return 'Permission denied for table bookings — run supabase/schema.sql in your Supabase SQL Editor to grant table & RLS access.';
  }
  return trimmed || 'Unable to reach Supabase';
}

export async function createBookingRecord(record: EnquiryRecord): Promise<{
  record: EnquiryRecord;
  source: 'supabase' | 'local';
  errorMessage?: string;
}> {
  upsertLocalEnquiry(record);

  if (!supabase) {
    return { record, source: 'local' };
  }

  const equipmentDetails =
    record.equipmentDetailsText ||
    formatEquipmentDetailsForDb(record.equipment, record.notes);

  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        reference_code: record.id,
        customer_name: record.fullName,
        customer_phone: record.phone,
        customer_email: record.email || null,
        event_date: record.eventDate,
        delivery_area: record.deliveryArea,
        equipment_details: equipmentDetails,
        is_urgent: record.isUrgent,
        status: 'Pending Review',
        quoted_price: null,
        owner_note: null,
      })
      .select()
      .single();

    if (error) {
      const formatted = formatSupabaseErrorMessage(error.message);
      console.warn('Supabase booking insert fallback to local:', formatted);
      return {
        record,
        source: 'local',
        errorMessage: formatted,
      };
    }

    const mapped = data
      ? {
          ...mapSupabaseRowToEnquiry(data as SupabaseBookingRow),
          verifiedCount: record.verifiedCount ?? getVerifiedCountForOrder(record.id),
        }
      : record;
    upsertLocalEnquiry(mapped);
    return { record: mapped, source: 'supabase' };
  } catch (err) {
    const msg = formatSupabaseErrorMessage(
      err instanceof Error ? err.message : 'Supabase insert failed'
    );
    console.warn('Supabase booking insert exception fallback:', msg);
    return { record, source: 'local', errorMessage: msg };
  }
}

export async function fetchAllBookings(): Promise<{
  records: EnquiryRecord[];
  source: 'supabase' | 'local';
  errorMessage?: string;
}> {
  if (!supabase) {
    return { records: loadEnquiries(), source: 'local' };
  }

  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      const formatted = formatSupabaseErrorMessage(error.message);
      console.warn('Supabase bookings fetch fallback to local:', formatted);
      return {
        records: loadEnquiries(),
        source: 'local',
        errorMessage: formatted,
      };
    }

    const mapped = Array.isArray(data)
      ? (data as SupabaseBookingRow[]).map(mapSupabaseRowToEnquiry)
      : [];

    if (mapped.length > 0) {
      saveEnquiries(mapped);
    }

    return { records: mapped, source: 'supabase' };
  } catch (err) {
    const msg = formatSupabaseErrorMessage(
      err instanceof Error ? err.message : 'Unable to reach Supabase'
    );
    console.warn('Supabase bookings fetch exception fallback:', msg);
    return {
      records: loadEnquiries(),
      source: 'local',
      errorMessage: msg,
    };
  }
}

export async function updateBookingRecord(updated: EnquiryRecord): Promise<{
  record: EnquiryRecord;
  source: 'supabase' | 'local';
  errorMessage?: string;
}> {
  if (updated.verifiedCount) {
    saveVerifiedCountForOrder(updated.id, updated.verifiedCount);
  }
  upsertLocalEnquiry(updated);

  if (!supabase) {
    return { record: updated, source: 'local' };
  }

  const numericDigits = updated.quoteAmountNgn.replace(/[^\d]/g, '');
  const quotedPrice = numericDigits ? Number(numericDigits) : null;
  const ownerNote = updated.dispatchNotes.trim() || null;

  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        status: updated.status,
        quoted_price: quotedPrice,
        owner_note: ownerNote,
        is_urgent: updated.isUrgent,
      })
      .eq('reference_code', updated.id)
      .select()
      .maybeSingle();

    if (error) {
      const formatted = formatSupabaseErrorMessage(error.message);
      console.warn('Supabase booking update fallback to local:', formatted);
      return {
        record: updated,
        source: 'local',
        errorMessage: formatted,
      };
    }

    if (!data) {
      const { data: insertedData, error: insertError } = await supabase
        .from('bookings')
        .upsert(
          {
            reference_code: updated.id,
            customer_name: updated.fullName,
            customer_phone: updated.phone,
            customer_email: updated.email || null,
            event_date: updated.eventDate,
            delivery_area: updated.deliveryArea,
            equipment_details:
              updated.equipmentDetailsText ||
              formatEquipmentDetailsForDb(updated.equipment, updated.notes),
            is_urgent: updated.isUrgent,
            status: updated.status,
            quoted_price: quotedPrice,
            owner_note: ownerNote,
          },
          { onConflict: 'reference_code' }
        )
        .select()
        .maybeSingle();

      if (insertError) {
        const formatted = formatSupabaseErrorMessage(insertError.message);
        console.warn('Supabase booking upsert fallback to local:', formatted);
        return {
          record: updated,
          source: 'local',
          errorMessage: formatted,
        };
      }

      const synced = insertedData
        ? {
            ...mapSupabaseRowToEnquiry(insertedData as SupabaseBookingRow),
            verifiedCount: updated.verifiedCount ?? getVerifiedCountForOrder(updated.id),
          }
        : updated;
      upsertLocalEnquiry(synced);
      return { record: synced, source: 'supabase' };
    }

    const mapped = {
      ...mapSupabaseRowToEnquiry(data as SupabaseBookingRow),
      verifiedCount: updated.verifiedCount ?? getVerifiedCountForOrder(updated.id),
    };
    upsertLocalEnquiry(mapped);
    return { record: mapped, source: 'supabase' };
  } catch (err) {
    const msg = formatSupabaseErrorMessage(
      err instanceof Error ? err.message : 'Supabase update failed'
    );
    console.warn('Supabase booking update exception fallback:', msg);
    return { record: updated, source: 'local', errorMessage: msg };
  }
}

export async function fetchBookingByReferenceCode(rawCode: string): Promise<{
  record: EnquiryRecord | null;
  source: 'supabase' | 'local';
  errorMessage?: string;
}> {
  const normalizedCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!normalizedCode) {
    return { record: null, source: supabase ? 'supabase' : 'local' };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('reference_code', normalizedCode)
        .maybeSingle();

      if (!error && data) {
        const mapped = mapSupabaseRowToEnquiry(data as SupabaseBookingRow);
        upsertLocalEnquiry(mapped);
        return { record: mapped, source: 'supabase' };
      }

      if (error) {
        console.warn(
          'Supabase tracking lookup fallback to local:',
          formatSupabaseErrorMessage(error.message)
        );
      }
    } catch (err) {
      console.warn(
        'Supabase tracking lookup exception fallback:',
        err instanceof Error ? err.message : 'Lookup failed'
      );
    }
  }

  const localMatch =
    loadEnquiries().find((item) => item.id.toUpperCase() === normalizedCode) ?? null;

  return {
    record: localMatch,
    source: 'local',
  };
}

export function buildCustomerWhatsAppQuoteUrl(record: EnquiryRecord): string {
  let digits = record.phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length >= 10) {
    digits = `234${digits.slice(1)}`;
  } else if (digits.length === 10 && /^[789]/.test(digits)) {
    digits = `234${digits}`;
  }

  const quoteDisplay = record.quoteAmountNgn
    ? formatNaira(record.quoteAmountNgn)
    : 'To be confirmed';

  const lines = [
    `Hello ${record.fullName},`,
    `This is Mr. Ehi Osayande from PartyPlus Rentals (Aduwawa, Benin City) regarding your booking (${record.id}).`,
    '',
    `Status: ${record.status}`,
    `Event Date: ${formatShortDate(record.eventDate)} (${record.deliveryArea})`,
    `Quoted Price: ${quoteDisplay}`,
  ];

  if (record.dispatchNotes.trim()) {
    lines.push(`Delivery / Owner Note: ${record.dispatchNotes.trim()}`);
  }

  lines.push(
    '',
    'Please reply here to confirm payment or follow up on your booking.'
  );

  const encodedText = encodeURIComponent(lines.join('\n'));
  if (/^\d{10,15}$/.test(digits)) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function buildOwnerFollowupWhatsAppUrl(record: EnquiryRecord): string {
  const quoteDisplay = record.quoteAmountNgn
    ? formatNaira(record.quoteAmountNgn)
    : 'Awaiting quote';

  const lines = [
    `Hello Mr. Ehi,`,
    `I am following up on my PartyPlus Rentals booking:`,
    `Reference Code: ${record.id}`,
    `Status: ${record.status}`,
    `Event Date: ${formatShortDate(record.eventDate)} (${record.deliveryArea})`,
    `Quoted Price: ${quoteDisplay}`,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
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
    'Driver Assigned',
    'Delivery Verified Count',
    'Return Verified Count',
    'Missing Items',
    'Damaged Items',
  ];

  const rows = records.map((record) => {
    const vc = record.verifiedCount ?? getDefaultVerifiedCount();
    return [
      record.id,
      record.submittedAt,
      record.fullName,
      record.phone,
      record.email,
      record.eventDate,
      record.deliveryArea,
      record.isUrgent ? 'YES' : 'NO',
      record.equipment.join('; '),
      record.notes || record.equipmentDetailsText || '',
      record.status,
      record.quoteAmountNgn ? formatNaira(record.quoteAmountNgn) : '',
      record.dispatchNotes,
      vc.driverAssigned || 'Musa',
      vc.deliveryVerified ? 'Verified' : 'Pending',
      vc.returnVerified ? 'Verified' : 'Pending',
      String(vc.missingItemsCount || 0),
      String(vc.damagedItemsCount || 0),
    ];
  });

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
