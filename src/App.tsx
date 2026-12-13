import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Navbar } from './components/Navbar';
import { Hero } from './components/home/Hero';
import { QuickFacts } from './components/home/QuickFacts';
import { RsvpStepper } from './components/rsvp/RsvpStepper';
import { LogisticsHub } from './components/logistics/LogisticsHub';
import { WeddingRegistry } from './components/registry/WeddingRegistry';
import { InteractiveMap } from './components/map/InteractiveMap';
import { FaqSection } from './components/faq/FaqSection';
import { Footer } from './components/Footer';
import { MagicLinkModal } from './components/auth/MagicLinkModal';
import { useSettings } from './contexts/SettingsContext';
import { AdminDashboard } from './components/admin/AdminDashboard';

export function App() {
  const { settings } = useSettings();
  const {
    cluster,
    loading,
    error,
    clearError,
    loginWithCode,
    loginWithName,
    logout,
    refreshCluster,
  } = useAuth();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authScrollTarget, setAuthScrollTarget] = useState<string>('banner-benvenuto');

  const openAuthModal = (targetSection: string = 'banner-benvenuto') => {
    setAuthScrollTarget(targetSection);
    setAuthModalOpen(true);
  };

  if (cluster?.family_name === 'Admin') {
    return <AdminDashboard cluster={cluster} onLogout={logout} />;
  }

  return (
    <div className="min-h-screen bg-[#fbf5f4] text-[#4a151d] font-sans selection:bg-[#e5edd8] selection:text-[#4a151d] flex flex-col">
      {/* Top Fixed Navbar */}
      <Navbar
        cluster={cluster}
        onOpenAuth={() => openAuthModal('banner-benvenuto')}
        onLogout={logout}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero with Countdown & Contextual Greeting */}
        <Hero
          cluster={cluster}
          onOpenRsvp={() => {
            if (!cluster) {
              openAuthModal('rsvp');
              return;
            }
            const rsvpElem = document.getElementById('rsvp');
            if (rsvpElem) rsvpElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        {/* Wedding Flash Info Cards */}
        <QuickFacts />

        {/* Dynamic Multi-Step RSVP Form */}
        <RsvpStepper
          cluster={cluster}
          onOpenAuth={() => openAuthModal('rsvp')}
          onRsvpCompleted={refreshCluster}
        />

        {/* Logistics Hub (Shuttle Bus & Carpooling) - Flag-controlled */}
        {settings?.features?.enableLogisticsHub && <LogisticsHub />}

        {/* Honeymoon Registry */}
        <WeddingRegistry cluster={cluster} />

        {/* Interactive Leaflet Map & Local Recommendations */}
        <InteractiveMap />

        {/* FAQ Section */}
        <FaqSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Authentication & Cluster Modal */}
      <MagicLinkModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginCode={loginWithCode}
        onLoginName={loginWithName}
        currentFamily={cluster?.family_name}
        error={error}
        clearError={clearError}
        scrollTargetId={authScrollTarget}
      />
    </div>
  );
}

export default App;
