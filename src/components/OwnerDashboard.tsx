import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Home,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Truck,
} from 'lucide-react';
import {
  ORDER_STATUS_OPTIONS,
  buildCustomerWhatsAppQuoteUrl,
  exportEnquiriesToCsv,
  formatNaira,
  formatShortDate,
  getDefaultVerifiedCount,
  type EnquiryRecord,
  type InventoryItem,
  type OrderStatus,
} from '../data/dashboardStore';
import { BrandMark } from './BrandMark';
import { DispatchDrawer } from './DispatchDrawer';

interface OwnerDashboardProps {
  enquiries: EnquiryRecord[];
  inventory: InventoryItem[];
  isLoadingBookings?: boolean;
  syncSource?: 'supabase' | 'local';
  syncError?: string;
  onRefreshBookings?: () => Promise<void> | void;
  onUpdateEnquiry: (updated: EnquiryRecord) => Promise<void> | void;
  onAdjustInventory: (itemId: string, deltaAllocated: number) => void;
  onResetInventory: () => void;
  onReturnToWebsite: () => void;
  onLockPortal: () => void;
}

type FilterOption = 'All' | 'Urgent' | OrderStatus;
type DashboardTab = 'enquiries' | 'stock';

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Pending Review', label: 'Pending Review' },
  { id: 'Quoted', label: 'Quoted' },
  { id: 'Confirmed', label: 'Confirmed' },
  { id: 'Completed', label: 'Completed' },
  { id: 'Urgent', label: 'URGENT 48H' },
];

function StatusPill({ status }: { status: OrderStatus }) {
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#181715]/20 bg-[#F4EFE8] px-2.5 py-1 text-xs font-semibold text-[#181715] whitespace-nowrap">
        <Truck className="h-3.5 w-3.5 shrink-0 text-[#181715]" aria-hidden="true" />
        <span>Confirmed</span>
      </span>
    );
  }

  if (status === 'Quoted') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8963E]/45 bg-[#FAF4E8] px-2.5 py-1 text-xs font-semibold text-[#7A5616] whitespace-nowrap">
        <FileText className="h-3.5 w-3.5 shrink-0 text-[#9A6E22]" aria-hidden="true" />
        <span>Quoted</span>
      </span>
    );
  }

  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1D1B]/15 bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#5C5852] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5C5852]" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1D1B]/20 bg-white px-2.5 py-1 text-xs font-semibold text-[#1E1D1B] whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
      <span>Pending Review</span>
    </span>
  );
}

interface BookingCardEditorProps {
  record: EnquiryRecord;
  onSave: (updated: EnquiryRecord) => Promise<void> | void;
  onOpenDrawer: (id: string) => void;
}

