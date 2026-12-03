import { useMemo, useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import {
  EVENT_TYPE_CONFIGS,
  GUEST_PRESETS,
  calculateEquipmentEstimate,
  type EquipmentEstimate,
  type EventTypeOption,
} from '../data/partyplus';

interface EquipmentEstimatorSectionProps {
  onLoadEstimate: (estimate: EquipmentEstimate) => void;
}

export function EquipmentEstimatorSection({
  onLoadEstimate,
}: EquipmentEstimatorSectionProps) {
  const [eventType, setEventType] = useState<EventTypeOption>('Wedding Reception');
  const [guestCount, setGuestCount] = useState<number>(250);

  const estimate = useMemo(
    () => calculateEquipmentEstimate(eventType, guestCount),
    [eventType, guestCount]
  );

  return (
    <section
      aria-labelledby="estimator-heading"
      className="bg-[#FAF7F2] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
            Packages &amp; Equipment Estimator
          </p>
          <h1
            id="estimator-heading"
            className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl lg:text-[2.75rem]"
          >
            Estimate Your Event Setup in Seconds
          </h1>
          <p className="mt-4 text-base leading-[1.68] text-[#5C5852]">
            Choose your occasion and expected guest count to calculate practical seating, canopy,
            table, and silent generator recommendations before requesting a tailored Benin City
            quote.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:mt-12 lg:grid-cols-12">
          {/* Left Column: Interactive Event Type & Guest Count Controls */}
          <div className="flex flex-col justify-between rounded-xl border border-[#1E1D1B]/12 bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              {/* Event Type Selection */}
              <fieldset>
                <legend className="text-xs font-semibold tracking-[0.16em] text-[#5C5852] uppercase">
                  1. Select Event Type
                </legend>
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  {EVENT_TYPE_CONFIGS.map((config) => {
                    const isSelected = eventType === config.id;
                    return (
                      <button
                        key={config.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setEventType(config.id)}
                        className={`min-h-[44px] rounded-md border px-4 py-2.5 text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] ${
                          isSelected
                            ? 'border-[#181715] bg-[#181715] text-[#FAF7F2]'
                            : 'border-[#1E1D1B]/16 bg-[#FAF7F2]/60 text-[#1E1D1B] hover:border-[#181715]/45 hover:bg-[#F4EFE8]'
                        }`}
                      >
                        {config.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Guest Count Slider & Presets */}
              <div className="mt-8 border-t border-[#1E1D1B]/10 pt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <label
                    htmlFor="estimator-guest-slider"
                    className="text-xs font-semibold tracking-[0.16em] text-[#5C5852] uppercase"
                  >
                    2. Expected Guest Count
                  </label>
                  <p
                    aria-live="polite"
                    className="font-serif text-3xl font-semibold text-[#181715] tabular-nums"
                  >
                    {estimate.guestDisplay}{' '}
                    <span className="font-sans text-sm font-medium text-[#5C5852]">guests</span>
                  </p>
                </div>

                <div className="mt-5">
                  <input
                    id="estimator-guest-slider"
                    type="range"
                    min={50}
                    max={1000}
                    step={25}
                    value={guestCount}
                    onChange={(event) => setGuestCount(Number(event.target.value))}
                    aria-valuemin={50}
                    aria-valuemax={1000}
                    aria-valuenow={guestCount}
                    aria-valuetext={`${estimate.guestDisplay} guests`}
                    className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-[#F4EFE8] accent-[#D9421E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9421E]"
                  />
                  <div className="mt-2 flex justify-between text-xs text-[#5C5852] tabular-nums">
                    <span>50</span>
                    <span>250</span>
                    <span>500</span>
                    <span>750</span>
                    <span>1,000+</span>
                  </div>
                </div>

                {/* Preset Guest Buttons */}
                <div className="mt-5">
                  <p className="text-xs font-medium text-[#5C5852]">Quick guest presets</p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {GUEST_PRESETS.map((preset) => {
                      const isActive = guestCount === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setGuestCount(preset.value)}
                          className={`min-h-[44px] rounded-md border px-3 py-2 text-sm font-semibold tabular-nums transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] ${
                            isActive
                              ? 'border-[#D9421E] bg-[#D9421E] text-[#FAF7F2]'
                              : 'border-[#1E1D1B]/16 bg-[#FAF7F2]/60 text-[#1E1D1B] hover:border-[#181715]/40 hover:bg-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#1E1D1B]/10 pt-5 text-xs leading-relaxed text-[#5C5852]">
              Quantities include a practical seating margin tailored to{' '}
              <span className="font-semibold text-[#1E1D1B]">{estimate.eventType}</span> layouts.
              All pricing is quote-based—final counts and venue adjustments are confirmed directly
              with Mr. Ehi Osayande.
            </div>
          </div>

          {/* Right Column: Recommended Equipment Breakdown */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-[#1E1D1B]/12 bg-white lg:col-span-5">
            <div className="border-b border-[#E5DDD2] bg-[#F4EFE8] px-6 py-5 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#C43616] uppercase">
                  Recommended Package
                </p>
                <Calculator className="h-4 w-4 shrink-0 text-[#C43616]" aria-hidden="true" />
              </div>
              <p className="mt-1.5 font-serif text-xl font-semibold text-[#181715]">
                {estimate.eventType}{' '}
                <span className="font-sans text-sm font-medium text-[#5C5852] tabular-nums">
                  · {estimate.guestDisplay} guests
                </span>
              </p>
            </div>

            <dl className="flex-1 divide-y divide-[#1E1D1B]/10 px-6 sm:px-7">
              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className="text-sm font-semibold text-[#1E1D1B]">Banquet &amp; Event Chairs</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#5C5852]">
                    {estimate.chairStyleNote}
                  </dd>
                </div>
                <dd className="shrink-0 font-serif text-xl font-semibold text-[#181715] tabular-nums">
                  {estimate.chairs.toLocaleString()}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className="text-sm font-semibold text-[#1E1D1B]">Heavy-Duty Canopies</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#5C5852]">
                    Weather-shielding white event canopies
                  </dd>
                </div>
                <dd className="shrink-0 font-serif text-xl font-semibold text-[#181715] tabular-nums">
                  {estimate.canopies} {estimate.canopies === 1 ? 'unit' : 'units'}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className="text-sm font-semibold text-[#1E1D1B]">Event Tables</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#5C5852]">
                    Round &amp; rectangular guest dining tables
                  </dd>
                </div>
                <dd className="shrink-0 font-serif text-xl font-semibold text-[#181715] tabular-nums">
                  {estimate.tables} tables
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className="text-sm font-semibold text-[#1E1D1B]">Soundproof Generator</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#5C5852]">
                    {estimate.generatorNote}
                  </dd>
                </div>
                <dd className="shrink-0 text-right font-serif text-base font-semibold text-[#181715] tabular-nums sm:text-lg">
                  {estimate.generatorCapacity}
                </dd>
              </div>
            </dl>

            <div className="border-t border-[#1E1D1B]/10 bg-[#FAF7F2] px-6 py-5 sm:px-7">
              <button
                type="button"
                onClick={() => onLoadEstimate(estimate)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#D9421E] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
              >
                <span>Load Estimate into Enquiry Form</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <p className="mt-2.5 text-center text-xs text-[#5C5852]">
                Quote-based pricing · Exact delivery window confirmed through driver coordination
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
