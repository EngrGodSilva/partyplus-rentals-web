import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  SERVICES,
  type EquipmentOption,
  type PageId,
  type ServiceItem,
} from '../data/partyplus';

interface ServicesSectionProps {
  onRequestQuote: (equipment: EquipmentOption[]) => void;
  onNavigate: (page: PageId) => void;
  isLandingSection?: boolean;
}

interface ServiceCardProps {
  service: ServiceItem;
  index: number;
  onRequestQuote: (equipment: EquipmentOption[]) => void;
}

function ServiceCard({ service, index, onRequestQuote }: ServiceCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.42, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#1E1D1B]/12 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D9421E]/45 hover:shadow-[0_16px_38px_-22px_rgba(24,23,21,0.22)]"
    >
      {/* 4:3 Media Frame with Zero-Broken-Image Fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EFE8]">
        {!imageError ? (
          <img
            key={service.imageSrc}
            src={service.imageSrc}
            alt={service.imageAlt}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            onError={() => setImageError(true)}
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
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center gap-2 text-xs font-medium text-[#5C5852] tabular-nums">
          <span className="font-semibold text-[#C43616]">{service.index}</span>
          <span aria-hidden="true">·</span>
          <span>{service.categoryLabel}</span>
        </div>

        <h3 className="mt-3 font-serif text-[1.45rem] leading-snug font-semibold text-[#181715]">
          {service.title}
        </h3>

        <p className="mt-3 text-[15px] leading-[1.68] text-[#1E1D1B]/82">
          {service.description}
        </p>

        <ul className="mt-5 space-y-2 border-t border-[#1E1D1B]/10 pt-4 text-[13px] text-[#5C5852]">
          {service.details.map((detail) => (
            <li key={detail} className="flex items-baseline gap-2.5">
              <span aria-hidden="true" className="font-semibold text-[#D9421E]">
                —
              </span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={() => onRequestQuote(service.preselectEquipment)}
            className="inline-flex min-h-[46px] w-full items-center justify-between gap-2 rounded-md border border-[#181715] bg-[#181715] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#2B2825] active:scale-[0.99] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
          >
            <span className="truncate">{service.buttonLabel}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#E85A34] transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ServicesSection({
  onRequestQuote,
  onNavigate,
  isLandingSection = false,
}: ServicesSectionProps) {
  return (
    <section
      id={isLandingSection ? 'home-rentals' : undefined}
      aria-labelledby="services-heading"
      className={`bg-[#FAF7F2] ${
        isLandingSection ? 'py-20 sm:py-24 lg:py-28' : 'py-14 sm:py-16 lg:py-20'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
            Our Rental Inventory
          </p>
          {isLandingSection ? (
            <h2
              id="services-heading"
              className="mt-3 font-serif text-3xl leading-[1.18] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.65rem]"
            >
              Everything Your Event Needs, Ready on Cue
            </h2>
          ) : (
            <h1
              id="services-heading"
              className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.75rem]"
            >
              Everything Your Event Needs, Ready on Cue
            </h1>
          )}
          <p className="mt-4 text-base leading-[1.68] text-[#5C5852]">
            Select individual items or bundle seating, shelter, and silent power for weddings,
            birthdays, burials, church programmes, and corporate gatherings across Benin City.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 lg:mt-14 lg:grid-cols-3 lg:gap-8">
          {SERVICES.map((service, idx) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={idx}
              onRequestQuote={onRequestQuote}
            />
          ))}
        </div>

        {/* Warm Linen Bridge to Packages Estimator */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#E5DDD2] bg-[#F4EFE8] p-6 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-serif text-lg font-semibold text-[#181715]">
              Unsure how many chairs, canopies, or kVA capacity you need?
            </p>
            <p className="mt-1 text-sm text-[#5C5852]">
              Use our interactive Packages Estimator to calculate recommended quantities for your
              guest count.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('packages')}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
          >
            <span>Open Packages Estimator</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
