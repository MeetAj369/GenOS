import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Navbar, { NAV_TABS } from './components/Navbar.jsx';
import ChronoRail from './components/ChronoRail.jsx';
import AuthModal from './components/AuthModal.jsx';
import GuideModal from './components/GuideModal.jsx';
import ExplorerPage from './pages/ExplorerPage.jsx';
import CouncilPage from './pages/CouncilPage.jsx';
import TranslatorPage from './pages/TranslatorPage.jsx';
import DnaProfilerPage from './pages/DnaProfilerPage.jsx';
import StressTestPage from './pages/StressTestPage.jsx';
import FutureLabPage from './pages/FutureLabPage.jsx';
import { useGenOs } from './context/GenOsContext.jsx';

export default function App() {
  const { activeTheme, loadingBoot } = useGenOs();
  const [activeTab, setActiveTab] = React.useState('explorer');
  const [authOpen, setAuthOpen] = React.useState(false);
  const [guideOpen, setGuideOpen] = React.useState(false);

  const textureClass =
    activeTheme?.texture && activeTheme.texture !== 'none'
      ? `era-texture-${activeTheme.texture}`
      : '';

  const currentNav = NAV_TABS.find((t) => t.id === activeTab);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen w-full max-w-full flex flex-col overflow-x-clip ${textureClass}`}>
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
      />
      <ChronoRail />

      {/* Clear Location & Back Navigation Strip on Secondary Pages */}
      {activeTab !== 'explorer' && (
        <div
          className="border-b"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <button
              onClick={() => handleSelectTab('explorer')}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold hover:underline sm:text-sm"
              style={{ color: 'var(--accent)' }}
            >
              <ArrowLeft size={15} />
              <span>Back to Discover (1883–2069)</span>
            </button>
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Section: <strong style={{ color: 'var(--text-primary)' }}>{currentNav?.label}</strong>
            </span>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {loadingBoot ? (
          <div className="genos-surface flex h-64 items-center justify-center">
            <p className="font-display text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
              Loading 1883–2069 Generations...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'explorer' && <ExplorerPage onNavigate={handleSelectTab} />}
            {activeTab === 'council' && <CouncilPage />}
            {activeTab === 'translator' && <TranslatorPage />}
            {activeTab === 'dna' && <DnaProfilerPage />}
            {activeTab === 'stress' && <StressTestPage />}
            {activeTab === 'future' && <FutureLabPage />}
          </>
        )}
      </main>

      <footer
        className="border-t py-6 text-xs"
        style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>GenOS</strong> — Cultural & Generational Guide (1883–2069)
          </span>
          <span>
            Cohort spans informed by Pew Research Center & McCrindle.
          </span>
        </div>
      </footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <GuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
