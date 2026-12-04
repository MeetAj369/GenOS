import React from 'react';
import Navbar from './components/Navbar.jsx';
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
  const [guideOpen, setGuideOpen] = React.useState(false);

  const textureClass =
    activeTheme?.texture && activeTheme.texture !== 'none'
      ? `era-texture-${activeTheme.texture}`
      : '';

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen w-full max-w-full flex flex-col overflow-x-clip ${textureClass}`}>
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenGuide={() => setGuideOpen(true)}
      />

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

      <GuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
