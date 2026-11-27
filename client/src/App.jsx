import React from 'react';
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
  const [activeTab, setActiveTab] = React.useState('explorer');
  const [authOpen, setAuthOpen] = React.useState(false);
  const [systemOpen, setSystemOpen] = React.useState(false);

  const textureClass =
    activeTheme?.texture && activeTheme.texture !== 'none'
      ? `era-texture-${activeTheme.texture}`
      : '';

  return (
    <div className={`relative min-h-screen flex flex-col overflow-x-hidden genos-grid-bg ${textureClass}`}>
      {/* Ambient Drifting Aurora Mesh Blobs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="animate-aurora absolute -left-32 -top-24 h-96 w-96 rounded-full opacity-25 blur-[110px]"
          style={{ background: 'var(--accent)' }}
        />
        <div
          className="animate-aurora absolute -right-28 top-1/3 h-80 w-80 rounded-full opacity-20 blur-[110px]"
          style={{ background: 'var(--accent-secondary)', animationDelay: '-7s' }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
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
                Initializing GenOS · Loading 1883–2069 Generational Intelligence...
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
          className="border-t py-5 text-center text-xs backdrop-blur-md"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
        >
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
            <span>
              <strong style={{ color: 'var(--text-primary)' }}>GenOS</strong> — Generational Intelligence & Cross-Era Communication OS
            </span>
            <span>
              Built on Pew Research Center & McCrindle cohort benchmarks (1883–2069).
            </span>
          </div>
        </footer>
      </div>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <SystemDrawer isOpen={systemOpen} onClose={() => setSystemOpen(false)} />
    </div>
  );
}
