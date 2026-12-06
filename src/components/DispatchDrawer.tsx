import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Truck,
  X,
} from 'lucide-react';
import {
  ORDER_STATUS_OPTIONS,
  buildCustomerWhatsAppQuoteUrl,
  formatNaira,
  formatShortDate,
  getDefaultVerifiedCount,
  type EnquiryRecord,
  type OrderStatus,
  type VerifiedCountTracking,
} from '../data/dashboardStore';

interface DispatchDrawerProps {
  record: EnquiryRecord | null;
  onClose: () => void;
  onGoHome: () => void;
  onSave: (updated: EnquiryRecord) => Promise<void> | void;
}

function buildOwnerUpdateSummary(
  record: EnquiryRecord,
  status: OrderStatus,
  quoteAmountNgn: string,
  dispatchNotes: string,
  isUrgent: boolean,
  verifiedCount: VerifiedCountTracking
): string {
  const lines = [
    `PartyPlus Rentals — Booking Update (${record.id})`,
    '----------------------------------------',
    `Client: ${record.fullName} (${record.phone})`,
    `Event Date: ${formatShortDate(record.eventDate)}`,
    `Benin City Area: ${record.deliveryArea}`,
    `Priority: ${isUrgent ? 'URGENT 48H' : 'Standard'}`,
    `Status: ${status}`,
    `Driver Assigned: ${verifiedCount.driverAssigned || 'Musa'}`,
    `Equipment: ${record.equipment.length > 0 ? record.equipment.join(', ') : record.equipmentDetailsText || 'General enquiry'}`,
    `Quoted Price (₦): ${quoteAmountNgn ? formatNaira(quoteAmountNgn) : 'Pending custom quote'}`,
    `Verified Count: Delivery ${verifiedCount.deliveryVerified ? 'Verified' : 'Pending'} | Return ${verifiedCount.returnVerified ? 'Verified' : 'Pending'}`,
  ];

  if (verifiedCount.missingItemsCount > 0 || verifiedCount.damagedItemsCount > 0) {
    lines.push(
      `Return Discrepancy: Missing (${verifiedCount.missingItemsCount}), Damaged (${verifiedCount.damagedItemsCount})`
    );
  }

  if (dispatchNotes.trim()) {
    lines.push('', `Owner Note / Delivery Window: ${dispatchNotes.trim()}`);
  }

  lines.push(
    '',
    'Coordinated personally by Mr. Ehi Osayande (Aduwawa, Benin City). Delivery schedule confirmed directly through driver coordination.'
  );

  return lines.join('\n');
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function DispatchDrawer({
  record,
  onClose,
  onGoHome,
  onSave,
}: DispatchDrawerProps) {
  const [status, setStatus] = useState<OrderStatus>('Pending Review');
  const [quoteAmountNgn, setQuoteAmountNgn] = useState('');
  const [dispatchNotes, setDispatchNotes] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [verifiedCount, setVerifiedCount] = useState<VerifiedCountTracking>(
    getDefaultVerifiedCount()
  );
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  useEffect(() => {
    if (!record) return;
    setStatus(record.status);
    setQuoteAmountNgn(record.quoteAmountNgn);
    setDispatchNotes(record.dispatchNotes);
    setIsUrgent(record.isUrgent);
    setVerifiedCount(record.verifiedCount ?? getDefaultVerifiedCount());
    setSaving(false);
    setSavedFeedback(false);
    setCopiedFeedback(false);
  }, [record]);

  useEffect(() => {
    if (!record) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [record, onClose]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!record || saving) return;

    setSaving(true);
    try {
      await onSave({
        ...record,
        status,
        quoteAmountNgn: quoteAmountNgn.replace(/[^\d]/g, ''),
        dispatchNotes: dispatchNotes.trim(),
        isUrgent,
        verifiedCount,
      });
      setSavedFeedback(true);
      window.setTimeout(() => {
        setSavedFeedback(false);
      }, 2400);
    } finally {
      setSaving(false);
    }
  };

  const draftRecord: EnquiryRecord | null = record
    ? {
        ...record,
        status,
        quoteAmountNgn: quoteAmountNgn.replace(/[^\d]/g, ''),
        dispatchNotes: dispatchNotes.trim(),
        isUrgent,
        verifiedCount,
      }
    : null;

  const summaryText = record
    ? buildOwnerUpdateSummary(
        record,
        status,
        quoteAmountNgn,
        dispatchNotes,
        isUrgent,
        verifiedCount
      )
    : '';
  const whatsappHref = draftRecord ? buildCustomerWhatsAppQuoteUrl(draftRecord) : '#';

  const handleCopyUpdate = async () => {
    const ok = await copyToClipboard(summaryText);
    if (ok) {
      setCopiedFeedback(true);
      window.setTimeout(() => setCopiedFeedback(false), 2400);
    }
  };

  return (
    <AnimatePresence>
      {record && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dispatch-drawer-title"
          className="fixed inset-0 z-[10000] flex justify-end"
        >
          {/* Animated Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#11100F]/70 backdrop-blur-xs"
          />

          {/* Slide-over Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#1E1D1B]/20 bg-[#FAF7F2] shadow-2xl"
          >
            {/* Obsidian Drawer Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#181715] px-4 py-4 text-[#FAF7F2] sm:px-6 sm:py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold tracking-wider text-[#F08A6E] tabular-nums">
                    {record.id}
                  </span>
                  {isUrgent && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#D9421E] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FAF7F2] uppercase">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Urgent 48H</span>
                    </span>
                  )}
                </div>
                <h2
                  id="dispatch-drawer-title"
                  className="mt-1 font-serif text-xl font-semibold text-[#FAF7F2] sm:text-2xl"
                >
                  Order &amp; Verified Count
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoHome();
                  }}
                  aria-label="Return to Home landing page"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/20 px-3 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Home className="h-3.5 w-3.5 text-[#E85A34]" aria-hidden="true" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close order management drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5 pb-12 sm:px-6 sm:py-6">
              {/* Client & Event Overview */}
              <div className="rounded-xl border border-[#1E1D1B]/12 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#181715]">
                      {record.fullName}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#5C5852] tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-[#D9421E]" aria-hidden="true" />
                      <span>{record.phone}</span>
                    </p>
                    {record.email && (
                      <p className="mt-0.5 text-xs text-[#5C5852]">{record.email}</p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[11px] font-semibold tracking-wider text-[#5C5852] uppercase">
                      Event Date
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#181715] tabular-nums">
                      {formatShortDate(record.eventDate)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#5C5852]">
                      <MapPin className="h-3 w-3 text-[#D9421E]" aria-hidden="true" />
                      <span>{record.deliveryArea}, Benin City</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#1E1D1B]/10 pt-3.5 text-xs">
                  <p className="font-semibold tracking-wider text-[#5C5852] uppercase">
                    Equipment Requested
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1E1D1B]">
                    {record.equipment.length > 0
                      ? record.equipment.join(' · ')
                      : record.equipmentDetailsText || 'Not specified'}
                  </p>
                </div>

                {record.notes && (
                  <div className="mt-3.5 border-t border-[#1E1D1B]/10 pt-3.5 text-xs">
                    <p className="font-semibold tracking-wider text-[#5C5852] uppercase">
                      Customer Quantities &amp; Venue Notes
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#5C5852]">
                      {record.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Owner Coordination Form */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Manual Delivery Rule Notice */}
                <div className="flex items-start gap-3 rounded-lg border border-[#E5DDD2] bg-[#F4EFE8] p-4 text-xs leading-relaxed text-[#181715]">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D9421E]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Driver Dispatch Rule (Driver Musa)</p>
                    <p className="mt-0.5 text-[#5C5852]">
                      Confirm vehicle routing and stock with driver Musa before setting status to{' '}
                      <strong>Confirmed</strong>. Never promise automated delivery times.
                    </p>
                  </div>
                </div>

                {/* Order Status + Assigned Driver */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="dispatch-status"
                      className="block text-sm font-semibold text-[#1E1D1B]"
                    >
                      Order Status
                    </label>
                    <select
                      id="dispatch-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as OrderStatus)}
                      className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E1D1B] focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                    >
                      {ORDER_STATUS_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="dispatch-driver"
                      className="block text-sm font-semibold text-[#1E1D1B]"
                    >
                      Assigned Driver
                    </label>
                    <input
                      id="dispatch-driver"
                      type="text"
                      value={verifiedCount.driverAssigned}
                      onChange={(e) =>
                        setVerifiedCount((prev) => ({
                          ...prev,
                          driverAssigned: e.target.value,
                        }))
                      }
                      placeholder="Musa"
                      className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                    />
                  </div>
                </div>

                {/* Quoted Price (₦) */}
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="dispatch-quote"
                      className="block text-sm font-semibold text-[#1E1D1B]"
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
                      className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-semibold text-[#5C5852]"
                    >
                      ₦
                    </span>
                    <input
                      id="dispatch-quote"
                      type="text"
                      inputMode="numeric"
                      placeholder="e.g. 285000"
                      value={quoteAmountNgn}
                      onChange={(e) => setQuoteAmountNgn(e.target.value.replace(/[^\d]/g, ''))}
                      className="block min-h-[46px] w-full rounded-md border border-[#1E1D1B]/20 bg-white py-2.5 pl-8 pr-3.5 font-mono text-sm text-[#1E1D1B] tabular-nums placeholder:font-sans placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                    />
                  </div>
                </div>

                {/* Verified Count Checklist (Delivery, Return, Missing/Damaged) */}
                <div className="rounded-xl border border-[#1E1D1B]/14 bg-white p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-[#D9421E]" aria-hidden="true" />
                    <h3 className="font-serif text-base font-semibold text-[#181715]">
                      Verified Count Checklist
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-md border border-[#1E1D1B]/16 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#181715]">
                      <span>Delivery Count Verified</span>
                      <input
                        type="checkbox"
                        checked={verifiedCount.deliveryVerified}
                        onChange={(e) =>
                          setVerifiedCount((prev) => ({
                            ...prev,
                            deliveryVerified: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#D9421E]"
                      />
                    </label>

                    <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-md border border-[#1E1D1B]/16 bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#181715]">
                      <span>Return / Pickup Verified</span>
                      <input
                        type="checkbox"
                        checked={verifiedCount.returnVerified}
                        onChange={(e) =>
                          setVerifiedCount((prev) => ({
                            ...prev,
                            returnVerified: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#D9421E]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="vc-missing"
                        className="block text-xs font-semibold text-[#5C5852]"
                      >
                        Missing Items Count
                      </label>
                      <input
                        id="vc-missing"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={9999}
                        value={verifiedCount.missingItemsCount}
                        onChange={(e) =>
                          setVerifiedCount((prev) => ({
                            ...prev,
                            missingItemsCount: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="mt-1 block min-h-[44px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#181715] focus:border-[#181715] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="vc-damaged"
                        className="block text-xs font-semibold text-[#5C5852]"
                      >
                        Damaged Items Count
                      </label>
                      <input
                        id="vc-damaged"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={9999}
                        value={verifiedCount.damagedItemsCount}
                        onChange={(e) =>
                          setVerifiedCount((prev) => ({
                            ...prev,
                            damagedItemsCount: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="mt-1 block min-h-[44px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#181715] focus:border-[#181715] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="vc-condition-note"
                      className="block text-xs font-semibold text-[#5C5852]"
                    >
                      Count &amp; Condition Notes (Missing / Damaged Details)
                    </label>
                    <input
                      id="vc-condition-note"
                      type="text"
                      placeholder="e.g. All 200 chairs returned intact; 1 canopy weight accounted for"
                      value={verifiedCount.conditionNote}
                      onChange={(e) =>
                        setVerifiedCount((prev) => ({
                          ...prev,
                          conditionNote: e.target.value,
                        }))
                      }
                      className="mt-1 block min-h-[44px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3 py-2 text-xs sm:text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Owner Note / Confirmed Delivery Window */}
                <div>
                  <label
                    htmlFor="dispatch-notes"
                    className="block text-sm font-semibold text-[#1E1D1B]"
                  >
                    Owner Note / Confirmed Delivery Window
                  </label>
                  <textarea
                    id="dispatch-notes"
                    rows={3}
                    placeholder="Enter quote breakdown, vehicle notes, or confirmed delivery window once coordinated with driver Musa..."
                    value={dispatchNotes}
                    onChange={(e) => setDispatchNotes(e.target.value)}
                    className="mt-1.5 block w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                  />
                </div>

                {/* Urgent Flag Toggle */}
                <label className="flex min-h-[46px] cursor-pointer items-center justify-between gap-3 rounded-md border border-[#1E1D1B]/16 bg-white px-4 py-3 text-sm">
                  <span className="font-medium text-[#1E1D1B]">
                    Urgent 48H Priority Flag
                  </span>
                  <input
                    type="checkbox"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                    className="h-4 w-4 rounded-xs accent-[#D9421E]"
                  />
                </label>

                {/* Save Action */}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] disabled:opacity-75 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>Publishing Update…</span>
                    </>
                  ) : savedFeedback ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Update Published</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Save &amp; Publish Update</span>
                    </>
                  )}
                </button>

                {/* Send Quote via WhatsApp + Copy Update */}
                <div className="border-t border-[#1E1D1B]/12 pt-5">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                    Client Notification
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border border-[#181715] bg-[#181715] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#2B2825] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
                      <span>Send Quote via WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyUpdate}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#1E1D1B]/20 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#1E1D1B] hover:border-[#181715] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                    >
                      {copiedFeedback ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Copy Update</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
