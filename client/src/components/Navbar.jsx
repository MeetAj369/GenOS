import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  MessagesSquare,
  ArrowLeftRight,
  Dna,
  ShieldAlert,
  Rocket,
  BookOpen,
  Sun,
  Moon,
  Palette,
  Menu,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import GenOsLogo from './GenOsLogo.jsx';

export const NAV_TABS = [
  { id: 'explorer', label: 'Discover', icon: Compass },
  { id: 'dna', label: 'Mindset Quiz', icon: Dna },
  { id: 'council', label: 'Roundtable', icon: MessagesSquare },
  { id: 'translator', label: 'Tone Shift', icon: ArrowLeftRight },
  { id: 'stress', label: 'Message Check', icon: ShieldAlert },
  { id: 'future', label: 'Future 2069', icon: Rocket },
];

export default function Navbar({ activeTab, onSelectTab, onOpenGuide }) {
  const {
    generations,
    activeEraSlug,
    activeGeneration,
    shiftEra,
    colorMode,
    toggleColorMode,
  } = useGenOs();

  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavClick = (id) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 94%, transparent)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Fixed 64px height prevents any layout shift when switching themes or modes */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => handleNavClick('explorer')}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <GenOsLogo size={34} />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight whitespace-nowrap">GenOS</span>
              <span
                className="hidden rounded-full px-2 py-0.5 text-[11px] font-semibold xl:inline-block whitespace-nowrap"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                1883–2069
              </span>
            </div>
            <p className="hidden text-[11px] leading-none sm:block whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
              Generations & Culture
            </p>
          </div>
        </button>

        {/* Desktop Single-Row Nav (never wraps at 1024px or 1280px) */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-0.5 rounded-2xl border p-1"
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
                onClick={() => handleNavClick(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 xl:px-3 text-xs font-semibold transition-colors"
                style={{
                  background: isActive
                    ? 'linear-gradient(135deg, var(--accent), var(--accent-secondary))'
                    : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--text-muted)',
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Single Clear Theme Switcher + Light/Dark + Guide + Mobile Menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Light / Dark Toggle */}
          <button
            onClick={toggleColorMode}
            title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {colorMode === 'dark' ? (
              <>
                <Sun size={15} className="text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon size={15} style={{ color: 'var(--accent)' }} />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {/* Clean Era Colors Dropdown (Replaces clipped 12-pill bar) */}
          <div ref={themeRef} className="relative">
            <button
              onClick={() => setThemeMenuOpen((o) => !o)}
              aria-expanded={themeMenuOpen}
              aria-label="Choose era colors"
              className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold"
              style={{
                borderColor: activeEraSlug !== 'default' ? 'var(--accent)' : 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <Palette size={14} style={{ color: 'var(--accent)' }} />
              <span className="hidden sm:inline">
                {activeGeneration ? activeGeneration.shortName : 'Era Colors'}
              </span>
            </button>

            {themeMenuOpen && (
              <div
                className="genos-surface absolute right-0 mt-2 w-64 p-2 shadow-2xl z-50"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="mb-1.5 flex items-center justify-between px-2 py-1">
                  <span className="text-xs font-bold">Choose Era Palette</span>
                  {activeEraSlug !== 'default' && (
                    <button
                      onClick={() => {
                        shiftEra('default');
                        setThemeMenuOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      <RotateCcw size={11} /> Reset
                    </button>
                  )}
                </div>

                <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                  <button
                    onClick={() => {
                      shiftEra('default');
                      setThemeMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold hover:opacity-90"
                    style={{
                      backgroundColor: activeEraSlug === 'default' ? 'var(--accent-soft)' : 'transparent',
                      color: activeEraSlug === 'default' ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                  >
                    <span>Default Studio Theme</span>
                    {activeEraSlug === 'default' && <Check size={14} />}
                  </button>

                  {generations.map((gen) => {
                    const active = activeEraSlug === gen.slug;
                    return (
                      <button
                        key={gen.slug}
                        onClick={() => {
                          shiftEra(gen.slug);
                          setThemeMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium hover:opacity-90"
                        style={{
                          backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                        }}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: gen.badgeColor }}
                          />
                          <span className="truncate font-semibold">{gen.shortName}</span>
                          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {gen.startYear}
                          </span>
                        </span>
                        {active && <Check size={14} style={{ color: gen.badgeColor }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Guide Button */}
          <button
            onClick={onOpenGuide}
            title="About GenOS"
            className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <BookOpen size={14} style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">Guide</span>
          </button>

          {/* Mobile / Tablet Menu Button (<1024px) */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border lg:hidden"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Drawer Menu (<1024px) */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile sections"
          className="border-t px-4 py-3 lg:hidden"
          style={{
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleNavClick(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold"
                  style={{
                    borderColor: isActive ? 'var(--accent)' : 'var(--border-color)',
                    background: isActive
                      ? 'linear-gradient(135deg, var(--accent), var(--accent-secondary))'
                      : 'var(--bg-elevated)',
                    color: isActive ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
