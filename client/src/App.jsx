import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ChronoRail from './components/ChronoRail.jsx';
import AuthModal from './components/AuthModal.jsx';
import SystemDrawer from './components/SystemDrawer.jsx';
import ExplorerPage from './pages/ExplorerPage.jsx';
import CouncilPage from './pages/CouncilPage.jsx';
import TranslatorPage from './pages/TranslatorPage.jsx';
import DnaProfilerPage from './pages/DnaProfilerPage.jsx';
import StressTestPage from './pages/StressTestPage.jsx';
import FutureLabPage from './pages/FutureLabPage.jsx';
import { useGenOs } from './context/GenOsContext.jsx';

export default function App() {
  const { activeTheme, loadingBoot } = useGenOs();
  const [activeTab, setActiveTab] = useState('explorer');
  const [authOpen, setAuthOpen] = useState(false);
  const [systemOpen, setSystemOpen] = useState(false);

  const textureClass =
    activeTheme?.texture && activeTheme.texture !== 'none'
      ? `era-texture-${activeTheme.texture}`
      : '';

  return (
    <div className={`min-h-screen flex flex-col ${textureClass}`}>
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenSystem={() => setSystemOpen(true)}
      />
      <ChronoRail />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {loadingBoot ? (
          <div className="genos-surface flex h-64 items-center justify-center">
            <p className="font-display text-sm font-semibold animate-pulse" style={{ color: 'var(--text-muted)' }}>
              Booting GenOS · Connecting to MongoDB & loading 1883–2069 cohorts...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'explorer' && <ExplorerPage onNavigate={setActiveTab} />}
            {activeTab === 'council' && <CouncilPage />}
            {activeTab === 'translator' && <TranslatorPage />}
            {activeTab === 'dna' && <DnaProfilerPage />}
            {activeTab === 'stress' && <StressTestPage />}
            {activeTab === 'future' && <FutureLabPage />}
          </>
        )}
      </main>

      <footer
        className="border-t py-5 text-center text-xs"
        style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>GenOS</strong> — Generational Intelligence & Chrono-Cultural OS (MERN + AI)
          </span>
          <span>
            Generational ranges cross-referenced with Pew Research Center & McCrindle (1883–2069).
          </span>
        </div>
      </footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <SystemDrawer isOpen={systemOpen} onClose={() => setSystemOpen(false)} />
    </div>
  );
}
