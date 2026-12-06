import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Home, MessageSquare } from 'lucide-react';
import type {
  DeliveryAreaOption,
  EquipmentEstimate,
  EquipmentOption,
  PageId,
} from './data/partyplus';
import {
  fetchAllBookings,
  getInitialInventory,
  loadEnquiries,
  loadInventory,
  saveEnquiries,
  saveInventory,
  updateBookingRecord,
  type EnquiryRecord,
  type InventoryItem,
} from './data/dashboardStore';
import { isSupabaseConfigured } from './lib/supabase';
import { EHI_CHAT_TRIGGER_ID, openEhiWebchat } from './lib/ehiWebchat';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { EquipmentEstimatorSection } from './components/EquipmentEstimatorSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { WhyChooseAndAreasSection } from './components/WhyChooseAndAreasSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { EnquiryModal } from './components/EnquiryModal';
import { TrackBookingModal } from './components/TrackBookingModal';
import { OwnerPinModal } from './components/OwnerPinModal';
import { OwnerDashboard } from './components/OwnerDashboard';

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const },
};

function mapTokenToPage(token: string | null): PageId | null {
  if (!token) return null;
  const cleaned = token.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned === 'home') return 'home';
  if (cleaned === 'rentals' || cleaned === 'services' || cleaned === 'equipment') return 'rentals';
  if (cleaned === 'packages' || cleaned === 'estimator') return 'packages';
  if (cleaned === 'how-it-works' || cleaned === 'process') return 'how-it-works';
  if (cleaned === 'about' || cleaned === 'benin-city' || cleaned === 'areas') return 'about';
  if (cleaned === 'faq' || cleaned === 'faqs') return 'faq';
  return null;
}

