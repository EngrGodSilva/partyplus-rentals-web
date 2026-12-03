import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Lock,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  Truck,
} from 'lucide-react';
import {
  exportEnquiriesToCsv,
  formatNaira,
  formatShortDate,
  type EnquiryRecord,
  type InventoryItem,
  type OrderStatus,
} from '../data/dashboardStore';
import { BrandMark } from './BrandMark';
import { DispatchDrawer } from './DispatchDrawer';

interface OwnerDashboardProps {
  enquiries: EnquiryRecord[];
  inventory: InventoryItem[];
  onUpdateEnquiry: (updated: EnquiryRecord) => void;
  onAdjustInventory: (itemId: string, deltaAllocated: number) => void;
  onResetInventory: () => void;
  onReturnToWebsite: () => void;
  onLockPortal: () => void;
}

type FilterOption = 'All' | 'Urgent' | OrderStatus;
type DashboardTab = 'enquiries' | 'stock';

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Urgent', label: 'URGENT 48H' },
  { id: 'New', label: 'New' },
  { id: 'Quoted', label: 'Quoted' },
  { id: 'Confirmed', label: 'Confirmed' },
  { id: 'Completed', label: 'Completed' },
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
      <span>New</span>
    </span>
  );
}

export function OwnerDashboard({
  enquiries,
  inventory,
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
    const pendingQuotes = enquiries.filter((item) => item.status === 'New').length;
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
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E1D1B]">
      {/* Obsidian Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#181715] text-[#FAF7F2] shadow-xs">
        <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onReturnToWebsite}
              aria-label="Return to PartyPlus Rentals public website"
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
                Mr. Ehi Osayande · Aduwawa Hub, Benin City
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#D9421E] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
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
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Public Site</span>
            </button>

            <button
              type="button"
              onClick={onLockPortal}
              aria-label="Lock Owner Portal"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-white/20 px-3 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:py-10">
        {/* Zone 1: Top 4 Essential KPI Cards — Spacious & Uncluttered */}
        <section aria-label="Operations summary metrics">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            <div className="rounded-xl border border-[#1E1D1B]/12 bg-white p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                Total Enquiries
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.total}
              </p>
            </div>

            <div className="rounded-xl border border-[#1E1D1B]/12 bg-white p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                Pending Quotes
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.pendingQuotes}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DDD2] bg-[#F4EFE8] p-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#181715] uppercase">
                Confirmed Bookings
              </p>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#181715] tabular-nums sm:text-4xl">
                {kpis.confirmedBookings}
              </p>
            </div>

            <div
              className={`rounded-xl border p-6 ${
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
              className={`min-h-[40px] rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
            Delivery schedules are confirmed manually via driver coordination—never automated.
          </p>
        </div>

        {/* Zone 2: Spacious Enquiries Table OR Tabbed Stock Overview */}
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
              <div className="space-y-4 border-b border-[#1E1D1B]/10 bg-[#FAF7F2]/70 px-5 py-5 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h1
                    id="dispatch-table-heading"
                    className="font-serif text-xl font-semibold text-[#181715] sm:text-2xl"
                  >
                    Live Enquiries
                  </h1>

                  <div className="relative w-full sm:w-72">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5852]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search client, phone, area…"
                      aria-label="Search enquiries"
                      className="min-h-[42px] w-full rounded-md border border-[#1E1D1B]/18 bg-white py-2 pl-9 pr-3.5 text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/65 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                    />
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
                        className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] ${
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

              {filteredEnquiries.length === 0 ? (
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
                    className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#181715] bg-white px-4 py-2 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Spacious Desktop Table — Primary Columns Only */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#1E1D1B]/10 bg-[#FAF7F2]/50 text-[11px] font-semibold tracking-[0.12em] text-[#5C5852] uppercase">
                          <th scope="col" className="py-3.5 pl-6 pr-4">
                            Customer &amp; Phone
                          </th>
                          <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                            Event Date &amp; Benin City Area
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Equipment Summary
                          </th>
                          <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                            Priority / Status
                          </th>
                          <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E1D1B]/10">
                        {filteredEnquiries.map((record) => (
                          <tr
                            key={record.id}
                            className={`align-middle transition-colors duration-150 hover:bg-[#FAF7F2]/80 ${
                              record.isUrgent && record.status !== 'Completed'
                                ? 'bg-[#FDF1ED]/45'
                                : 'bg-white'
                            }`}
                          >
                            <td className="py-4 pl-6 pr-4">
                              <p className="font-semibold text-[#181715]">{record.fullName}</p>
                              <p className="mt-0.5 text-xs text-[#5C5852] tabular-nums">
                                {record.phone}
                              </p>
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap">
                              <p className="font-medium text-[#181715] tabular-nums">
                                {formatShortDate(record.eventDate)}
                              </p>
                              <p className="mt-0.5 text-xs text-[#5C5852]">{record.deliveryArea}</p>
                            </td>

                            <td className="max-w-[260px] px-4 py-4">
                              <p className="truncate text-sm font-medium text-[#1E1D1B]">
                                {record.equipment.length > 0
                                  ? record.equipment.join(' · ')
                                  : 'General enquiry'}
                              </p>
                              {record.quoteAmountNgn && (
                                <p className="mt-0.5 font-mono text-xs font-semibold text-[#181715] tabular-nums">
                                  Quote: {formatNaira(record.quoteAmountNgn)}
                                </p>
                              )}
                            </td>

                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {record.isUrgent && record.status !== 'Completed' && (
                                  <span className="inline-flex items-center rounded-full bg-[#D9421E] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#FAF7F2] uppercase whitespace-nowrap">
                                    URGENT 48H
                                  </span>
                                )}
                                <StatusPill status={record.status} />
                              </div>
                            </td>

                            <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedId(record.id)}
                                className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[#181715] bg-white px-4 py-1.5 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Clean Cards (375px-friendly) */}
                  <div className="divide-y divide-[#1E1D1B]/10 md:hidden">
                    {filteredEnquiries.map((record) => (
                      <article
                        key={record.id}
                        className={`p-5 ${
                          record.isUrgent && record.status !== 'Completed'
                            ? 'bg-[#FDF1ED]/55'
                            : 'bg-white'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h2 className="font-serif text-lg font-semibold text-[#181715]">
                              {record.fullName}
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5C5852] tabular-nums">
                              {record.phone}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {record.isUrgent && record.status !== 'Completed' && (
                              <span className="inline-flex items-center rounded-full bg-[#D9421E] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#FAF7F2] uppercase">
                                URGENT 48H
                              </span>
                            )}
                            <StatusPill status={record.status} />
                          </div>
                        </div>

                        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5852]">
                          <span className="font-semibold text-[#181715] tabular-nums">
                            {formatShortDate(record.eventDate)}
                          </span>
                          <span aria-hidden="true" className="text-[#D9421E]">
                            ·
                          </span>
                          <span className="font-medium text-[#181715]">{record.deliveryArea}</span>
                          {record.quoteAmountNgn && (
                            <>
                              <span aria-hidden="true" className="text-[#D9421E]">
                                ·
                              </span>
                              <span className="font-mono font-semibold text-[#181715] tabular-nums">
                                {formatNaira(record.quoteAmountNgn)}
                              </span>
                            </>
                          )}
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-[#5C5852]">
                          {record.equipment.join(' · ')}
                        </p>

                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={() => setSelectedId(record.id)}
                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#181715] bg-white px-4 py-2 text-sm font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors cursor-pointer"
                          >
                            Manage
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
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
              <div className="flex flex-col gap-3 border-b border-[#1E1D1B]/10 bg-[#FAF7F2]/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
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
                  className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#181715] hover:border-[#181715] transition-colors whitespace-nowrap cursor-pointer"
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
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustInventory(item.id, -item.step)}
                            disabled={item.allocated <= 0}
                            aria-label={`Release ${item.step} ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-[#FAF7F2] text-[#181715] hover:bg-[#F4EFE8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdjustInventory(item.id, item.step)}
                            disabled={item.allocated >= item.totalStock}
                            aria-label={`Allocate ${item.step} ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-[#FAF7F2] text-[#181715] hover:bg-[#F4EFE8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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

      {/* Zone 3: Slide-Over Order Management Drawer */}
      <DispatchDrawer
        record={selectedRecord}
        onClose={() => setSelectedId(null)}
        onSave={onUpdateEnquiry}
      />
    </div>
  );
}
