import React from 'react';
import {
  Compass,
  MessagesSquare,
  ArrowLeftRight,
  Dna,
  ShieldAlert,
  Rocket,
  Cpu,
  UserCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

export const NAV_TABS = [
  { id: 'explorer', label: 'Explore', icon: Compass },
  { id: 'council', label: 'Council of 11', icon: MessagesSquare },
  { id: 'translator', label: 'Era Translator', icon: ArrowLeftRight },
  { id: 'dna', label: 'DNA Profiler', icon: Dna },
  { id: 'stress', label: 'Stress-Test', icon: ShieldAlert },
  { id: 'future', label: '2069 Lab', icon: Rocket },
];

export default function Navbar({ activeTab, onSelectTab, onOpenAuth, onOpenSystem }) {
  const { user, logout, systemStatus, activeGeneration } = useGenOs();

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => onSelectTab('explorer')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl font-display text-base font-bold text-white shadow-sm"
            style={{
              background: activeGeneration
                ? `linear-gradient(135deg, ${activeGeneration.badgeColor}, var(--accent))`
                : 'linear-gradient(135deg, #6c8cff, #9c52b5)',
            }}
          >
            G
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight">GenOS</span>
              <span
                className="hidden rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-block"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                1883–2069
              </span>
            </div>
            <p className="text-[11px] leading-none" style={{ color: 'var(--text-muted)' }}>
              {activeGeneration ? `Lens: ${activeGeneration.name}` : 'ChronoShift + CuspLab'}
            </p>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 lg:order-2 lg:w-auto lg:pb-0">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm"
                style={{
                  backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--text-muted)',
                }}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            onClick={onOpenSystem}
            title="View live MERN & AI Engine telemetry"
            className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <Cpu size={14} style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">
              {systemStatus?.ai?.live ? 'Live AI' : 'Smart Engine'}
            </span>
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: systemStatus?.database?.connected ? '#22c55e' : '#eab308',
              }}
            />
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
                <span className="max-w-[90px] truncate">{user.name}</span>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                className="rounded-xl border p-1.5 transition-opacity hover:opacity-80"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <LogIn size={14} />
              <span>Save Vault</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