function getInitialDeepLinkState(): {
  initialPage: PageId;
  openEnquiry: boolean;
  openTrackCode: string | null;
  openPin: boolean;
  openChat: boolean;
  hashSection: string | null;
} {
  if (typeof window === 'undefined') {
    return {
      initialPage: 'home',
      openEnquiry: false,
      openTrackCode: null,
      openPin: false,
      openChat: false,
      hashSection: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const pathSegment = window.location.pathname.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  const pageFromParam = mapTokenToPage(params.get('page'));
  const pageFromPath = mapTokenToPage(pathSegment);

  const actionParam = (params.get('action') || '').trim().toLowerCase();
  const trackParam = (params.get('track') || '').trim().toUpperCase();

  const openEnquiry = actionParam === 'enquire' || actionParam === 'request' || pathSegment === 'enquire';
  const openTrackCode = trackParam
    ? trackParam
    : actionParam === 'track' || pathSegment === 'track'
      ? ''
      : null;
  const openPin = actionParam === 'owner' || pathSegment === 'owner';
  const openChat = actionParam === 'chat' || actionParam === 'ehi';
  const hashSection = window.location.hash ? window.location.hash.slice(1) : null;

  return {
    initialPage: pageFromParam ?? pageFromPath ?? 'home',
    openEnquiry,
    openTrackCode,
    openPin,
    openChat,
    hashSection,
  };
}

export default function App() {
  const [deepLink] = useState(() => getInitialDeepLinkState());
  const [activePage, setActivePage] = useState<PageId>(deepLink.initialPage);
  const [modalOpen, setModalOpen] = useState<boolean>(deepLink.openEnquiry);
  const [trackModalOpen, setTrackModalOpen] = useState<boolean>(deepLink.openTrackCode !== null);
  const [trackInitialCode, setTrackInitialCode] = useState<string>(deepLink.openTrackCode ?? '');
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentOption[]>([]);
  const [selectedArea, setSelectedArea] = useState<DeliveryAreaOption | ''>('');
  const [prefilledNotes, setPrefilledNotes] = useState('');
  const [prefillVersion, setPrefillVersion] = useState(0);

  // Shared live enquiries & inventory synced between Supabase / localStorage and Owner Dashboard
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(() => loadEnquiries());
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadInventory());
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [syncSource, setSyncSource] = useState<'supabase' | 'local'>(
    isSupabaseConfigured ? 'supabase' : 'local'
  );
  const [syncError, setSyncError] = useState('');

  // PIN-protected Owner Portal state
  const [activeView, setActiveView] = useState<'website' | 'dashboard'>('website');
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(deepLink.openPin);

  const refreshBookingsFromCloud = useCallback(async () => {
    setIsLoadingBookings(true);
    const result = await fetchAllBookings();
    setEnquiries(result.records);
    setSyncSource(result.source);
    setSyncError(result.errorMessage || '');
    setIsLoadingBookings(false);
  }, []);

  useEffect(() => {
    if (deepLink.hashSection) {
      const targetId = deepLink.hashSection;
      const timer = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [deepLink.hashSection]);

  useEffect(() => {
    if (!deepLink.openChat) return;
    const timer = window.setTimeout(() => {
      openEhiWebchat();
    }, 650);
    return () => window.clearTimeout(timer);
  }, [deepLink.openChat]);

  useEffect(() => {
    saveEnquiries(enquiries);
  }, [enquiries]);

  useEffect(() => {
    saveInventory(inventory);
  }, [inventory]);

  const syncUrlToPage = (page: PageId) => {
    if (typeof window === 'undefined') return;
    try {
      const currentParams = new URLSearchParams(window.location.search);
      const embedParam = currentParams.get('embed');
      const nextParams = new URLSearchParams();
      if (embedParam) {
        nextParams.set('embed', embedParam);
      }
      if (page !== 'home') {
        nextParams.set('page', page);
      }
      const query = nextParams.toString();
      const targetUrl = query ? `/?${query}` : '/';
      window.history.replaceState(null, '', targetUrl);
    } catch {
      // Safe no-op inside restricted cross-origin WordPress iframes
    }
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    syncUrlToPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActiveView('website');
    setActivePage('home');
    syncUrlToPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearPrefill = useCallback(() => {
    setSelectedEquipment([]);
    setSelectedArea('');
    setPrefilledNotes('');
    setPrefillVersion((prev) => prev + 1);
  }, []);

  const handleOpenGeneralEnquiry = () => {
    handleClearPrefill();
    setModalOpen(true);
  };

  const handleOpenTrackBooking = (referenceCode = '') => {
    setTrackInitialCode(referenceCode);
    setTrackModalOpen(true);
  };

  const handleEstimateQuantitiesFromHero = () => {
    const estimatorEl = document.getElementById('packages-estimator');
    if (activePage === 'home' && estimatorEl) {
      estimatorEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    handleNavigate('packages');
  };

  const handleRequestEquipmentQuote = (equipment: EquipmentOption[]) => {
    setSelectedEquipment(equipment);
    setSelectedArea('');
    setPrefilledNotes('');
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleLoadEstimate = (estimate: EquipmentEstimate) => {
    setSelectedEquipment(estimate.recommendedEquipment);
    setSelectedArea('');
    setPrefilledNotes(estimate.formattedNotes);
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleSelectServiceArea = (area: DeliveryAreaOption) => {
    setSelectedEquipment([]);
    setSelectedArea(area);
    setPrefilledNotes('');
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    handleClearPrefill();
  };

  const handleEnquiryCreated = useCallback((record: EnquiryRecord) => {
    setEnquiries((current) => {
      const exists = current.some(
        (item) => item.id.toUpperCase() === record.id.toUpperCase()
      );
      if (exists) {
        return current.map((item) =>
          item.id.toUpperCase() === record.id.toUpperCase() ? record : item
        );
      }
      return [record, ...current];
    });
  }, []);

  const handleUpdateEnquiry = useCallback(async (updated: EnquiryRecord) => {
    const result = await updateBookingRecord(updated);
    setEnquiries((current) =>
      current.map((item) =>
        item.id.toUpperCase() === result.record.id.toUpperCase() ? result.record : item
      )
    );
    setSyncSource(result.source);
    setSyncError(result.errorMessage || '');
  }, []);

  const handleAdjustInventory = useCallback((itemId: string, deltaAllocated: number) => {
    setInventory((current) =>
      current.map((item) => {
        if (item.id !== itemId) return item;
        const nextAllocated = Math.max(
          0,
          Math.min(item.totalStock, item.allocated + deltaAllocated)
        );
        return { ...item, allocated: nextAllocated };
      })
    );
  }, []);

  const handleResetInventory = useCallback(() => {
    setInventory(getInitialInventory());
  }, []);

  const handleOpenOwnerPortal = () => {
    if (ownerUnlocked) {
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'auto' });
      void refreshBookingsFromCloud();
      return;
    }
    setPinModalOpen(true);
  };

  const handlePinSuccess = () => {
    setOwnerUnlocked(true);
    setPinModalOpen(false);
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
    void refreshBookingsFromCloud();
  };

  const handleReturnToWebsite = () => {
    setActiveView('website');
    setActivePage('home');
    syncUrlToPage('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLockPortal = () => {
    setOwnerUnlocked(false);
    setActiveView('website');
    syncUrlToPage('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const anyModalOpen = modalOpen || trackModalOpen || pinModalOpen;

  const renderSecondaryBreadcrumb = (sectionLabel: string) => (
    <div className="border-b border-[#E5DDD2] bg-[#F4EFE8]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#1E1D1B]/18 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#181715] hover:border-[#181715] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
        >
          <Home className="h-3.5 w-3.5 text-[#D9421E]" aria-hidden="true" />
          <span>Back to Home</span>
        </button>
        <p className="text-xs font-medium text-[#5C5852]">
          Home <span aria-hidden="true">/</span>{' '}
          <span className="font-semibold text-[#181715]">{sectionLabel}</span>
        </p>
      </div>
    </div>
  );

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return (
          <>
            <Hero
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onEstimateQuantities={handleEstimateQuantitiesFromHero}
              onOpenTrackBooking={() => handleOpenTrackBooking('')}
              onOpenEhiAssistant={openEhiWebchat}
            />
            <ServicesSection
              isLandingSection
              onRequestQuote={handleRequestEquipmentQuote}
              onEstimateClick={handleEstimateQuantitiesFromHero}
              onNavigate={handleNavigate}
            />
            <EquipmentEstimatorSection
              isLandingSection
              onLoadEstimate={handleLoadEstimate}
            />
            <HowItWorksSection
              isLandingSection
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenTrackBooking={() => handleOpenTrackBooking('')}
              onOpenEhiAssistant={openEhiWebchat}
              onNavigate={handleNavigate}
            />
            <WhyChooseAndAreasSection
              isLandingSection
              onSelectArea={handleSelectServiceArea}
            />
            <FaqSection
              isLandingSection
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenEhiAssistant={openEhiWebchat}
            />
          </>
        );
      case 'rentals':
        return (
          <>
            {renderSecondaryBreadcrumb('Rentals')}
            <ServicesSection
              onRequestQuote={handleRequestEquipmentQuote}
              onEstimateClick={() => handleNavigate('packages')}
              onNavigate={handleNavigate}
            />
          </>
        );
      case 'how-it-works':
        return (
          <>
            {renderSecondaryBreadcrumb('Process & Coordination')}
            <HowItWorksSection
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenTrackBooking={() => handleOpenTrackBooking('')}
              onOpenEhiAssistant={openEhiWebchat}
              onNavigate={handleNavigate}
            />
          </>
        );
      case 'packages':
        return (
          <>
            {renderSecondaryBreadcrumb('Quantity Estimator')}
            <EquipmentEstimatorSection onLoadEstimate={handleLoadEstimate} />
          </>
        );
      case 'about':
        return (
          <>
            {renderSecondaryBreadcrumb('Benin City Areas')}
            <WhyChooseAndAreasSection onSelectArea={handleSelectServiceArea} />
          </>
        );
      case 'faq':
        return (
          <>
            {renderSecondaryBreadcrumb('FAQ')}
            <FaqSection
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenEhiAssistant={openEhiWebchat}
            />
          </>
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {activeView === 'dashboard' ? (
          <motion.div key="owner-dashboard-view" {...PAGE_TRANSITION}>
            <OwnerDashboard
              enquiries={enquiries}
              inventory={inventory}
              isLoadingBookings={isLoadingBookings}
              syncSource={syncSource}
              syncError={syncError}
              onRefreshBookings={refreshBookingsFromCloud}
              onUpdateEnquiry={handleUpdateEnquiry}
              onAdjustInventory={handleAdjustInventory}
              onResetInventory={handleResetInventory}
              onReturnToWebsite={handleReturnToWebsite}
              onLockPortal={handleLockPortal}
            />
          </motion.div>
        ) : (
          <motion.div
            key="public-website-view"
            {...PAGE_TRANSITION}
            className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF7F2] text-[#1E1D1B]"
          >
            <Navbar
              activePage={activePage}
              onNavigate={handleNavigate}
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenTrackBooking={() => handleOpenTrackBooking('')}
            />

            <main className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div key={activePage} {...PAGE_TRANSITION}>
                  {renderActivePage()}
                </motion.div>
              </AnimatePresence>
            </main>

            <Footer
              activePage={activePage}
              onNavigate={handleNavigate}
              onOpenEnquiry={handleOpenGeneralEnquiry}
              onOpenTrackBooking={() => handleOpenTrackBooking('')}
              onOpenEhiAssistant={openEhiWebchat}
              onOpenOwnerPortal={handleOpenOwnerPortal}
            />

            {/* Single Persistent Botpress "Ehi" Launcher Trigger (bound via toggleChatId: ask-ehi-chat-trigger) */}
            <button
              id={EHI_CHAT_TRIGGER_ID}
              type="button"
              aria-label="Ask Ehi — Open PartyPlus Rentals Assistant"
              aria-hidden={anyModalOpen}
              tabIndex={anyModalOpen ? -1 : 0}
              className={`fixed bottom-4 right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#FAF7F2]/20 bg-[#C5402A] px-4 py-2.5 text-sm font-semibold text-[#F8F4EF] shadow-lg transition-all duration-200 hover:bg-[#B03622] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161513] sm:bottom-6 sm:right-6 ${
                anyModalOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ask Ehi</span>
            </button>

            <EnquiryModal
              isOpen={modalOpen}
              onClose={handleCloseModal}
              onGoHome={handleGoHome}
              preselectedEquipment={selectedEquipment}
              preselectedArea={selectedArea}
              prefilledNotes={prefilledNotes}
              prefillVersion={prefillVersion}
              onClearPrefill={handleClearPrefill}
              onEnquiryCreated={handleEnquiryCreated}
              onTrackBooking={(referenceCode) => {
                handleCloseModal();
                handleOpenTrackBooking(referenceCode);
              }}
            />

            <TrackBookingModal
              isOpen={trackModalOpen}
              initialReferenceCode={trackInitialCode}
              onClose={() => setTrackModalOpen(false)}
              onGoHome={handleGoHome}
            />

            <OwnerPinModal
              isOpen={pinModalOpen}
              onClose={() => setPinModalOpen(false)}
              onGoHome={handleGoHome}
              onSuccess={handlePinSuccess}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
