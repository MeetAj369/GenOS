import React, { useEffect, useState } from 'react';
import { Rocket, GraduationCap, Briefcase, Users, Eye, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const FUTURE_COHORTS = [
  { slug: 'beta', label: 'Gen Beta (Emerging + Projected)', years: '2025–2039', color: '#be185d' },
  { slug: 'gamma', label: 'Gen Gamma (Projected)', years: '2040–2054', color: '#b8440e' },
  { slug: 'delta', label: 'Gen Delta (Projected)', years: '2055–2069', color: '#166d4a' },
];

export default function FutureLabPage() {
  const { colorByEra, shiftEra, toggleColorByEra, refreshSystemStatus, colorMode, generations } = useGenOs();
  const [targetGen, setTargetGen] = useState('beta');
  const [sliders, setSliders] = useState({
    aiAutonomy: 82,
    spatialComputing: 65,
    longevityWorkweek: 58,
    climateUrbanShift: 72,
  });
  const [activeScenario, setActiveScenario] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/scenarios')
      .then((res) => {
        if (res.scenarios?.[0]) setActiveScenario(res.scenarios[0]);
      })
      .catch(() => {})
      .finally(() => setInitialLoading(false));
  }, []);

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/scenarios/generate', {
        method: 'POST',
        body: { targetGeneration: targetGen, sliders },
      });
      setActiveScenario(res.scenario);
      refreshSystemStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const activeMeta = FUTURE_COHORTS.find((c) => c.slug === targetGen);
  const getSafeTextColor = (slug, fallback) => {
    const g = generations.find((item) => item.slug === slug);
    if (!g) return fallback;
    return colorMode === 'dark' ? g.darkAccent || fallback : g.accentColor || fallback;
  };

  return (
    <div className="mx-auto max-w-5xl min-w-0 space-y-6">
      <div
        role="note"
        className="genos-elevated flex items-start gap-3 border-dashed p-4 text-base"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <AlertTriangle size={20} className="mt-1 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
        <div>
          <p className="font-bold">Projected &amp; Speculative Scenarios (2025–2069)</p>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Generations up to 2069 are educational forecasts—not predictions guaranteed to happen. Gen Beta started in 2025; Gamma and Delta are not born yet.
          </p>
        </div>
      </div>

      <SpotlightCard accentColor={activeMeta.color} className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold text-white"
              style={{ backgroundColor: activeMeta.color }}
            >
              <Rocket size={14} aria-hidden="true" /> Projected Horizon · 2025–2069
            </span>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Future 2069</h1>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Adjust technology and social pace assumptions to explore speculative futures through 2069.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={colorByEra}
            onClick={() => (colorByEra ? toggleColorByEra() : shiftEra(targetGen))}
            className="min-h-[42px] shrink-0 rounded-xl border px-3.5 py-2 text-sm font-bold"
            style={{
              borderColor: colorByEra ? activeMeta.color : 'var(--border-color)',
              backgroundColor: colorByEra ? activeMeta.color : 'var(--bg-elevated)',
              color: colorByEra ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            Color by era: {colorByEra ? 'On' : 'Off'}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {FUTURE_COHORTS.map((c) => {
            const active = targetGen === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetGen(c.slug)}
                className="genos-elevated flex min-h-[64px] min-w-0 w-full items-center gap-3 border-dashed p-3.5 text-left"
                style={{
                  borderColor: active ? c.color : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 2px ${c.color}` : 'none',
                }}
              >
                <EraAvatar slug={c.slug} color={c.color} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold break-words">{c.label}</p>
                  <p className="text-sm font-bold" style={{ color: getSafeTextColor(c.slug, c.color) }}>
                    {c.years}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 space-y-3">
          <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Adoption Assumptions:</strong> Each slider sets the projected societal adoption level (0% = minimal change, 100% = universal everyday norm).
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { key: 'aiAutonomy', label: 'Everyday Smart Assistance' },
              { key: 'spatialComputing', label: 'Smart Eyewear & Spatial Tools' },
              { key: 'longevityWorkweek', label: 'Flexible Work & Longer Lives' },
              { key: 'climateUrbanShift', label: 'Clean Energy & Greener Cities' },
            ].map((s) => (
              <div key={s.key} className="genos-elevated min-w-0 p-4">
                <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-sm font-bold">
                  <label htmlFor={`slider-${s.key}`}>{s.label}</label>
                  <span>{sliders[s.key]}% adoption</span>
                </div>
                <input
                  id={`slider-${s.key}`}
                  type="range"
                  min={0}
                  max={100}
                  value={sliders[s.key]}
                  onChange={(e) => setSliders((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
                  className="w-full"
                  style={{ accentColor: activeMeta.color }}
                />
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold text-white"
          style={{ backgroundColor: activeMeta.color }}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles size={16} aria-hidden="true" />
          )}
          <span>{loading ? 'Modeling...' : 'Preview Speculative Scenario'}</span>
        </button>
      </SpotlightCard>

      {initialLoading && !activeScenario && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading projected scenario...
          </p>
        </SpotlightCard>
      )}

      {activeScenario && (
        <div
          className="genos-surface border-2 border-dashed p-6 space-y-5"
          style={{ borderColor: activeMeta.color }}
        >
          <div className="space-y-2">
            <span
              className="inline-block rounded-md px-2.5 py-0.5 text-sm font-bold uppercase text-white"
              style={{ backgroundColor: activeMeta.color }}
            >
              Speculative Forecast · {activeMeta.years}
            </span>
            <h2 className="font-display text-xl font-bold sm:text-2xl break-words">{activeScenario.title}</h2>
            <p className="max-w-3xl text-base leading-relaxed break-words" style={{ color: 'var(--text-muted)' }}>
              {activeScenario.headline}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { icon: GraduationCap, label: 'Schools & Learning (Speculative)', text: activeScenario.educationOutlook },
              { icon: Briefcase, label: 'Work & Purpose (Speculative)', text: activeScenario.careerLandscape },
              { icon: Users, label: 'Community & Friendships (Speculative)', text: activeScenario.socialNorms },
              { icon: Eye, label: 'Everyday Life (Speculative)', text: activeScenario.dailyInterface },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <div key={q.label} className="genos-elevated min-w-0 p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    <Icon size={15} aria-hidden="true" /> {q.label}
                  </p>
                  <p className="text-base leading-relaxed break-words" style={{ color: 'var(--text-muted)' }}>
                    {q.text}
                  </p>
                </div>
              );
            })}
          </div>

          {(activeScenario.emergingRoles?.length > 0 || activeScenario.riskWatchouts?.length > 0) && (
            <div className="grid grid-cols-1 gap-4 border-t pt-4 sm:grid-cols-2" style={{ borderColor: 'var(--border-color)' }}>
              {activeScenario.emergingRoles?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Emerging Everyday Roles
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeScenario.emergingRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                        style={{
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {activeScenario.riskWatchouts?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Social Trade-Offs to Watch
                  </p>
                  <ul className="space-y-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    {activeScenario.riskWatchouts.map((rw) => (
                      <li key={rw} className="break-words">
                        • {rw}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
