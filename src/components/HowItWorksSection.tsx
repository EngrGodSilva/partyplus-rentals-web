import { motion } from 'motion/react';
import { ArrowRight, MessageSquare, Search } from 'lucide-react';
import { BOOKING_STEPS, type PageId } from '../data/partyplus';

interface HowItWorksSectionProps {
  onOpenEnquiry: () => void;
  onOpenTrackBooking: () => void;
  onOpenEhiAssistant: () => void;
  onNavigate: (page: PageId) => void;
  isLandingSection?: boolean;
}

export function HowItWorksSection({
  onOpenEnquiry,
  onOpenTrackBooking,
  onOpenEhiAssistant,
  onNavigate,
  isLandingSection = false,
}: HowItWorksSectionProps) {
  return (
    <section
      id="how-coordination-works"
      aria-labelledby="how-it-works-heading"
      className="bg-[#181715] py-16 text-[#FAF7F2] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#F08A6E] uppercase">
              How Bookings Work
            </p>
            {isLandingSection ? (
              <h2
                id="how-it-works-heading"
                className="mt-3 font-serif text-3xl leading-[1.16] font-semibold tracking-[-0.01em] text-[#FAF7F2] sm:text-4xl lg:text-[2.6rem]"
              >
                Four Clear Steps From Request to Verified Return
              </h2>
            ) : (
              <h1
                id="how-it-works-heading"
                className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#FAF7F2] sm:text-4xl lg:text-[2.75rem]"
              >
                Four Clear Steps From Request to Verified Return
              </h1>
            )}
          </div>

          <p className="max-w-md text-sm leading-[1.7] text-[#FAF7F2]/80 sm:text-[15px] tracking-[0.005em]">
            Delivery times are never promised automatically online. Mr. Ehi Osayande confirms
            availability and vehicle routing directly with driver Musa before scheduling.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-8 border-t border-[#FAF7F2]/15 pt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-8">
          {BOOKING_STEPS.map((step, idx) => (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-4xl font-semibold text-[#E85A34] tabular-nums sm:text-[2.75rem]">
                  {step.number}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-[#FAF7F2]/15" />
              </div>

              <h3 className="mt-6 font-serif text-[1.28rem] leading-snug font-semibold text-[#FAF7F2]">
                {step.title}
              </h3>

              <p className="mt-3 text-[15px] leading-[1.7] text-[#FAF7F2]/82 tracking-[0.008em]">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[#FAF7F2]/15 pt-8 lg:flex-row lg:items-center">
          <p className="text-sm text-[#FAF7F2]/82 sm:text-[15px]">
            Ready to book, track an existing <span className="font-mono text-[#F08A6E]">PP-XXXXXXXX</span> quote, or ask a question?
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              Open Item-Request Form
            </button>
            <button
              type="button"
              onClick={onOpenTrackBooking}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/30 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Track My Booking</span>
            </button>
            <button
              type="button"
              onClick={onOpenEhiAssistant}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/30 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Ask Ehi</span>
            </button>
            {!isLandingSection && (
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md border border-[#FAF7F2]/25 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer"
              >
                <span>Quantity Estimator</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
