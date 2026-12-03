import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Copy,
  MapPin,
  Phone,
  Save,
  Send,
  Truck,
  X,
} from 'lucide-react';
import {
  ORDER_STATUS_OPTIONS,
  formatNaira,
  formatShortDate,
  type EnquiryRecord,
  type OrderStatus,
} from '../data/dashboardStore';

interface DispatchDrawerProps {
  record: EnquiryRecord | null;
  onClose: () => void;
  onSave: (updated: EnquiryRecord) => void;
}

function buildOwnerTelegramUpdate(
  record: EnquiryRecord,
  status: OrderStatus,
  quoteAmountNgn: string,
  dispatchNotes: string,
  isUrgent: boolean
): string {
  const lines = [
    `PartyPlus Rentals — Order Update (${record.id})`,
    '----------------------------------------',
    `Client: ${record.fullName} (${record.phone})`,
    `Event Date: ${formatShortDate(record.eventDate)}`,
    `Benin City Area: ${record.deliveryArea}`,
    `Priority: ${isUrgent ? 'URGENT 48H' : 'Standard'}`,
    `Status: ${status}`,
    `Equipment: ${record.equipment.join(', ')}`,
    `Quote Amount: ${quoteAmountNgn ? formatNaira(quoteAmountNgn) : 'Pending custom quote'}`,
  ];

  if (dispatchNotes.trim()) {
    lines.push('', `Dispatch Notes: ${dispatchNotes.trim()}`);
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

export function DispatchDrawer({ record, onClose, onSave }: DispatchDrawerProps) {
  const [status, setStatus] = useState<OrderStatus>('New');
  const [quoteAmountNgn, setQuoteAmountNgn] = useState('');
  const [dispatchNotes, setDispatchNotes] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  useEffect(() => {
    if (!record) return;
    setStatus(record.status);
    setQuoteAmountNgn(record.quoteAmountNgn);
    setDispatchNotes(record.dispatchNotes);
    setIsUrgent(record.isUrgent);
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!record) return;
    onSave({
      ...record,
      status,
      quoteAmountNgn: quoteAmountNgn.replace(/[^\d]/g, ''),
      dispatchNotes: dispatchNotes.trim(),
      isUrgent,
    });
    setSavedFeedback(true);
    window.setTimeout(() => {
      setSavedFeedback(false);
    }, 2200);
  };

  const telegramUpdateText = record
    ? buildOwnerTelegramUpdate(record, status, quoteAmountNgn, dispatchNotes, isUrgent)
    : '';
  const shareOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://partyplusrentals.com';
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareOrigin
  )}&text=${encodeURIComponent(telegramUpdateText)}`;

  const handleCopyUpdate = async () => {
    const ok = await copyToClipboard(telegramUpdateText);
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
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#181715] px-5 py-5 text-[#FAF7F2] sm:px-6">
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
                  Order Management
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close order management drawer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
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
                    {record.equipment.length > 0 ? record.equipment.join(' · ') : 'Not specified'}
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
                    <p className="font-semibold">Manual Delivery Schedule Rule</p>
                    <p className="mt-0.5 text-[#5C5852]">
                      Confirm vehicle routing and availability through direct driver coordination
                      before setting status to <strong>Confirmed</strong>. Never promise automated
                      delivery hours.
                    </p>
                  </div>
                </div>

                {/* Order Status */}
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

                {/* Custom Quote Amount (₦) */}
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="dispatch-quote"
                      className="block text-sm font-semibold text-[#1E1D1B]"
                    >
                      Custom Quote Amount (₦)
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

                {/* Manual Delivery Schedule Notes */}
                <div>
                  <label
                    htmlFor="dispatch-notes"
                    className="block text-sm font-semibold text-[#1E1D1B]"
                  >
                    Manual Delivery Schedule &amp; Dispatch Notes
                  </label>
                  <textarea
                    id="dispatch-notes"
                    rows={4}
                    placeholder="Log route details, vehicle assignment, gate clearance instructions, and manual schedule confirmed with our dispatch team..."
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
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
                >
                  {savedFeedback ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Changes Saved</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Save Order Update</span>
                    </>
                  )}
                </button>

                {/* Send / Copy Telegram Update */}
                <div className="border-t border-[#1E1D1B]/12 pt-5">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                    Share Update
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md border border-[#181715] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                    >
                      <Send className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
                      <span>Send Telegram Update</span>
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
