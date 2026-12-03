import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BOOKING_STEPS, type PageId } from '../data/partyplus';

interface HowItWorksSectionProps {
  onOpenEnquiry: () => void;
  onNavigate: (page: PageId) => void;
}

export function HowItWorksSection({
  onOpenEnquiry,
  onNavigate,
}: HowItWorksSectionProps) {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-[#181715] py-16 text-[#FAF7F2] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#F08A6E] uppercase">
              How Booking Works
            </p>
            <h1
              id="how-it-works-heading"
              className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#FAF7F2] sm:text-4xl lg:text-[2.75rem]"
            >
              Three Clear Steps From Enquiry to Venue Setup
            </h1>
          </div>

          <p className="max-w-md text-sm leading-[1.7] text-[#FAF7F2]/78 sm:text-[15px] tracking-[0.005em]">
            No automated guesswork on arrival hours. Every Benin City delivery schedule is
            confirmed personally before we finalize your drop-off and pickup plan.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-10 border-t border-[#FAF7F2]/15 pt-12 lg:mt-14 lg:grid-cols-3 lg:gap-12">
          {BOOKING_STEPS.map((step, idx) => (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-4xl font-semibold text-[#E85A34] tabular-nums sm:text-[2.75rem]">
                  {step.number}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-[#FAF7F2]/15" />
              </div>

              <h2 className="mt-6 font-serif text-[1.4rem] leading-snug font-semibold text-[#FAF7F2]">
                {step.title}
              </h2>

              <p className="mt-3 text-[15px] leading-[1.7] text-[#FAF7F2]/80 tracking-[0.008em]">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 border-t border-[#FAF7F2]/15 pt-8 sm:flex-row sm:items-center">
          <p className="text-sm text-[#FAF7F2]/80 sm:text-[15px]">
            Planning an upcoming occasion in Benin City? Start with your date and estimated counts.
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#D9421E] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              Start Your Enquiry
            </button>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md border border-[#FAF7F2]/30 px-5 py-3 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <span>Estimate Quantities</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
