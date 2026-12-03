import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type {
  DeliveryAreaOption,
  EquipmentEstimate,
  EquipmentOption,
  PageId,
} from './data/partyplus';
import {
  getInitialInventory,
  loadEnquiries,
  loadInventory,
  saveEnquiries,
  saveInventory,
  type EnquiryRecord,
  type InventoryItem,
} from './data/dashboardStore';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { EquipmentEstimatorSection } from './components/EquipmentEstimatorSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { WhyChooseAndAreasSection } from './components/WhyChooseAndAreasSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { EnquiryModal } from './components/EnquiryModal';
import { OwnerPinModal } from './components/OwnerPinModal';
import { OwnerDashboard } from './components/OwnerDashboard';

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const },
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentOption[]>([]);
  const [selectedArea, setSelectedArea] = useState<DeliveryAreaOption | ''>('');
  const [prefilledNotes, setPrefilledNotes] = useState('');
  const [prefillVersion, setPrefillVersion] = useState(0);

  // Shared live enquiries & inventory synced between Enquiry Modal and Owner Dashboard
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(() => loadEnquiries());
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadInventory());

  // PIN-protected Owner Portal state
  const [activeView, setActiveView] = useState<'website' | 'dashboard'>('website');
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  useEffect(() => {
    saveEnquiries(enquiries);
  }, [enquiries]);

  useEffect(() => {
    saveInventory(inventory);
  }, [inventory]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGeneralEnquiry = () => {
    setModalOpen(true);
  };

  const handleRequestEquipmentQuote = (equipment: EquipmentOption[]) => {
    setSelectedEquipment(equipment);
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleLoadEstimate = (estimate: EquipmentEstimate) => {
    setSelectedEquipment(estimate.recommendedEquipment);
    setPrefilledNotes(estimate.formattedNotes);
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleSelectServiceArea = (area: DeliveryAreaOption) => {
    setSelectedArea(area);
    setPrefillVersion((prev) => prev + 1);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleEnquiryCreated = useCallback((record: EnquiryRecord) => {
    setEnquiries((current) => [record, ...current]);
  }, []);

  const handleUpdateEnquiry = useCallback((updated: EnquiryRecord) => {
    setEnquiries((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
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
      return;
    }
    setPinModalOpen(true);
  };

  const handlePinSuccess = () => {
    setOwnerUnlocked(true);
    setPinModalOpen(false);
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReturnToWebsite = () => {
    setActiveView('website');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLockPortal = () => {
    setOwnerUnlocked(false);
    setActiveView('website');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return (
          <>
            <Hero onOpenEnquiry={handleOpenGeneralEnquiry} />
            <ServicesSection
              isLandingSection
              onRequestQuote={handleRequestEquipmentQuote}
              onNavigate={handleNavigate}
            />
          </>
        );
      case 'rentals':
        return (
          <ServicesSection
            onRequestQuote={handleRequestEquipmentQuote}
            onNavigate={handleNavigate}
          />
        );
      case 'how-it-works':
        return (
          <HowItWorksSection
            onOpenEnquiry={handleOpenGeneralEnquiry}
            onNavigate={handleNavigate}
          />
        );
      case 'packages':
        return <EquipmentEstimatorSection onLoadEstimate={handleLoadEstimate} />;
      case 'about':
        return <WhyChooseAndAreasSection onSelectArea={handleSelectServiceArea} />;
      case 'faq':
        return <FaqSection onOpenEnquiry={handleOpenGeneralEnquiry} />;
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
            className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1E1D1B]"
          >
            <Navbar
              activePage={activePage}
              onNavigate={handleNavigate}
              onOpenEnquiry={handleOpenGeneralEnquiry}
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
              onOpenOwnerPortal={handleOpenOwnerPortal}
            />

            <EnquiryModal
              isOpen={modalOpen}
              onClose={handleCloseModal}
              preselectedEquipment={selectedEquipment}
              preselectedArea={selectedArea}
              prefilledNotes={prefilledNotes}
              prefillVersion={prefillVersion}
              onEnquiryCreated={handleEnquiryCreated}
            />

            <OwnerPinModal
              isOpen={pinModalOpen}
              onClose={() => setPinModalOpen(false)}
              onSuccess={handlePinSuccess}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
