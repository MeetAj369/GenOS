import React, { Suspense, lazy } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  ExternalLink,
  Github,
  Mail,
  MessageSquarePlus,
} from 'lucide-react';
import Navbar, { NAV_TABS } from './components/Navbar.jsx';
import GenOsLogo from './components/GenOsLogo.jsx';
import ExplorerPage from './pages/ExplorerPage.jsx';

const CouncilPage = lazy(() => import('./pages/CouncilPage.jsx'));
const TranslatorPage = lazy(() => import('./pages/TranslatorPage.jsx'));
const DnaProfilerPage = lazy(() => import('./pages/DnaProfilerPage.jsx'));
const StressTestPage = lazy(() => import('./pages/StressTestPage.jsx'));
const FutureLabPage = lazy(() => import('./pages/FutureLabPage.jsx'));

const GITHUB_URL = 'https://github.com/MeetAj369/GenOS';
const PEW_URL =
  'https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/';
const MCCRINDLE_URL =
  'https://mccrindle.com.au/article/topic/demographics/the-generations-defined/';
const CENSUS_URL =
  'https://www.census.gov/library/stories/2019/12/by-2030-all-baby-boomers-will-be-age-65-or-older.html';
const CORRECTION_URL =
  'https://github.com/MeetAj369/GenOS/issues/new?title=Suggest+a+correction+for+GenOS';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('explorer');

  const handleSelectTab = (tabId, scrollTargetId = null) => {
    setActiveTab(tabId);
    if (scrollTargetId) {
      setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar activeTab={activeTab} onSelectTab={(id) => handleSelectTab(id)} />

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

            <div className="hidden flex-wrap items-center gap-1.5 sm:flex" aria-label="Quick tool switcher">
              {NAV_TABS.filter((t) => t.id !== 'explorer' && t.id !== activeTab).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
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
                Loading experience…
              </p>
            </div>
          }
        >
          {activeTab === 'explorer' && <ExplorerPage onNavigate={(id) => handleSelectTab(id)} />}
          {activeTab === 'council' && <CouncilPage />}
          {activeTab === 'translator' && <TranslatorPage />}
          {activeTab === 'dna' && <DnaProfilerPage onNavigate={(id) => handleSelectTab(id)} />}
          {activeTab === 'stress' && <StressTestPage />}
          {activeTab === 'future' && <FutureLabPage />}
        </Suspense>
      </main>

      <footer
        className="border-t py-10 text-sm"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12">
          {/* Column 1: Identity & Creator */}
          <div className="min-w-0 space-y-3 lg:col-span-5">
            <button
              type="button"
              onClick={() => handleSelectTab('explorer')}
              className="inline-flex items-center rounded-lg text-left"
              title="Back to top"
            >
              <GenOsLogo height={28} />
            </button>
            <p className="max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              An interactive guide spanning <strong style={{ color: 'var(--text-primary)' }}>1883 to 2069</strong>—comparing defining history, technology, music, slang, and everyday mindsets across 11 generations.
            </p>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Created by <strong>Meet Chauhan</strong>
            </p>
          </div>

          {/* Column 2: Complete Section Links */}
          <nav aria-label="Footer navigation" className="min-w-0 space-y-2.5 lg:col-span-3">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Explore Sections
            </h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-1">
              {[
                { label: 'All Generations (1883–2069)', action: () => handleSelectTab('explorer') },
                { label: 'Find My Birth Year', action: () => handleSelectTab('explorer', 'finder-heading') },
                { label: '1883–2069 Timeline & Scrubber', action: () => handleSelectTab('explorer', 'timeline-heading') },
                { label: '20-Second Quiz', action: () => handleSelectTab('dna') },
                { label: 'Roundtable Debates', action: () => handleSelectTab('council') },
                { label: 'Tone Shift Translator', action: () => handleSelectTab('translator') },
                { label: 'Message Check', action: () => handleSelectTab('stress') },
                { label: 'Future 2069 Horizons', action: () => handleSelectTab('future') },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={item.action}
                    className="inline-flex items-center gap-1.5 text-left font-medium transition-colors hover:underline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Compass size={13} className="shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Research Sources & Connect */}
          <div className="min-w-0 space-y-3 lg:col-span-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Sources &amp; Connect
            </h2>
            <div className="flex flex-wrap gap-2">
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectTab('explorer', 'about');
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <BookOpen size={14} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>About &amp; Sources</span>
              </a>
              <a
                href={PEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>Pew Research Center</span>
                <ExternalLink size={12} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </a>
              <a
                href={MCCRINDLE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>McCrindle Research</span>
                <ExternalLink size={12} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </a>
              <a
                href={CENSUS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>U.S. Census Bureau</span>
                <ExternalLink size={12} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <Github size={14} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>GitHub Repository</span>
              </a>
              <a
                href="mailto:meetaj369@gmail.com?subject=GenOS%20Feedback"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <Mail size={14} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Contact</span>
              </a>
              <a
                href={CORRECTION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:border-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <MessageSquarePlus size={14} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Suggest a Correction</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
