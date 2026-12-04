import React from 'react';
import {
  Compass,
  MessagesSquare,
  ArrowLeftRight,
  Dna,
  ShieldAlert,
  Rocket,
  Sun,
  Moon,
  Share2,
  Check,
  Menu,
  X,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import GenOsLogo from './GenOsLogo.jsx';

export const NAV_TABS = [
  { id: 'explorer', label: 'All Generations', icon: Compass },
  { id: 'dna', label: '20-Second Quiz', icon: Dna },
  { id: 'council', label: 'Roundtable', icon: MessagesSquare },
  { id: 'translator', label: 'Tone Shift', icon: ArrowLeftRight },
  { id: 'stress', label: 'Message Check', icon: ShieldAlert },
  { id: 'future', label: 'Future 2069', icon: Rocket },
];

export default function Navbar({ activeTab, onSelectTab }) {
  const { colorMode, toggleColorMode } = useGenOs();
  const [shared, setShared] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleShareSite = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: 'GenOS — Every Generation From 1883 to 2069',
      text: 'Find your generation by birth year and explore events, tech, music, slang, and values across 1883–2069.',
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch {
      // User dismissed share sheet cleanly
    }
  };

  const chooseTab = (id) => {
    setMenuOpen(false);
    onSelectTab(id);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl min-w-0 items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => chooseTab('explorer')}
          title="GenOS home — Explore generations 1883 to 2069"
          className="flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl text-left"
        >
          <GenOsLogo size={34} />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-bold tracking-tight">GenOS</span>
              <span
                className="hidden rounded-full border px-2 py-0.5 text-xs font-bold sm:inline-block"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                1883–2069
              </span>
            </div>
            <p className="hidden text-sm leading-tight sm:block" style={{ color: 'var(--text-muted)' }}>
              Generations Guide
            </p>
          </div>
        </button>

        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-1 rounded-xl border p-1"
          style={{
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => chooseTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: isActive ? 'var(--btn-bg)' : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleColorMode}
            aria-pressed={colorMode === 'dark'}
            aria-label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-sm font-semibold sm:px-3"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {colorMode === 'dark' ? (
              <>
                <Sun size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareSite}
            aria-label={shared ? 'Copied link to clipboard' : 'Share GenOS page link'}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-sm font-semibold sm:px-3"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {shared ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
            <span>{shared ? 'Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-sm font-semibold lg:hidden"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: menuOpen ? 'var(--btn-bg)' : 'var(--bg-elevated)',
              color: menuOpen ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            {menuOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile sections"
          className="border-t px-4 py-3 lg:hidden"
          style={{
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => chooseTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold"
                  style={{
                    borderColor: isActive ? 'var(--btn-bg)' : 'var(--border-color)',
                    backgroundColor: isActive ? 'var(--btn-bg)' : 'var(--bg-surface)',
                    color: isActive ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  <span className="break-words">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
