import React, { Suspense, lazy } from 'react';
import { ArrowLeft, Github, Mail, MessageSquarePlus } from 'lucide-react';
import Navbar, { NAV_TABS } from './components/Navbar.jsx';
import ExplorerPage from './pages/ExplorerPage.jsx';

const CouncilPage = lazy(() => import('./pages/CouncilPage.jsx'));
const TranslatorPage = lazy(() => import('./pages/TranslatorPage.jsx'));
const DnaProfilerPage = lazy(() => import('./pages/DnaProfilerPage.jsx'));
const StressTestPage = lazy(() => import('./pages/StressTestPage.jsx'));
const FutureLabPage = lazy(() => import('./pages/FutureLabPage.jsx'));

const GITHUB_URL = 'https://github.com/MeetAj369/GenOS';
const CORRECTION_URL =
  'https://github.com/MeetAj369/GenOS/issues/new?title=Suggest+a+correction+for+GenOS';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('explorer');
  const currentNav = NAV_TABS.find((t) => t.id === activeTab);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      {activeTab !== 'explorer' && (
        <div
          className="border-b"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <button
              type="button"
              onClick={() => handleSelectTab('explorer')}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-bold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to All Generations</span>
            </button>
            <span className="shrink-0 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Section: <strong style={{ color: 'var(--text-primary)' }}>{currentNav?.label}</strong>
            </span>
          </div>
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-10"
      >
        <Suspense
          fallback={
            <div className="genos-surface flex h-48 items-center justify-center p-6">
              <p className="font-display text-base font-semibold" style={{ color: 'var(--text-muted)' }}>
                Loading tool…
              </p>
            </div>
          }
        >
          {activeTab === 'explorer' && <ExplorerPage onNavigate={handleSelectTab} />}
          {activeTab === 'council' && <CouncilPage />}
          {activeTab === 'translator' && <TranslatorPage />}
          {activeTab === 'dna' && <DnaProfilerPage />}
          {activeTab === 'stress' && <StressTestPage />}
          {activeTab === 'future' && <FutureLabPage />}
        </Suspense>
      </main>

      <footer
        className="border-t py-8 text-sm sm:text-base"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="font-semibold break-words" style={{ color: 'var(--text-primary)' }}>
              GenOS — Generational &amp; Cultural Guide (1883–2069)
            </p>
            <p className="text-sm break-words">
              Created by <strong style={{ color: 'var(--text-primary)' }}>Meet Chauhan</strong> · Free offline-ready resource · No sign-up needed ·{' '}
              <span>Last updated: <time dateTime="2026-12-04">December 4, 2026</time></span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <a
              href="#about"
              onClick={() => handleSelectTab('explorer')}
              className="inline-flex min-h-[40px] items-center hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              About &amp; Sources
            </a>
            <a
              href="https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              Pew Research
            </a>
            <a
              href="https://mccrindle.com.au/article/topic/demographics/the-generations-defined/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              McCrindle
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <Github size={16} aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href="mailto:meetaj369@gmail.com?subject=GenOS%20Feedback"
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <Mail size={16} aria-hidden="true" />
              <span>Contact</span>
            </a>
            <a
              href={CORRECTION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <MessageSquarePlus size={16} aria-hidden="true" />
              <span>Suggest a correction</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
