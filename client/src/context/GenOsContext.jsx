import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { GENERATIONS_SEED } from '../data/generationsSeed.js';
import { apiRequest } from '../lib/api.js';

const GenOsContext = createContext(null);

const BASE_FONTS = {
  fontDisplay: "'Space Grotesk', system-ui, -apple-system, sans-serif",
  fontBody: "'Inter', system-ui, -apple-system, sans-serif",
};

const STUDIO_LIGHT = {
  id: 'default-light',
  label: 'Light Studio',
  mode: 'light',
  bgCanvas: '#f8fafc',
  bgSurface: '#ffffff',
  bgElevated: '#f1f5f9',
  textPrimary: '#0f172a',
  textMuted: '#334155',
  accent: '#3730a3',
  accentSecondary: '#4338ca',
  btnBg: '#3730a3',
  accentSoft: 'rgba(55, 48, 163, 0.10)',
  border: '#cbd5e1',
  shadow: '0 4px 16px -6px rgba(15, 23, 42, 0.08)',
  radius: '14px',
  ...BASE_FONTS,
};

const STUDIO_DARK = {
  id: 'default-dark',
  label: 'Dark Studio',
  mode: 'dark',
  bgCanvas: '#0b0f17',
  bgSurface: '#131a26',
  bgElevated: '#1b2434',
  textPrimary: '#f8fafc',
  textMuted: '#cbd5e1',
  accent: '#93c5fd',
  accentSecondary: '#4338ca',
  btnBg: '#4338ca',
  accentSoft: 'rgba(147, 197, 253, 0.16)',
  border: 'rgba(148, 163, 184, 0.28)',
  shadow: '0 8px 24px -10px rgba(0, 0, 0, 0.45)',
  radius: '14px',
  ...BASE_FONTS,
};

function resolveTheme(activeGeneration, colorMode) {
  const baseStudio = colorMode === 'dark' ? STUDIO_DARK : STUDIO_LIGHT;
  if (!activeGeneration) return baseStudio;

  const isDark = colorMode === 'dark';
  const accent = isDark
    ? activeGeneration.darkAccent || baseStudio.accent
    : activeGeneration.badgeColor || activeGeneration.accentColor || baseStudio.accent;

  return {
    ...baseStudio,
    id: `${activeGeneration.slug}-${colorMode}`,
    label: `${activeGeneration.shortName} Accent`,
    accent,
    accentSecondary: activeGeneration.badgeColor || baseStudio.btnBg,
    btnBg: activeGeneration.badgeColor || baseStudio.btnBg,
    accentSoft: isDark ? `${accent}24` : `${activeGeneration.badgeColor}14`,
  };
}

export function GenOsProvider({ children }) {
  // Seed immediately from local data for instant first paint & offline reliability
  const [generations, setGenerations] = useState(GENERATIONS_SEED);
  const [activeEraSlug, setActiveEraSlug] = useState(
    () => localStorage.getItem('genos_era_slug') || 'default'
  );
  const [colorMode, setColorMode] = useState(() => {
    const saved = localStorage.getItem('genos_color_mode');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [systemStatus, setSystemStatus] = useState(null);

  const refreshSystemStatus = useCallback(async () => {
    try {
      const data = await apiRequest('/api/system/status');
      setSystemStatus(data);
    } catch {
      // Static / offline mode needs no server round-trip
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function syncOptionalApi() {
      try {
        const genRes = await apiRequest('/api/generations');
        if (mounted && Array.isArray(genRes?.generations) && genRes.generations.length > 0) {
          setGenerations(genRes.generations);
        }
      } catch {
        // Keep local dataset cleanly
      }
    }
    syncOptionalApi();
    return () => {
      mounted = false;
    };
  }, []);

  const activeGeneration = useMemo(
    () => generations.find((g) => g.slug === activeEraSlug) || null,
    [generations, activeEraSlug]
  );

  const activeTheme = useMemo(
    () => resolveTheme(activeGeneration, colorMode),
    [activeGeneration, colorMode]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-canvas', activeTheme.bgCanvas);
    root.style.setProperty('--bg-surface', activeTheme.bgSurface);
    root.style.setProperty('--bg-elevated', activeTheme.bgElevated);
    root.style.setProperty('--text-primary', activeTheme.textPrimary);
    root.style.setProperty('--text-muted', activeTheme.textMuted);
    root.style.setProperty('--accent', activeTheme.accent);
    root.style.setProperty('--accent-secondary', activeTheme.accentSecondary);
    root.style.setProperty('--btn-bg', activeTheme.btnBg || activeTheme.accentSecondary);
    root.style.setProperty('--accent-soft', activeTheme.accentSoft);
    root.style.setProperty('--border-color', activeTheme.border);
    root.style.setProperty('--shadow-card', activeTheme.shadow);
    root.style.setProperty('--font-display', activeTheme.fontDisplay);
    root.style.setProperty('--font-body', activeTheme.fontBody);
    root.style.setProperty('--radius-card', activeTheme.radius);
    root.setAttribute('data-theme', colorMode);
    root.setAttribute('data-era', activeEraSlug);
    localStorage.setItem('genos_era_slug', activeEraSlug);
    localStorage.setItem('genos_color_mode', colorMode);
  }, [activeEraSlug, colorMode, activeTheme]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const shiftEra = useCallback((slug) => {
    setActiveEraSlug(slug || 'default');
  }, []);

  return (
    <GenOsContext.Provider
      value={{
        generations,
        activeEraSlug,
        activeGeneration,
        activeTheme,
        colorMode,
        toggleColorMode,
        shiftEra,
        systemStatus,
        refreshSystemStatus,
        loadingBoot: false,
      }}
    >
      {children}
    </GenOsContext.Provider>
  );
}

export function useGenOs() {
  const ctx = useContext(GenOsContext);
  if (!ctx) throw new Error('useGenOs must be used inside GenOsProvider');
  return ctx;
}
