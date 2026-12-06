import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  OCCASIONS_SERVED,
  SERVICE_AREAS,
  TRUST_PILLARS,
  type DeliveryAreaOption,
} from '../data/partyplus';

interface WhyChooseAndAreasSectionProps {
  onSelectArea: (area: DeliveryAreaOption) => void;
  isLandingSection?: boolean;
}

export function WhyChooseAndAreasSection({
  onSelectArea,
  isLandingSection = false,
}: WhyChooseAndAreasSectionProps) {
  const [selectedAreaName, setSelectedAreaName] = useState<string>(SERVICE_AREAS[0].name);

  const activeArea =
    SERVICE_AREAS.find((area) => area.name === selectedAreaName) ?? SERVICE_AREAS[0];

  return (
    <motion.section
      id="benin-city-areas"
      aria-labelledby="about-heading"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#FAF7F2] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Story of PartyPlus Rentals in Aduwawa, Benin City */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
                About PartyPlus Rentals
              </p>
              {isLandingSection ? (
                <h2
                  id="about-heading"
                  className="mt-3 font-serif text-3xl leading-[1.16] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.55rem]"
                >
                  Built on Local Trust in Aduwawa, Benin City
                </h2>
              ) : (
                <h1
                  id="about-heading"
                  className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.6rem]"
                >
                  Built on Local Trust in Aduwawa, Benin City
                </h1>
              )}
              <p className="mt-4 text-base leading-[1.7] text-[#5C5852]">
                Owned and managed personally by{' '}
                <span className="font-semibold text-[#1E1D1B]">Mr. Ehi Osayande</span> from our
                Aduwawa yard in Benin City, Edo State, PartyPlus Rentals equips celebrations across
                the city with spotless seating, sturdy shelter, quiet backup power, and honest
                delivery coordination.
              </p>

              <dl className="mt-8 divide-y divide-[#1E1D1B]/12 border-y border-[#1E1D1B]/12">
                {TRUST_PILLARS.map((pillar, index) => (
                  <div key={pillar.title} className="py-5">
                    <dt className="flex items-baseline gap-3 font-serif text-xl font-semibold text-[#181715]">
                      <span className="font-sans text-xs font-semibold tracking-wider text-[#C43616] tabular-nums">
                        0{index + 1}
                      </span>
                      <span>{pillar.title}</span>
                    </dt>
                    <dd className="mt-2 pl-7 text-[15px] leading-[1.68] text-[#5C5852]">
                      {pillar.description}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Clean Unboxed Occasions Metadata Strip */}
            <div className="mt-8 pt-2">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#181715] uppercase">
                Occasions We Equip
              </p>
              <p className="mt-2.5 text-sm leading-[1.8] text-[#5C5852]">
                {OCCASIONS_SERVED.map((occasion, idx) => (
                  <span key={occasion}>
                    {occasion}
                    {idx < OCCASIONS_SERVED.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-[#D9421E]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Benin City Neighborhood & Venue Setup Guide */}
          <div className="flex flex-col rounded-xl border border-[#E5DDD2] bg-[#F4EFE8] p-5 sm:p-8 lg:col-span-7 lg:p-10">
            <div className="border-b border-[#1E1D1B]/10 pb-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
                Benin City Neighborhood &amp; Venue Setup Guide
              </p>
              <h3 className="mt-2.5 font-serif text-2xl leading-snug font-semibold text-[#181715] sm:text-[1.8rem]">
                Dispatched From Aduwawa Across Benin City
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-[#5C5852] sm:text-[15px]">
                Select a Benin City neighbourhood below to review canopy space clearance, silent
                generator placement, and venue access tips for that zone.
              </p>

              {/* Interactive Neighborhood Selector Buttons */}
              <div
                role="group"
                aria-label="Benin City delivery zones"
                className="mt-5 flex flex-wrap gap-2"
              >
                {SERVICE_AREAS.map((area) => {
                  const isActive = area.name === activeArea.name;
                  return (
                    <button
                      key={area.name}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedAreaName(area.name)}
                      className={`min-h-[44px] rounded-full border px-4 py-2 text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] ${
                        isActive
                          ? 'border-[#181715] bg-[#181715] text-[#FAF7F2] shadow-xs'
                          : 'border-[#1E1D1B]/18 bg-white text-[#1E1D1B] hover:border-[#181715]/50 hover:bg-[#FAF7F2]'
                      }`}
                    >
                      {area.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Venue Setup & Logistics Panel */}
            <div
              aria-live="polite"
              className="mt-6 flex flex-1 flex-col justify-between rounded-lg border border-[#1E1D1B]/10 bg-white p-5 sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1D1B]/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-[#D9421E]" aria-hidden="true" />
                    <h4 className="font-serif text-xl font-semibold text-[#181715]">
                      {activeArea.label}
                    </h4>
                  </div>
                  <span className="text-xs font-medium text-[#5C5852]">{activeArea.note}</span>
                </div>

                <dl className="mt-4 divide-y divide-[#1E1D1B]/10 text-sm">
                  <div className="py-3.5">
                    <dt className="text-xs font-semibold tracking-[0.12em] text-[#5C5852] uppercase">
                      Canopy Space &amp; Clearance
                    </dt>
                    <dd className="mt-1.5 leading-[1.68] text-[#1E1D1B]/85">
                      {activeArea.canopyClearance}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-semibold tracking-[0.12em] text-[#5C5852] uppercase">
                      Generator Placement &amp; Low Noise
                    </dt>
                    <dd className="mt-1.5 leading-[1.68] text-[#1E1D1B]/85">
                      {activeArea.generatorPlacement}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-semibold tracking-[0.12em] text-[#5C5852] uppercase">
                      Venue Access &amp; Routing
                    </dt>
                    <dd className="mt-1.5 leading-[1.68] text-[#1E1D1B]/85">
                      {activeArea.venueAccess}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Honest Delivery Timing Reminder + Direct Area Enquire Button */}
              <div className="mt-4 border-t border-[#1E1D1B]/10 pt-4">
                <p className="text-xs leading-relaxed text-[#5C5852]">
                  <span className="font-semibold text-[#181715]">Delivery scheduling note:</span>{' '}
                  Delivery times are never promised online—Mr. Ehi Osayande confirms routing and
                  exact windows for {activeArea.name} directly with our driver.
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => onSelectArea(activeArea.formArea)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
                  >
                    <span>Request for {activeArea.name}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectArea('Other Benin City Area')}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#1E1D1B]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                  >
                    Other Benin City Area
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
