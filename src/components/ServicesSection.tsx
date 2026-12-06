import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Home,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  SERVICES,
  type EquipmentOption,
  type PageId,
  type ServiceItem,
} from '../data/partyplus';

interface ServicesSectionProps {
  onRequestQuote: (equipment: EquipmentOption[]) => void;
  onEstimateClick?: () => void;
  onNavigate: (page: PageId) => void;
  isLandingSection?: boolean;
}

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
  onRequestQuote: (equipment: EquipmentOption[]) => void;
  onOpenChecklist: (service: ServiceItem) => void;
}

function ServiceCard({
  service,
  index,
  onRequestQuote,
  onOpenChecklist,
}: ServiceCardProps) {
  const [imgSrc, setImgSrc] = useState(service.imageSrc);
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    if (imgSrc === service.imageSrc) {
      setImgSrc(service.fallbackImageSrc);
      return;
    }
    setImageError(true);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#1E1D1B]/12 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D9421E]/45 hover:shadow-[0_16px_38px_-22px_rgba(24,23,21,0.22)]"
    >
      {/* 4:3 Equipment Image with Zero-Broken-Image Fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EFE8]">
        {!imageError ? (
          <img
            src={imgSrc}
            alt={service.imageAlt}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            onError={handleImageError}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#181715] to-[#2B2825] p-6 text-center text-[#FAF7F2]">
            <span className="font-serif text-2xl font-semibold text-[#E85A34]">
              {service.index}
            </span>
            <span className="mt-2 font-serif text-lg font-medium">{service.title}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-[#5C5852] tabular-nums">
          <span className="font-semibold text-[#C43616]">{service.index}</span>
          <span aria-hidden="true">·</span>
          <span>{service.categoryLabel}</span>
        </div>

        <h3 className="mt-2.5 font-serif text-xl leading-snug font-semibold text-[#181715]">
          {service.title}
        </h3>

        <p className="mt-2.5 text-sm leading-[1.68] text-[#1E1D1B]/82">
          {service.description}
        </p>

        <ul className="mt-4 space-y-1.5 border-t border-[#1E1D1B]/10 pt-3.5 text-[13px] text-[#5C5852]">
          {service.details.map((detail) => (
            <li key={detail} className="flex items-baseline gap-2">
              <span aria-hidden="true" className="font-semibold text-[#D9421E]">
                —
              </span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>

        {/* Actions: Primary Request + Verified Count Checklist */}
        <div className="mt-auto space-y-2.5 pt-5">
          <button
            type="button"
            onClick={() => onRequestQuote(service.preselectEquipment)}
            className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md bg-[#181715] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#2B2825] active:scale-[0.99] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
          >
            <span className="truncate">{service.buttonLabel}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#E85A34] transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onOpenChecklist(service)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#1E1D1B]/18 bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
          >
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
            <span>Verified Count Checklist</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

interface VerifiedChecklistModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onRequestItem: (equipment: EquipmentOption[]) => void;
  onGoHome: () => void;
}

function VerifiedChecklistModal({
  service,
  onClose,
  onRequestItem,
  onGoHome,
}: VerifiedChecklistModalProps) {
  useEffect(() => {
    if (!service) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [service, onClose]);

  return (
    <AnimatePresence>
      {service && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verified-checklist-title"
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-[#11100F]/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#1E1D1B]/20 bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#181715] px-5 py-4 text-[#FAF7F2] sm:px-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#F08A6E] uppercase">
                  Verified Count Protocol · {service.shortTitle}
                </p>
                <h2
                  id="verified-checklist-title"
                  className="mt-1 font-serif text-xl font-semibold text-[#FAF7F2] sm:text-2xl"
                >
                  Delivery &amp; Return Inspection
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoHome();
                  }}
                  aria-label="Go to Home"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/20 px-3 text-xs font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Verified Count checklist"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-6 space-y-5 sm:px-6">
              <div className="rounded-lg border border-[#E5DDD2] bg-white p-4">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#181715] uppercase">
                  1. Delivery Dispatch Count (With Client)
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#1E1D1B]">
                  {service.verifiedChecklist.deliveryChecks.map((check) => (
                    <li key={check} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D9421E]"
                        aria-hidden="true"
                      />
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[#E5DDD2] bg-white p-4">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#181715] uppercase">
                  2. Return / Pickup Count (Missing &amp; Damaged Check)
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#1E1D1B]">
                  {service.verifiedChecklist.returnChecks.map((check) => (
                    <li key={check} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#181715]"
                        aria-hidden="true"
                      />
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-[#D9421E]/30 bg-[#FDF1ED] p-4 text-xs leading-relaxed text-[#181715]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D9421E]" aria-hidden="true" />
                <p>{service.verifiedChecklist.damageTrackingRule}</p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    const target = service.preselectEquipment;
                    onClose();
                    onRequestItem(target);
                  }}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{service.buttonLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#1E1D1B]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ServicesSection({
  onRequestQuote,
  onEstimateClick,
  onNavigate,
  isLandingSection = false,
}: ServicesSectionProps) {
  const [activeChecklistService, setActiveChecklistService] = useState<ServiceItem | null>(null);
  const [spotlight, setSpotlight] = useState({ x: '50%', y: '50%', active: false });

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: `${Math.round(((event.clientX - rect.left) / rect.width) * 100)}%`,
      y: `${Math.round(((event.clientY - rect.top) / rect.height) * 100)}%`,
      active: true,
    });
  };

  return (
    <section
      id="home-rentals"
      aria-labelledby="services-heading"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      className={`relative bg-[#FAF7F2] ${
        isLandingSection ? 'py-16 sm:py-20 lg:py-24' : 'py-12 sm:py-16 lg:py-20'
      }`}
    >
      <div
        aria-hidden="true"
        style={{
          ['--spotlight-x' as string]: spotlight.x,
          ['--spotlight-y' as string]: spotlight.y,
          opacity: spotlight.active ? 1 : 0,
        }}
        className="pointer-spotlight pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
              Equipment Catalogue
            </p>
            {isLandingSection ? (
              <h2
                id="services-heading"
                className="mt-3 font-serif text-3xl leading-[1.16] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.6rem]"
              >
                Chairs, Canopies, Tables &amp; Soundproof Power
              </h2>
            ) : (
              <h1
                id="services-heading"
                className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.75rem]"
              >
                Chairs, Canopies, Tables &amp; Soundproof Power
              </h1>
            )}
            <p className="mt-3.5 text-base leading-[1.68] text-[#5C5852]">
              Every category leaves our Aduwawa yard clean, counted, and inspected under our{' '}
              <span className="font-semibold text-[#181715]">Verified Count</span> checklist on
              delivery and return pickup.
            </p>
          </div>

          <button
            type="button"
            onClick={() => (onEstimateClick ? onEstimateClick() : onNavigate('packages'))}
            className="inline-flex min-h-[44px] w-fit items-center justify-center gap-2 rounded-md border border-[#1E1D1B]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
          >
            <span>Calculate Guest Quantities</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#D9421E]" aria-hidden="true" />
          </button>
        </div>

        {/* 4 Distinct Equipment Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
          {SERVICES.map((service, idx) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={idx}
              onRequestQuote={onRequestQuote}
              onOpenChecklist={setActiveChecklistService}
            />
          ))}
        </div>
      </div>

      <VerifiedChecklistModal
        service={activeChecklistService}
        onClose={() => setActiveChecklistService(null)}
        onRequestItem={onRequestQuote}
        onGoHome={() => onNavigate('home')}
      />
    </section>
  );
}
