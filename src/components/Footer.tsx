import { Lock, MessageSquare } from 'lucide-react';
import type { PageId } from '../data/partyplus';
import { BrandMark } from './BrandMark';

interface FooterProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenEnquiry: () => void;
  onOpenTrackBooking: () => void;
  onOpenEhiAssistant: () => void;
  onOpenOwnerPortal: () => void;
}

const FOOTER_LINKS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'rentals', label: 'Rentals' },
  { id: 'packages', label: 'Estimator' },
  { id: 'how-it-works', label: 'Process' },
  { id: 'about', label: 'Benin City' },
  { id: 'faq', label: 'FAQ' },
];

export function Footer({
  activePage,
  onNavigate,
  onOpenEnquiry,
  onOpenTrackBooking,
  onOpenEhiAssistant,
  onOpenOwnerPortal,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#11100F] pt-14 pb-28 text-[#FAF7F2] sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-12 md:grid-cols-12 md:gap-8">
          {/* Brand & Owner Block */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="PartyPlus Rentals — Home"
              className="cursor-pointer rounded-xs text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34]"
            >
              <BrandMark tone="light" showSubtitle />
            </button>

            <div className="mt-5 space-y-1.5 text-sm leading-relaxed text-[#FAF7F2]/75">
              <p className="font-medium text-[#FAF7F2]">Managed by Mr. Ehi Osayande</p>
              <p>Location: Aduwawa, Benin City, Edo State, Nigeria</p>
              <p className="pt-1 text-xs text-[#FAF7F2]/60">
                Reliable banquet &amp; plastic chairs, heavy-duty canopies, event tables, and
                soundproof generators delivered across Benin City.
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FAF7F2]/60 uppercase">
              Quick Links
            </p>
            <nav
              aria-label="Footer navigation"
              className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5"
            >
              {FOOTER_LINKS.map((link) => {
                const isActive = activePage === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(link.id)}
                    className={`min-h-[38px] w-fit text-left text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34] rounded-xs ${
                      isActive
                        ? 'font-semibold text-[#F08A6E]'
                        : 'text-[#FAF7F2]/80 hover:text-[#FAF7F2]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Direct Booking, Tracker & Assistant */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FAF7F2]/60 uppercase">
              Bookings, Tracking &amp; Support
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#FAF7F2]/75">
              Submit an item request, track an existing{' '}
              <span className="font-mono text-[#F08A6E]">PP-XXXXXXXX</span> quote, or chat with Ehi
              for quick rental guidance.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#D9421E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
              >
                Request Items
              </button>
              <button
                type="button"
                onClick={onOpenTrackBooking}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/25 px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
              >
                Track My Booking
              </button>
              <button
                type="button"
                onClick={onOpenEhiAssistant}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/20 px-4 py-2.5 text-sm font-medium text-[#FAF7F2]/88 hover:border-[#FAF7F2] hover:bg-white/10 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85A34]"
              >
                <MessageSquare className="h-4 w-4 text-[#E85A34]" aria-hidden="true" />
                <span>Ask Ehi</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Copyright, Owner Portal Trigger & Safe Botpress Spacing */}
        <div className="mt-8 flex flex-col gap-3 text-xs text-[#FAF7F2]/60 sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>© {new Date().getFullYear()} PartyPlus Rentals. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Aduwawa, Benin City, Edo State, Nigeria</span>
            <span aria-hidden="true" className="hidden text-[#E85A34]/70 sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenOwnerPortal}
              className="inline-flex min-h-[40px] items-center gap-1.5 py-1 text-xs font-medium text-[#FAF7F2]/75 hover:text-[#F08A6E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E85A34] rounded-xs"
            >
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Owner Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
