import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Home, Menu, X } from 'lucide-react';
import type { PageId } from '../data/partyplus';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenEnquiry: () => void;
  onOpenTrackBooking: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'rentals', label: 'Rentals' },
  { id: 'packages', label: 'Estimator' },
  { id: 'how-it-works', label: 'Process' },
  { id: 'about', label: 'Benin City' },
  { id: 'faq', label: 'FAQ' },
];

export function Navbar({
  activePage,
  onNavigate,
  onOpenEnquiry,
  onOpenTrackBooking,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSelectPage = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  const handleMobileEnquire = () => {
    setMobileMenuOpen(false);
    onOpenEnquiry();
  };

  const handleMobileTrackBooking = () => {
    setMobileMenuOpen(false);
    onOpenTrackBooking();
  };

  const useTransparentOverHero = activePage === 'home' && !isScrolled && !mobileMenuOpen;

  return (
    <header
      className={`${
        activePage === 'home' ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-40 transition-colors duration-300 ${
        useTransparentOverHero
          ? 'bg-gradient-to-b from-[#11100F]/88 via-[#11100F]/52 to-transparent'
          : 'border-b border-white/10 bg-[#181715]/96 backdrop-blur-md shadow-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[74px] lg:gap-8 lg:px-8">
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          aria-label="PartyPlus Rentals — Home"
          className="cursor-pointer rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34]"
        >
          <BrandMark tone="light" showSubtitle={false} />
        </button>

        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectPage(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34] rounded-xs ${
                  isActive
                    ? 'text-[#FAF7F2] font-semibold'
                    : 'text-[#FAF7F2]/80 hover:text-[#FAF7F2]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="active-nav-underline"
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[#E85A34]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {activePage !== 'home' && (
            <button
              type="button"
              onClick={() => handleSelectPage('home')}
              aria-label="Return to Home landing page"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-white/25 px-3 py-2 text-xs sm:text-sm font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
            >
              <Home className="h-3.5 w-3.5 text-[#E85A34]" aria-hidden="true" />
              <span>Home</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTrackBooking}
            className="hidden lg:inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/25 px-4 py-2 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
          >
            Track Booking
          </button>

          <button
            type="button"
            onClick={onOpenEnquiry}
            className="hidden lg:inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
          >
            Request Items
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-white/10 bg-[#181715] px-4 pb-6 pt-3 shadow-lg lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col divide-y divide-white/10">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectPage(item.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between text-left text-base transition-colors cursor-pointer ${
                      isActive
                        ? 'font-semibold text-[#F08A6E]'
                        : 'font-medium text-[#FAF7F2] hover:text-[#F08A6E]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#E85A34]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleMobileEnquire}
                className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#D9421E] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors cursor-pointer"
              >
                Request Items
              </button>
              <button
                type="button"
                onClick={handleMobileTrackBooking}
                className="flex min-h-[46px] w-full items-center justify-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
              >
                Track My Booking
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
