import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  Truck,
  X,
} from 'lucide-react';
import {
  buildOwnerFollowupWhatsAppUrl,
  fetchBookingByReferenceCode,
  formatNaira,
  formatShortDate,
  type EnquiryRecord,
  type OrderStatus,
} from '../data/dashboardStore';

interface TrackBookingModalProps {
  isOpen: boolean;
  initialReferenceCode?: string;
  onClose: () => void;
  onGoHome: () => void;
}

function StatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#181715]/25 bg-[#F4EFE8] px-3 py-1 text-xs font-semibold text-[#181715] whitespace-nowrap">
        <Truck className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
        <span>Confirmed</span>
      </span>
    );
  }

  if (status === 'Quoted') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8963E]/50 bg-[#FAF4E8] px-3 py-1 text-xs font-semibold text-[#7A5616] whitespace-nowrap">
        <FileText className="h-3.5 w-3.5 shrink-0 text-[#9A6E22]" aria-hidden="true" />
        <span>Quoted</span>
      </span>
    );
  }

  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1D1B]/18 bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#5C5852] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5C5852]" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1D1B]/20 bg-white px-3 py-1 text-xs font-semibold text-[#1E1D1B] whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
      <span>Pending Review</span>
    </span>
  );
}

export function TrackBookingModal({
  isOpen,
  initialReferenceCode = '',
  onClose,
  onGoHome,
}: TrackBookingModalProps) {
  const [referenceInput, setReferenceInput] = useState(initialReferenceCode);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [booking, setBooking] = useState<EnquiryRecord | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const performLookup = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      setValidationError('Please enter your booking reference code (e.g. PP-MX7PGC9Y).');
      return;
    }

    setValidationError('');
    setLoading(true);
    setHasSearched(true);

    const result = await fetchBookingByReferenceCode(cleaned);
    setBooking(result.record);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (initialReferenceCode.trim()) {
      const upper = initialReferenceCode.trim().toUpperCase();
      setReferenceInput(upper);
      void performLookup(upper);
    } else {
      setValidationError('');
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
    }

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
  }, [isOpen, initialReferenceCode, onClose, performLookup]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await performLookup(referenceInput);
  };

  const renderDeliveryNote = (record: EnquiryRecord) => {
    const hasOwnerNote = Boolean(record.dispatchNotes.trim());
    if (record.status === 'Pending Review' && !hasOwnerNote) {
      return 'Awaiting confirmation — delivery times are never promised online and are only posted after Mr. Ehi Osayande confirms availability with the driver.';
    }
    if (hasOwnerNote) {
      return record.dispatchNotes;
    }
    return 'Quote shared — exact delivery schedule will appear here once Mr. Ehi confirms routing with our driver.';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="track-booking-title"
          className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6"
        >
          {/* Animated Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#11100F]/75 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#1E1D1B]/20 bg-[#FAF7F2] shadow-2xl"
          >
            {/* Obsidian Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#181715] px-4 py-4 text-[#FAF7F2] sm:px-7 sm:py-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#F08A6E] uppercase">
                  PartyPlus Rentals · Live Booking Lookup
                </p>
                <h2
                  id="track-booking-title"
                  className="mt-1 font-serif text-xl font-semibold text-[#FAF7F2] sm:text-2xl"
                >
                  Track My Booking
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
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/20 px-3 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <Home className="h-3.5 w-3.5 text-[#E85A34]" aria-hidden="true" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close track booking modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-4 py-5 pb-10 sm:px-7 sm:py-7">
              <p className="text-sm leading-relaxed text-[#5C5852]">
                Enter your booking reference code (for example,{' '}
                <span className="font-mono font-semibold text-[#181715]">PP-MX7PGC9Y</span>) to
                view your live booking status, Mr. Ehi&apos;s Naira (₦) quote, and confirmed
                delivery note.
              </p>

              <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5852]"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    type="text"
                    value={referenceInput}
                    onChange={(event) => {
                      setReferenceInput(event.target.value.toUpperCase());
                      if (validationError) setValidationError('');
                    }}
                    placeholder="Enter Reference Code (e.g. PP-MX7PGC9Y)"
                    aria-label="Booking reference code"
                    className="min-h-[48px] w-full rounded-md border border-[#1E1D1B]/20 bg-white py-2.5 pl-10 pr-3.5 font-mono text-sm uppercase tracking-wider text-[#181715] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#D9421E] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>Checking…</span>
                    </>
                  ) : (
                    <span>Check Status</span>
                  )}
                </button>
              </form>

              {validationError && (
                <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </p>
              )}

              {/* Lookup Result States */}
              <div className="mt-6">
                {loading && (
                  <div className="rounded-xl border border-[#E5DDD2] bg-white p-6 text-center">
                    <Loader2
                      className="mx-auto h-6 w-6 animate-spin text-[#D9421E]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium text-[#181715]">
                      Fetching live booking status…
                    </p>
                  </div>
                )}

                {!loading && hasSearched && !booking && (
                  <div className="rounded-xl border border-[#E5DDD2] bg-white p-6 text-center">
                    <p className="font-serif text-lg font-semibold text-[#181715]">
                      No booking found for &ldquo;{referenceInput.trim().toUpperCase()}&rdquo;
                    </p>
                    <p className="mt-1.5 text-sm text-[#5C5852]">
                      Double-check the reference code from your confirmation screen (format:{' '}
                      <span className="font-mono text-[#181715]">PP-XXXXXXXX</span>) and try again.
                    </p>
                  </div>
                )}

                {!loading && booking && (
                  <div className="overflow-hidden rounded-xl border border-[#E5DDD2] bg-white">
                    {/* Top Status Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD2] bg-[#F4EFE8] px-5 py-4 sm:px-6">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                          Reference Code
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-bold tracking-wider text-[#181715] tabular-nums">
                          {booking.id}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {booking.isUrgent && booking.status !== 'Completed' && (
                          <span className="inline-flex items-center rounded-full bg-[#D9421E] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#FAF7F2] uppercase whitespace-nowrap">
                            URGENT 48H
                          </span>
                        )}
                        <StatusBadge status={booking.status} />
                        <button
                          type="button"
                          onClick={() => void performLookup(booking.id)}
                          aria-label="Refresh booking status"
                          title="Refresh status"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-white text-[#181715] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Booking Details */}
                    <dl className="divide-y divide-[#1E1D1B]/10 px-5 text-sm sm:px-6">
                      <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                        <dt className="font-medium text-[#5C5852]">Event Date</dt>
                        <dd className="font-semibold text-[#181715] tabular-nums sm:col-span-2">
                          {formatShortDate(booking.eventDate)}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                        <dt className="font-medium text-[#5C5852]">Benin City Area</dt>
                        <dd className="font-semibold text-[#181715] sm:col-span-2">
                          {booking.deliveryArea}, Benin City
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                        <dt className="font-medium text-[#5C5852]">Requested Equipment</dt>
                        <dd className="whitespace-pre-line text-[#1E1D1B] sm:col-span-2">
                          {booking.equipment.length > 0
                            ? booking.equipment.join(' · ')
                            : booking.equipmentDetailsText || 'Custom event package'}
                          {booking.notes ? `\n${booking.notes}` : ''}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                        <dt className="font-medium text-[#5C5852]">Quoted Price (₦)</dt>
                        <dd className="sm:col-span-2">
                          {booking.quoteAmountNgn ? (
                            <span className="font-mono text-lg font-bold text-[#181715] tabular-nums">
                              {formatNaira(booking.quoteAmountNgn)}
                            </span>
                          ) : (
                            <span className="font-medium text-[#C43616]">
                              Awaiting Mr. Ehi&apos;s quote
                            </span>
                          )}
                        </dd>
                      </div>

                      <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                        <dt className="font-medium text-[#5C5852]">
                          Owner Note / Delivery Window
                        </dt>
                        <dd className="leading-relaxed text-[#1E1D1B] sm:col-span-2">
                          {renderDeliveryNote(booking)}
                        </dd>
                      </div>
                    </dl>

                    {/* WhatsApp Follow-Up Footer */}
                    <div className="border-t border-[#E5DDD2] bg-[#FAF7F2] px-5 py-4 sm:px-6">
                      <a
                        href={buildOwnerFollowupWhatsAppUrl(booking)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#181715] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#2B2825] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
                        <span>Chat on WhatsApp with Mr. Ehi</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
