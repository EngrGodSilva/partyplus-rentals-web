import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, MessageSquare } from 'lucide-react';
import { FAQ_ITEMS } from '../data/partyplus';

interface FaqSectionProps {
  onOpenEnquiry: () => void;
  onOpenEhiAssistant?: () => void;
  isLandingSection?: boolean;
}

export function FaqSection({
  onOpenEnquiry,
  onOpenEhiAssistant,
  isLandingSection = false,
}: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <motion.section
      id="faq-section"
      aria-labelledby="faq-heading"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-[#E5DDD2] bg-[#F4EFE8] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Header Column */}
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#C43616] uppercase">
              Questions &amp; Answers
            </p>
            {isLandingSection ? (
              <h2
                id="faq-heading"
                className="mt-3 font-serif text-3xl leading-[1.16] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl"
              >
                Frequently Asked Questions
              </h2>
            ) : (
              <h1
                id="faq-heading"
                className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-[-0.01em] text-[#181715] sm:text-4xl"
              >
                Frequently Asked Questions
              </h1>
            )}
            <p className="mt-4 text-[15px] leading-[1.7] text-[#5C5852]">
              Straightforward answers on our inventory, Verified Count checklists, Benin City
              delivery coverage, and how Mr. Ehi Osayande confirms with the driver.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
              >
                Request Event Items
              </button>
              {onOpenEhiAssistant && (
                <button
                  type="button"
                  onClick={onOpenEhiAssistant}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-[#1E1D1B]/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#FAF7F2] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4 text-[#D9421E]" aria-hidden="true" />
                  <span>Ask Ehi</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Accordion Column on Pure White Surface */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-[#1E1D1B]/12 rounded-xl border border-[#1E1D1B]/12 bg-white px-5 sm:px-7">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-button-${item.id}`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="flex min-h-[64px] w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-200 hover:text-[#C43616] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] rounded-xs"
                      >
                        <span className="font-serif text-lg leading-snug font-semibold text-[#181715] sm:text-[1.2rem]">
                          {item.question}
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`h-5 w-5 shrink-0 text-[#D9421E] transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : 'rotate-0'
                          }`}
                        />
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pr-4 sm:pr-6 text-[15px] leading-[1.7] text-[#5C5852]">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
