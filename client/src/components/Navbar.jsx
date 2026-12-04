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
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import GenOsLogo from './GenOsLogo.jsx';

export const NAV_TABS = [
  { id: 'explorer', label: 'All Generations', icon: Compass },
  { id: 'dna', label: 'Mindset Quiz', icon: Dna },
  { id: 'council', label: 'Roundtable', icon: MessagesSquare },
  { id: 'translator', label: 'Tone Shift', icon: ArrowLeftRight },
  { id: 'stress', label: 'Message Check', icon: ShieldAlert },
  { id: 'future', label: 'Future 2069', icon: Rocket },
];

export default function Navbar({ activeTab, onSelectTab }) {
  const { activeGeneration, colorMode, toggleColorMode } = useGenOs();
  const [shared, setShared] = React.useState(false);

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

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl min-w-0 flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('explorer')}
          title="GenOS home — Explore generations 1883 to 2069"
          className="flex min-h-[44px] items-center gap-2.5 rounded-xl text-left"
        >
          <GenOsLogo size={36} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight sm:text-xl">
                GenOS
              </span>
              <span
                className="rounded-full border px-2 py-0.5 text-xs font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                1883–2069
              </span>
            </div>
            <p className="text-sm leading-tight" style={{ color: 'var(--text-muted)' }}>
              {activeGeneration ? `Accent: ${activeGeneration.shortName}` : 'Generations Guide'}
            </p>
          </div>
        </button>

        {/* Primary Section Navigation */}
        <nav
          aria-label="Primary sections"
          className="order-3 flex min-w-0 w-full items-center gap-1 overflow-x-auto rounded-xl border p-1 lg:order-2 lg:w-auto"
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
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors"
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

        {/* Theme & Quick Share Controls */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={toggleColorMode}
            aria-pressed={colorMode === 'dark'}
            aria-label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {colorMode === 'dark' ? (
              <>
                <Sun size={16} aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon size={16} aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareSite}
            aria-label={shared ? 'Copied link to clipboard' : 'Share GenOS page link'}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {shared ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
            <span>{shared ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