function BookingCardEditor({ record, onSave, onOpenDrawer }: BookingCardEditorProps) {
  const [quoteAmountNgn, setQuoteAmountNgn] = useState(record.quoteAmountNgn);
  const [status, setStatus] = useState<OrderStatus>(record.status);
  const [dispatchNotes, setDispatchNotes] = useState(record.dispatchNotes);
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const vc = record.verifiedCount ?? getDefaultVerifiedCount();

  useEffect(() => {
    setQuoteAmountNgn(record.quoteAmountNgn);
    setStatus(record.status);
    setDispatchNotes(record.dispatchNotes);
  }, [record.id, record.quoteAmountNgn, record.status, record.dispatchNotes]);

  const draftRecord: EnquiryRecord = {
    ...record,
    quoteAmountNgn: quoteAmountNgn.replace(/[^\d]/g, ''),
    status,
    dispatchNotes: dispatchNotes.trim(),
  };

  const hasUnsavedChanges =
    draftRecord.quoteAmountNgn !== record.quoteAmountNgn ||
    draftRecord.status !== record.status ||
    draftRecord.dispatchNotes !== record.dispatchNotes.trim();

  const handlePublish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(draftRecord);
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={`p-4 sm:p-6 transition-colors ${
        record.isUrgent && status !== 'Completed' ? 'bg-[#FDF1ED]/45' : 'bg-white'
      }`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Customer, Event, Requested Equipment & Verified Count Status */}
        <div className="space-y-3.5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-sm bg-[#F4EFE8] px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#181715] tabular-nums">
              {record.id}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              {record.isUrgent && status !== 'Completed' && (
                <span className="inline-flex items-center rounded-full bg-[#D9421E] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#FAF7F2] uppercase whitespace-nowrap">
                  URGENT 48H
                </span>
              )}
              <StatusPill status={status} />
            </div>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-[#181715] sm:text-xl">
              {record.fullName}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#5C5852]">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#D9421E]" aria-hidden="true" />
                <span>{record.phone}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#D9421E]" aria-hidden="true" />
                <span>{record.deliveryArea}, Benin City</span>
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#181715] tabular-nums">
              Event Date: {formatShortDate(record.eventDate)} · Driver: {vc.driverAssigned || 'Musa'}
            </p>
          </div>

          <div className="rounded-lg border border-[#1E1D1B]/10 bg-[#FAF7F2] p-3.5 text-xs">
            <p className="font-semibold tracking-wider text-[#5C5852] uppercase">
              Requested Equipment
            </p>
            <p className="mt-1 text-sm font-medium text-[#181715]">
              {record.equipment.length > 0
                ? record.equipment.join(' · ')
                : record.equipmentDetailsText || 'General enquiry'}
            </p>
            {record.notes && (
              <p className="mt-2 whitespace-pre-line border-t border-[#1E1D1B]/10 pt-2 leading-relaxed text-[#5C5852]">
                {record.notes}
              </p>
            )}
          </div>

          {/* Verified Count Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5DDD2] bg-[#F4EFE8] px-3.5 py-2.5 text-xs text-[#181715]">
            <div className="flex items-center gap-1.5 font-medium">
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
              <span>
                Verified Count: Out {vc.deliveryVerified ? '✓' : 'Pending'} · Return{' '}
                {vc.returnVerified ? '✓' : 'Pending'}
              </span>
            </div>
            {(vc.missingItemsCount > 0 || vc.damagedItemsCount > 0) && (
              <span className="font-semibold text-[#C43616] tabular-nums">
                Missing: {vc.missingItemsCount} · Damaged: {vc.damagedItemsCount}
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Inline Quote, Owner Note, Status & Actions */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Quoted Price (₦) */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor={`quote-${record.id}`}
                  className="block text-xs font-semibold tracking-wider text-[#5C5852] uppercase"
                >
                  Quoted Price (₦)
                </label>
                {quoteAmountNgn && (
                  <span className="font-mono text-xs font-semibold text-[#181715] tabular-nums">
                    {formatNaira(quoteAmountNgn)}
                  </span>
                )}
              </div>
              <div className="relative mt-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-sm font-semibold text-[#5C5852]"
                >
                  ₦
                </span>
                <input
                  id={`quote-${record.id}`}
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 285000"
                  value={quoteAmountNgn}
                  onChange={(e) => setQuoteAmountNgn(e.target.value.replace(/[^\d]/g, ''))}
                  className="block min-h-[44px] w-full rounded-md border border-[#1E1D1B]/20 bg-white py-2 pl-7 pr-3 font-mono text-sm text-[#1E1D1B] tabular-nums placeholder:font-sans placeholder:text-[#5C5852]/55 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                />
              </div>
            </div>

            {/* Status Dropdown */}
            <div>
              <label
                htmlFor={`status-${record.id}`}
                className="block text-xs font-semibold tracking-wider text-[#5C5852] uppercase"
              >
                Status
              </label>
              <select
                id={`status-${record.id}`}
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3 py-2 text-sm font-medium text-[#1E1D1B] focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
              >
                {ORDER_STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Owner Note / Confirmed Delivery Window */}
          <div>
            <label
              htmlFor={`note-${record.id}`}
              className="block text-xs font-semibold tracking-wider text-[#5C5852] uppercase"
            >
              Owner Note / Confirmed Delivery Window
            </label>
            <textarea
              id={`note-${record.id}`}
              rows={2}
              placeholder="Share itemized Naira notes or confirmed delivery window after checking with driver Musa..."
              value={dispatchNotes}
              onChange={(e) => setDispatchNotes(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3 py-2 text-sm leading-relaxed text-[#1E1D1B] placeholder:text-[#5C5852]/55 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
            />
          </div>

          {/* Action Row */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={saving}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D9421E] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] disabled:opacity-75 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Publishing…</span>
                </>
              ) : savedFeedback ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Published</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {hasUnsavedChanges ? 'Save & Publish Update *' : 'Save & Publish Update'}
                  </span>
                </>
              )}
            </button>

            <a
              href={buildCustomerWhatsAppQuoteUrl(draftRecord)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border border-[#181715] bg-[#181715] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#2B2825] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Send Quote via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenDrawer(record.id)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Verified Count &amp; Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function OwnerDashboard({
  enquiries,
  inventory,
  isLoadingBookings = false,
  syncSource = 'local',
  syncError = '',
  onRefreshBookings,
  onUpdateEnquiry,
  onAdjustInventory,
  onResetInventory,
  onReturnToWebsite,
  onLockPortal,
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('enquiries');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [exportedFeedback, setExportedFeedback] = useState(false);

  const selectedRecord = useMemo(
    () => enquiries.find((item) => item.id === selectedId) ?? null,
    [enquiries, selectedId]
  );

  const kpis = useMemo(() => {
    const total = enquiries.length;
    const pendingQuotes = enquiries.filter((item) => item.status === 'Pending Review').length;
    const confirmedBookings = enquiries.filter((item) => item.status === 'Confirmed').length;
    const urgentRequests = enquiries.filter(
      (item) => item.isUrgent && item.status !== 'Completed'
    ).length;

    return { total, pendingQuotes, confirmedBookings, urgentRequests };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return enquiries.filter((record) => {
      if (activeFilter === 'Urgent' && !record.isUrgent) {
        return false;
      }
      if (
        activeFilter !== 'All' &&
        activeFilter !== 'Urgent' &&
        record.status !== activeFilter
      ) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        record.id,
        record.fullName,
        record.phone,
        record.deliveryArea,
        record.equipment.join(' '),
        record.equipmentDetailsText || '',
        record.notes,
        record.dispatchNotes,
        record.status,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [enquiries, searchQuery, activeFilter]);

  const handleExportCsv = () => {
    exportEnquiriesToCsv(enquiries);
    setExportedFeedback(true);
    window.setTimeout(() => setExportedFeedback(false), 2400);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF7F2] text-[#1E1D1B]">
      {/* Obsidian Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#181715] text-[#FAF7F2] shadow-xs">
        <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onReturnToWebsite}
              aria-label="Return to PartyPlus Rentals Home"
              className="rounded-xs text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34] cursor-pointer"
            >
              <BrandMark tone="light" showSubtitle={false} />
            </button>
            <span
              aria-hidden="true"
              className="hidden h-6 w-px bg-white/20 sm:inline-block"
            />
            <div className="hidden sm:block min-w-0">
              <p className="truncate text-xs font-semibold tracking-[0.14em] text-[#F08A6E] uppercase">
                OWNER OPERATIONS DASHBOARD
              </p>
              <p className="truncate text-xs text-[#FAF7F2]/70">
                Mr. Ehi Osayande · Driver Musa Dispatch · Aduwawa, Benin City
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRefreshBookings && (
              <button
                type="button"
                onClick={() => void onRefreshBookings()}
                disabled={isLoadingBookings}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-3 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] hover:bg-white/10 disabled:opacity-65 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
              >
                <RefreshCw
                  className={`h-4 w-4 shrink-0 ${isLoadingBookings ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isLoadingBookings ? 'Refreshing…' : 'Refresh'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#D9421E] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              {exportedFeedback ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>CSV Exported</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Export CSV</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReturnToWebsite}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Home className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={onLockPortal}
              aria-label="Lock Owner Portal"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:py-10">
        {(syncError || syncSource === 'local') && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            {syncError
              ? `Using browser backup storage because cloud sync encountered an issue (${syncError}).`
              : 'Cloud sync is not connected in this environment—showing local browser backup records.'}
          </div>
        )}

        {/* Zone 1: Top 4 Essential KPI Cards */}
        <section aria-label="Operations summary metrics">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            <div className="rounded-xl border border-[#1E1D1B]/12 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                Total Enquiries
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.total}
              </p>
            </div>

            <div className="rounded-xl border border-[#1E1D1B]/12 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                Pending Quotes
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.pendingQuotes}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DDD2] bg-[#F4EFE8] p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#181715] uppercase">
                Confirmed Bookings
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.confirmedBookings}
              </p>
            </div>

            <div
              className={`rounded-xl border p-5 sm:p-6 ${
                kpis.urgentRequests > 0
                  ? 'border-[#D9421E]/40 bg-[#FDF1ED]'
                  : 'border-[#1E1D1B]/12 bg-white'
              }`}
            >
              <p className="text-xs font-semibold tracking-[0.14em] text-[#C43616] uppercase">
                Urgent 48H Requests
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.urgentRequests}
              </p>
            </div>
          </div>
        </section>

        {/* Clean Tab Bar: Enquiries vs Stock Overview */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Dashboard sections"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#1E1D1B]/12 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'enquiries'}
              onClick={() => setActiveTab('enquiries')}
              className={`min-h-[44px] rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'enquiries'
                  ? 'bg-[#181715] text-[#FAF7F2]'
                  : 'text-[#5C5852] hover:text-[#181715]'
              }`}
            >
              Enquiries ({enquiries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stock'}
              onClick={() => setActiveTab('stock')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'stock'
                  ? 'bg-[#181715] text-[#FAF7F2]'
                  : 'text-[#5C5852] hover:text-[#181715]'
              }`}
            >
              <Package
                className={`h-4 w-4 shrink-0 ${
                  activeTab === 'stock' ? 'text-[#E85A34]' : 'text-[#5C5852]'
                }`}
                aria-hidden="true"
              />
              <span>Stock Overview</span>
            </button>
          </div>

          <p className="text-xs text-[#5C5852]">
            Delivery schedules are confirmed manually with driver Musa—never automated.
          </p>
        </div>

        {/* Zone 2: Live Enquiries List OR Tabbed Stock Overview */}
        <AnimatePresence mode="wait">
          {activeTab === 'enquiries' ? (
            <motion.section
              key="enquiries-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              aria-labelledby="dispatch-table-heading"
              className="overflow-hidden rounded-xl border border-[#1E1D1B]/12 bg-white"
            >
              {/* Clean Search & Filter Bar */}
              <div className="space-y-4 border-b border-[#1E1D1B]/10 bg-[#FAF7F2]/70 px-4 py-5 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h1
                    id="dispatch-table-heading"
                    className="font-serif text-xl font-semibold text-[#181715] sm:text-2xl"
                  >
                    Live Enquiries
                  </h1>

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-72">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5852]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search ref code, client, area…"
                        aria-label="Search enquiries"
                        className="min-h-[44px] w-full rounded-md border border-[#1E1D1B]/18 bg-white py-2 pl-9 pr-3.5 text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/65 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                      />
                    </div>

                    {onRefreshBookings && (
                      <button
                        type="button"
                        onClick={() => void onRefreshBookings()}
                        disabled={isLoadingBookings}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#F4EFE8] disabled:opacity-65 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isLoadingBookings ? 'animate-spin text-[#D9421E]' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{isLoadingBookings ? 'Syncing…' : 'Refresh'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  role="group"
                  aria-label="Filter enquiries by status"
                  className="flex flex-wrap items-center gap-2"
                >
                  {FILTER_TABS.map((tab) => {
                    const isActive = activeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveFilter(tab.id)}
                        className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] ${
                          isActive
                            ? 'border-[#181715] bg-[#181715] text-[#FAF7F2]'
                            : 'border-[#1E1D1B]/14 bg-white text-[#5C5852] hover:border-[#181715]/45 hover:text-[#181715]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isLoadingBookings && enquiries.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <Loader2
                    className="mx-auto h-6 w-6 animate-spin text-[#D9421E]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-medium text-[#181715]">
                    Loading live bookings…
                  </p>
                </div>
              ) : filteredEnquiries.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="font-serif text-lg font-semibold text-[#181715]">
                    No matching enquiries found
                  </p>
                  <p className="mt-1.5 text-sm text-[#5C5852]">
                    Adjust your search or clear the active filter to view all bookings.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveFilter('All');
                    }}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#181715] bg-white px-4 py-2 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#1E1D1B]/12">
                  {filteredEnquiries.map((record) => (
                    <BookingCardEditor
                      key={record.id}
                      record={record}
                      onSave={onUpdateEnquiry}
                      onOpenDrawer={setSelectedId}
                    />
                  ))}
                </div>
              )}
            </motion.section>
          ) : (
            <motion.section
              key="stock-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              aria-labelledby="inventory-tracker-heading"
              className="overflow-hidden rounded-xl border border-[#1E1D1B]/12 bg-white"
            >
              <div className="flex flex-col gap-3 border-b border-[#1E1D1B]/10 bg-[#FAF7F2]/70 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <h2
                    id="inventory-tracker-heading"
                    className="font-serif text-xl font-semibold text-[#181715] sm:text-2xl"
                  >
                    Aduwawa Yard Stock Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C5852]">
                    Review available stock at a glance before approving orders.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onResetInventory}
                  className="inline-flex min-h-[42px] w-fit items-center gap-1.5 rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#181715] hover:border-[#181715] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset Stock Counts</span>
                </button>
              </div>

              <div className="grid grid-cols-1 divide-y divide-[#1E1D1B]/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
                {inventory.map((item) => {
                  const available = Math.max(0, item.totalStock - item.allocated);
                  const availabilityPct = Math.round((available / item.totalStock) * 100);
                  const statusText =
                    availabilityPct === 0
                      ? 'Fully Booked'
                      : availabilityPct <= 25
                        ? 'Low Stock'
                        : 'Available';

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between border-b border-[#1E1D1B]/10 p-5 sm:border-r lg:border-b-0 lg:border-r-0"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-serif text-base font-semibold text-[#181715]">
                            {item.name}
                          </h3>
                          <span
                            className={`text-[11px] font-semibold whitespace-nowrap ${
                              availabilityPct <= 25 ? 'text-[#C43616]' : 'text-[#5C5852]'
                            }`}
                          >
                            {statusText}
                          </span>
                        </div>

                        <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums">
                          {available.toLocaleString()}
                          <span className="ml-1.5 font-sans text-xs font-medium text-[#5C5852]">
                            / {item.totalStock.toLocaleString()} {item.unitLabel}
                          </span>
                        </p>

                        <div
                          aria-hidden="true"
                          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F4EFE8]"
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              availabilityPct <= 25 ? 'bg-[#D9421E]' : 'bg-[#181715]'
                            }`}
                            style={{ width: `${availabilityPct}%` }}
                          />
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-[#5C5852]">
                          {item.yardNote}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#1E1D1B]/10 pt-3.5 text-xs">
                        <span className="text-[#5C5852] tabular-nums">
                          Booked:{' '}
                          <strong className="text-[#181715]">
                            {item.allocated.toLocaleString()}
                          </strong>
                        </span>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAdjustInventory(item.id, -item.step)}
                            disabled={item.allocated <= 0}
                            aria-label={`Release ${item.step} ${item.name}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-[#FAF7F2] text-[#181715] hover:bg-[#F4EFE8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdjustInventory(item.id, item.step)}
                            disabled={item.allocated >= item.totalStock}
                            aria-label={`Allocate ${item.step} ${item.name}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-[#FAF7F2] text-[#181715] hover:bg-[#F4EFE8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Zone 3: Slide-Over Order Management & Verified Count Drawer */}
      <DispatchDrawer
        record={selectedRecord}
        onClose={() => setSelectedId(null)}
        onGoHome={onReturnToWebsite}
        onSave={onUpdateEnquiry}
      />
    </div>
  );
}
