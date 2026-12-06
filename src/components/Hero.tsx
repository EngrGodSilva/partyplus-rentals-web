import { useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Calculator, MessageSquare, Search } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/partyplus';

interface HeroProps {
  onOpenEnquiry: () => void;
  onEstimateQuantities: () => void;
  onOpenTrackBooking: () => void;
  onOpenEhiAssistant: () => void;
}

const TRUST_POINTS = [
  'Clean, Event-Ready Inventory',
  'Benin City-Wide Delivery',
  'Verified Count & Direct Owner Coordination',
];

export function Hero({
  onOpenEnquiry,
  onEstimateQuantities,
  onOpenTrackBooking,
  onOpenEhiAssistant,
}: HeroProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterSrc, setPosterSrc] = useState<string>(MEDIA_ASSETS.heroPoster);
  const [spotlight, setSpotlight] = useState({ x: '50%', y: '35%', active: false });

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = `${Math.round(((event.clientX - rect.left) / rect.width) * 100)}%`;
    const y = `${Math.round(((event.clientY - rect.top) / rect.height) * 100)}%`;
    setSpotlight({ x, y, active: true });
  };

  return (
    <section
      id="top"
      aria-label="PartyPlus Rentals Hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      className="relative flex min-h-[78svh] md:min-h-[85vh] w-full flex-col justify-between overflow-hidden bg-[#11100F] pt-24 pb-8 sm:pt-28 sm:pb-12 lg:pt-30 lg:pb-14"
    >
      {/* Poster Image Layer (immediate fallback & reduced-motion frame) */}
      <img
        src={posterSrc}
        alt="Outdoor celebration setup under white canopies with round tables and Chiavari chairs in Benin City"
        referrerPolicy="no-referrer"
        onError={() => {
          if (posterSrc === MEDIA_ASSETS.heroPoster) {
            setPosterSrc(MEDIA_ASSETS.heroPosterFallback);
          }
        }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Full-Bleed Autoplaying, Muted, Looped Hero Video */}
      {!videoFailed && (
        <video
          src={MEDIA_ASSETS.heroVideo}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center motion-reduce:hidden"
        />
      )}

      {/* Subtle Top & Bottom Edge Vignettes Keeping the Center Frame Unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#11100F]/86 via-[#11100F]/46 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#11100F]/94 via-[#11100F]/62 to-transparent"
      />

      {/* Subtle Fine-Pointer Radial Spotlight (Disabled on Touch & Reduced Motion) */}
      <div
        aria-hidden="true"
        style={{
          ['--spotlight-x' as string]: spotlight.x,
          ['--spotlight-y' as string]: spotlight.y,
          opacity: spotlight.active ? 1 : 0,
        }}
        className="pointer-spotlight-dark pointer-events-none absolute inset-0"
      />

      {/* TOP ZONE: Location Eyebrow + Crisp Headline */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.2em] text-[#FAF7F2]/90 uppercase"
          >
            <span aria-hidden="true" className="inline-block h-[2px] w-7 bg-[#E85A34]" />
            <span>ADUWAWA • BENIN CITY • EDO STATE</span>
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3.5 font-serif text-[1.95rem] leading-[1.12] font-semibold tracking-[-0.015em] text-[#FAF7F2] sm:text-[2.65rem] lg:text-[3.35rem]"
          >
            Chairs, Canopies, Tables &amp; Generators for Rent in Benin City.
          </motion.h1>
        </div>
      </div>

      {/* CLEAR CENTER VIEWPORT FOR HERO VIDEO & PHOTOGRAPHY */}
      <div aria-hidden="true" className="min-h-[96px] sm:min-h-[140px] lg:min-h-[170px]" />

      {/* BOTTOM ZONE: Coordination Note, Actions & Trust Strip */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="text-sm leading-[1.65] text-[#FAF7F2]/92 sm:text-base">
              Dispatched from Aduwawa, Benin City with spotless event seating, heavy-duty shelter,
              and low-noise power—coordinated personally by{' '}
              <span className="font-semibold text-[#FAF7F2]">Mr. Ehi Osayande</span>.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-2.5 sm:gap-3"
          >
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              Request Items
            </button>

            <button
              type="button"
              onClick={onEstimateQuantities}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/40 bg-[#11100F]/45 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] backdrop-blur-xs hover:border-[#FAF7F2] hover:bg-[#FAF7F2]/12 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Calculator className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Estimate Quantities</span>
            </button>

            <button
              type="button"
              onClick={onOpenTrackBooking}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/35 bg-[#11100F]/35 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] backdrop-blur-xs hover:border-[#FAF7F2] hover:bg-[#FAF7F2]/12 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Track My Booking</span>
            </button>

            <button
              type="button"
              onClick={onOpenEhiAssistant}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/25 bg-transparent px-4 py-2.5 text-sm font-medium text-[#FAF7F2]/90 hover:border-[#FAF7F2] hover:bg-[#FAF7F2]/10 hover:text-[#FAF7F2] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Ask Ehi</span>
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="mt-5 border-t border-[#FAF7F2]/20 pt-4"
        >
          <ul
            aria-label="Core service trust assurances"
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-[13px] font-medium text-[#FAF7F2]/88"
          >
            {TRUST_POINTS.map((point, idx) => (
              <li key={point} className="inline-flex items-center gap-3">
                <span>{point}</span>
                {idx < TRUST_POINTS.length - 1 && (
                  <span aria-hidden="true" className="text-[#E85A34]">
                    •
                  </span>
                )}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
