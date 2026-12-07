import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { GENERATIONS_SEED } from '../data/generationsSeed.js';
import { apiRequest } from '../lib/api.js';

const GenOsContext = createContext(null);

const READABLE_BODY_FONT = "'Inter', system-ui, -apple-system, sans-serif";

const STUDIO_DARK = {
  id: 'default-dark',
  label: 'Studio Midnight',
  mode: 'dark',
  bgCanvas: '#0b0f17',
  bgSurface: '#131a26',
  bgElevated: '#1b2434',
  textPrimary: '#f8fafc',
  textMuted: '#cbd5e1',
  accent: '#6f85ff',
  accentSecondary: '#9f7aea',
  accentSoft: 'rgba(111, 133, 255, 0.14)',
  border: 'rgba(148, 163, 184, 0.22)',
  shadow: '0 8px 24px -10px rgba(0, 0, 0, 0.45)',
  borderStyle: 'solid',
  borderWidth: '1px',
  fontDisplay: "'Space Grotesk', system-ui, sans-serif",
  fontBody: READABLE_BODY_FONT,
  radius: '16px',
  texture: 'none',
};

const STUDIO_LIGHT = {
  id: 'default-light',
  label: 'Studio Daylight',
  mode: 'light',
  bgCanvas: '#f6f8fb',
  bgSurface: '#ffffff',
  bgElevated: '#edf1f7',
  textPrimary: '#0f172a',
  textMuted: '#475569',
  accent: '#4338ca',
  accentSecondary: '#6d28d9',
  accentSoft: 'rgba(67, 56, 202, 0.10)',
  border: 'rgba(15, 23, 42, 0.12)',
  shadow: '0 6px 20px -8px rgba(15, 23, 42, 0.08)',
  borderStyle: 'solid',
  borderWidth: '1px',
  fontDisplay: "'Space Grotesk', system-ui, sans-serif",
  fontBody: READABLE_BODY_FONT,
  radius: '16px',
  texture: 'none',
};

function resolveTheme(activeGeneration, colorMode) {
  const baseStudio = colorMode === 'light' ? STUDIO_LIGHT : STUDIO_DARK;
  if (!activeGeneration?.uiTheme) return baseStudio;

  const era = activeGeneration.uiTheme;
  // Keep body font strictly readable (Inter) across all eras; only display headings & palette/borders adapt!
  const highContrastMuted =
    colorMode === 'dark' ? '#cbd5e1' : '#475569';

  if (era.mode === colorMode) {
    return {
      ...era,
      textMuted: colorMode === 'dark' ? '#cbd5e1' : era.textMuted || highContrastMuted,
      fontBody: READABLE_BODY_FONT,
      accentSecondary: activeGeneration.badgeColor || era.accent,
      borderStyle: era.borderStyle || 'solid',
      borderWidth: era.borderWidth || '1px',
      shadow:
        era.shadow ||
        (colorMode === 'light'
          ? '0 10px 28px -10px rgba(15, 23, 42, 0.1)'
          : '0 14px 34px -12px rgba(0, 0, 0, 0.55)'),
    };
  }

  return {
    ...baseStudio,
    id: `${era.id}-${colorMode}`,
    label: `${era.label} (${colorMode === 'light' ? 'Light' : 'Dark'})`,
    accent: activeGeneration.badgeColor || era.accent,
    accentSecondary: era.accent || baseStudio.accentSecondary,
    accentSoft: `${activeGeneration.badgeColor}22`,
    fontDisplay: era.fontDisplay || baseStudio.fontDisplay,
    fontBody: READABLE_BODY_FONT,
    borderStyle: era.borderStyle || 'solid',
    borderWidth: era.borderWidth || '1px',
    shadow: era.shadow || baseStudio.shadow,
    radius: era.radius || baseStudio.radius,
    texture: era.texture || baseStudio.texture,
  };
}

export function GenOsProvider({ children }) {
  const [generations, setGenerations] = useState(GENERATIONS_SEED);
  const [selectedEraSlug, setSelectedEraSlug] = useState(
    () => localStorage.getItem('genos_era_slug') || 'genz'
  );
  const [colorByEra, setColorByEra] = useState(
    () => localStorage.getItem('genos_color_by_era') === 'true'
  );
  const [colorMode, setColorMode] = useState(() => localStorage.getItem('genos_color_mode') || 'dark');
  const [systemStatus, setSystemStatus] = useState(null);
  const [loadingBoot, setLoadingBoot] = useState(false);

  const activeEraSlug = colorByEra && selectedEraSlug && selectedEraSlug !== 'default' ? selectedEraSlug : 'default';

  const refreshSystemStatus = useCallback(async () => {
    try {
      const data = await apiRequest('/api/system/status');
      setSystemStatus(data);
    } catch {
      // ignore transient status poll failures
    }
  }, []);

  useEffect(() => {
    async function boot() {
      try {
        const [genRes, sysRes] = await Promise.all([
          apiRequest('/api/generations'),
          apiRequest('/api/system/status'),
        ]);
        if (Array.isArray(genRes?.generations) && genRes.generations.length > 0) {
          setGenerations(genRes.generations);
        }
        setSystemStatus(sysRes);
      } catch (err) {
        console.error('Boot error:', err);
      } finally {
        setLoadingBoot(false);
      }
    }
    boot();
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
    const btnBg =
      activeGeneration && activeEraSlug !== 'default'
        ? activeGeneration.badgeColor || (colorMode === 'dark' ? '#4338ca' : '#3730a3')
        : colorMode === 'dark'
        ? '#4338ca'
        : '#3730a3';
    root.style.setProperty('--accent-secondary', activeTheme.accentSecondary || activeTheme.accent);
    root.style.setProperty('--btn-bg', btnBg);
    root.style.setProperty('--accent-soft', activeTheme.accentSoft);
    root.style.setProperty('--border-color', activeTheme.border);
    root.style.setProperty('--shadow-card', activeTheme.shadow);
    root.style.setProperty('--card-border-style', activeTheme.borderStyle || 'solid');
    root.style.setProperty('--card-border-width', activeTheme.borderWidth || '1px');
    root.style.setProperty('--font-display', activeTheme.fontDisplay);
    root.style.setProperty('--font-body', READABLE_BODY_FONT);
    root.style.setProperty('--radius-card', activeTheme.radius);
    document.body.style.fontFamily = READABLE_BODY_FONT;
    root.setAttribute('data-theme', colorMode);
    root.setAttribute('data-era', activeEraSlug);
    localStorage.setItem('genos_era_slug', selectedEraSlug);
    localStorage.setItem('genos_color_by_era', String(colorByEra));
    localStorage.setItem('genos_color_mode', colorMode);
  }, [activeEraSlug, selectedEraSlug, colorByEra, colorMode, activeTheme, activeGeneration]);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const selectEraSlug = useCallback((slug) => {
    if (slug && slug !== 'default') {
      setSelectedEraSlug(slug);
    }
  }, []);

  const toggleColorByEra = useCallback(() => {
    setColorByEra((prev) => !prev);
  }, []);

  const shiftEra = useCallback((slug) => {
    if (!slug || slug === 'default') {
      setColorByEra(false);
      return;
    }
    setSelectedEraSlug(slug);
    setColorByEra(true);
  }, []);

  return (
    <GenOsContext.Provider
      value={{
        generations,
        activeEraSlug,
        activeGeneration,
        selectedEraSlug,
        selectEraSlug,
        colorByEra,
        toggleColorByEra,
        activeTheme,
        colorMode,
        toggleColorMode,
        shiftEra,
        systemStatus,
        refreshSystemStatus,
        loadingBoot,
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
