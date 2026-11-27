import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api.js';

const GenOsContext = createContext(null);

const DEFAULT_THEME = {
  id: 'default',
  label: 'GenOS Studio Dark',
  mode: 'dark',
  bgCanvas: '#0c101b',
  bgSurface: '#131929',
  bgElevated: '#1b2338',
  textPrimary: '#f1f5ff',
  textMuted: '#9aa7c7',
  accent: '#6c8cff',
  accentSoft: 'rgba(108, 140, 255, 0.16)',
  border: '#27324f',
  fontDisplay: "'Space Grotesk', system-ui, sans-serif",
  fontBody: "'Inter', system-ui, sans-serif",
  radius: '16px',
  texture: 'neural-glow',
};

export function GenOsProvider({ children }) {
  const [generations, setGenerations] = useState([]);
  const [activeEraSlug, setActiveEraSlug] = useState(() => localStorage.getItem('genos_era_slug') || 'default');
  const [user, setUser] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loadingBoot, setLoadingBoot] = useState(true);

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
        setGenerations(genRes.generations || []);
        setSystemStatus(sysRes);

        if (getStoredToken()) {
          try {
            const me = await apiRequest('/api/auth/me');
            setUser(me.user);
          } catch {
            setStoredToken(null);
          }
        }
      } catch (err) {
        console.error('Boot error:', err);
      } finally {
        setLoadingBoot(false);
      }
    }
    boot();
  }, []);

  const activeGeneration = generations.find((g) => g.slug === activeEraSlug) || null;
  const activeTheme = activeGeneration?.uiTheme || DEFAULT_THEME;

  // Apply ChronoShift CSS Custom Properties globally when era changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-canvas', activeTheme.bgCanvas);
    root.style.setProperty('--bg-surface', activeTheme.bgSurface);
    root.style.setProperty('--bg-elevated', activeTheme.bgElevated);
    root.style.setProperty('--text-primary', activeTheme.textPrimary);
    root.style.setProperty('--text-muted', activeTheme.textMuted);
    root.style.setProperty('--accent', activeTheme.accent);
    root.style.setProperty('--accent-soft', activeTheme.accentSoft);
    root.style.setProperty('--border-color', activeTheme.border);
    root.style.setProperty('--font-display', activeTheme.fontDisplay);
    root.style.setProperty('--font-body', activeTheme.fontBody);
    root.style.setProperty('--radius-card', activeTheme.radius);
    localStorage.setItem('genos_era_slug', activeEraSlug);
  }, [activeEraSlug, activeTheme]);

  const shiftEra = useCallback(
    async (slug) => {
      setActiveEraSlug(slug || 'default');
      if (user) {
        apiRequest('/api/auth/preferences', {
          method: 'PATCH',
          body: { preferredEraSlug: slug || 'default' },
        }).catch(() => {});
      }
    },
    [user]
  );

  const login = async (email, password) => {
    const res = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await apiRequest('/api/auth/register', { method: 'POST', body: payload });
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return (
    <GenOsContext.Provider
      value={{
        generations,
        activeEraSlug,
        activeGeneration,
        activeTheme,
        shiftEra,
        user,
        login,
        register,
        logout,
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
