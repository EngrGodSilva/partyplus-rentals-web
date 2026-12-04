import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Search } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/partyplus';

interface HeroProps {
  onOpenEnquiry: () => void;
  onOpenTrackBooking: () => void;
}

const TRUST_POINTS = [
  'Clean, Event-Ready Inventory',
  'Benin City-Wide Delivery',
  'Direct Owner Coordination',
];

export function Hero({ onOpenEnquiry, onOpenTrackBooking }: HeroProps) {
  const [videoFailed, setVideoFailed] = useState(false);

  const handleScrollToRentals = () => {
    const target = document.getElementById('home-rentals');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      aria-label="PartyPlus Rentals Hero"
      className="relative flex min-h-[620px] w-full items-end overflow-hidden bg-[#11100F] pt-24 pb-14 sm:pt-28 sm:pb-16 lg:min-h-[86vh] lg:items-center lg:pt-28 lg:pb-20"
    >
      {/* Poster Image Layer (immediate fallback & reduced-motion frame) */}
      <img
        src={MEDIA_ASSETS.heroPoster}
        alt="Outdoor wedding reception under white canopies with banquet tables and Chiavari chairs in Benin City"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Full-Bleed Autoplaying, Muted, Looped Hero Video */}
      {!videoFailed && (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={MEDIA_ASSETS.heroPoster}
          onError={() => setVideoFailed(true)}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center motion-reduce:hidden"
        >
          <source src={MEDIA_ASSETS.heroVideo} type="video/mp4" />
        </video>
      )}

      {/* Measured Neutral Obsidian Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#11100F]/92 via-[#181715]/74 to-[#181715]/38"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#11100F]/90 via-transparent to-[#11100F]/55"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          {/* Editorial Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3 text-xs sm:text-[13px] font-semibold tracking-[0.2em] text-[#FAF7F2]/85"
          >
            <span aria-hidden="true" className="inline-block h-[2px] w-8 bg-[#E85A34]" />
            <span>ADUWAWA • BENIN CITY • EDO STATE</span>
          </motion.p>

          {/* Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 font-serif text-[2.25rem] leading-[1.12] font-semibold tracking-[-0.015em] text-[#FAF7F2] sm:text-5xl lg:text-[3.75rem]"
          >
            Reliable Chairs, Canopies &amp; Power for Every Benin City Celebration.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-2xl text-base leading-[1.68] text-[#FAF7F2]/90 sm:text-lg tracking-[0.005em]"
          >
            From intimate family gatherings in Aduwawa to grand receptions in GRA, PartyPlus
            Rentals delivers spotless event equipment on schedule—coordinated directly by{' '}
            <span className="font-semibold text-[#FAF7F2]">Mr. Ehi Osayande</span>.
          </motion.p>

          {/* CTA Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4"
          >
            <button
              type="button"
              onClick={onOpenEnquiry}
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#D9421E] px-7 py-3.5 text-sm sm:text-[15px] font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              Enquire / Book Now
            </button>

            <button
              type="button"
              onClick={handleScrollToRentals}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/40 bg-[#11100F]/35 px-6 py-3.5 text-sm sm:text-[15px] font-medium text-[#FAF7F2] backdrop-blur-xs hover:border-[#FAF7F2] hover:bg-[#FAF7F2]/10 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <span>Explore Equipment</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenTrackBooking}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#FAF7F2]/30 bg-transparent px-5 py-3.5 text-sm sm:text-[15px] font-medium text-[#FAF7F2]/90 hover:border-[#FAF7F2] hover:bg-[#FAF7F2]/10 hover:text-[#FAF7F2] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#E85A34]" aria-hidden="true" />
              <span>Track My Booking</span>
            </button>
          </motion.div>

          {/* Unboxed Editorial Trust Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-10 border-t border-[#FAF7F2]/20 pt-5"
          >
            <ul
              aria-label="Key service assurances"
              className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-medium text-[#FAF7F2]/85 tracking-[0.01em]"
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
      </div>
    </section>
  );
}
