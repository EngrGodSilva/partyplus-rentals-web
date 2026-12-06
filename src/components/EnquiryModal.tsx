import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Home, X } from 'lucide-react';
import type { DeliveryAreaOption, EquipmentOption } from '../data/partyplus';
import type { EnquiryRecord } from '../data/dashboardStore';
import { EnquiryForm } from './EnquiryForm';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoHome: () => void;
  preselectedEquipment: EquipmentOption[];
  preselectedArea: DeliveryAreaOption | '';
  prefilledNotes: string;
  prefillVersion: number;
  onClearPrefill?: () => void;
  onEnquiryCreated: (record: EnquiryRecord) => void;
  onTrackBooking?: (referenceCode: string) => void;
}

export function EnquiryModal({
  isOpen,
  onClose,
  onGoHome,
  preselectedEquipment,
  preselectedArea,
  prefilledNotes,
  prefillVersion,
  onClearPrefill,
  onEnquiryCreated,
  onTrackBooking,
}: EnquiryModalProps) {
  const [isUrgentActive, setIsUrgentActive] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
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

          {/* Animated Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-[#FAF7F2] shadow-2xl transition-colors duration-200 ${
              isUrgentActive
                ? 'border-[#D9421E] ring-2 ring-[#D9421E]/25'
                : 'border-[#1E1D1B]/20'
            }`}
          >
            {/* Obsidian Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#181715] px-4 py-4 text-[#FAF7F2] sm:px-7 sm:py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#F08A6E] uppercase">
                    PartyPlus Rentals · Aduwawa, Benin City
                  </p>
                  {isUrgentActive && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#D9421E] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FAF7F2] uppercase whitespace-nowrap">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Urgent 48H</span>
                    </span>
                  )}
                </div>
                <h2
                  id="enquiry-modal-title"
                  className="mt-1 font-serif text-xl font-semibold text-[#FAF7F2] sm:text-2xl"
                >
                  Item-Request &amp; Booking Form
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
                  aria-label="Close booking enquiry modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Body */}
            <div className="overflow-y-auto px-4 py-5 pb-12 sm:px-7 sm:py-7">
              <EnquiryForm
                initialEquipment={preselectedEquipment}
                initialArea={preselectedArea}
                initialNotes={prefilledNotes}
                prefillVersion={prefillVersion}
                compact
                onCloseModal={onClose}
                onClearPrefill={onClearPrefill}
                onUrgentChange={setIsUrgentActive}
                onEnquiryCreated={onEnquiryCreated}
                onTrackBooking={onTrackBooking}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
