import React from 'react';
import {
  Compass,
  MessagesSquare,
  ArrowLeftRight,
  Dna,
  ShieldAlert,
  Rocket,
  BookOpen,
  UserCheck,
  LogOut,
  LogIn,
  Sun,
  Moon,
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

export default function Navbar({ activeTab, onSelectTab, onOpenAuth, onOpenGuide }) {
  const { user, logout, activeGeneration, colorMode, toggleColorMode } = useGenOs();

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => onSelectTab('explorer')}
          className="group flex items-center gap-2.5 text-left"
        >
          <GenOsLogo size={40} />
          <div>
            <div className="flex items-center gap-2">
              <span
                className="font-display text-xl font-bold tracking-tight"
                style={{
                  background: 'linear-gradient(135deg, var(--text-primary), var(--accent))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                GenOS
              </span>
              <span
                className="hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider sm:inline-block"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                1883–2069
              </span>
            </div>
            <p className="text-[11px] leading-none" style={{ color: 'var(--text-muted)' }}>
              {activeGeneration ? `Theme: ${activeGeneration.shortName}` : '11 Generations · Culture & Mindset'}
            </p>
          </div>
        </button>

        {/* Pill Dock Navigation */}
        <nav
          className="order-3 flex min-w-0 w-full items-center gap-1 overflow-x-auto rounded-2xl border p-1 lg:order-2 lg:w-auto"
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
                onClick={() => onSelectTab(tab.id)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all sm:text-[13px]"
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

        {/* Right Controls */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            onClick={toggleColorMode}
            title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all hover:scale-[1.03]"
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

          <button
            onClick={onOpenGuide}
            title="How GenOS works"
            className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <BookOpen size={14} style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">Guide</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5">
              <div
                className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <UserCheck size={14} style={{ color: 'var(--accent)' }} />
                <span className="max-w-[80px] truncate">{user.name}</span>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                className="rounded-xl border p-1.5"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="genos-btn-primary flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
