import React, { useEffect, useState } from 'react';
import { Rocket, GraduationCap, Briefcase, Users, Eye, Loader2, Sparkles } from 'lucide-react';
import { apiRequest } from '../lib/api.js';
import { useGenOs } from '../context/GenOsContext.jsx';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const FUTURE_COHORTS = [
  { slug: 'beta', label: 'Gen Beta', years: '2025–2039', color: '#d93870' },
  { slug: 'gamma', label: 'Gen Gamma', years: '2040–2054', color: '#e26a2c' },
  { slug: 'delta', label: 'Gen Delta', years: '2055–2069', color: '#2b8f66' },
];

export default function FutureLabPage() {
  const { refreshSystemStatus } = useGenOs();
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
    setInitialLoading(true);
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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SpotlightCard className="p-6">
        <div className="space-y-1">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Rocket size={12} /> 2025–2069 Look Ahead
          </span>
          <h1 className="font-display text-2xl font-bold">Imagine Tomorrow’s Generations</h1>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Choose a future generation and adjust how widely new tools and habits are adopted to explore what daily life could look like through 2069.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {FUTURE_COHORTS.map((c) => {
            const active = targetGen === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setTargetGen(c.slug)}
                aria-pressed={active}
                className="genos-elevated flex min-h-[64px] items-center gap-3 p-3.5 text-left"
                style={{
                  borderColor: active ? c.color : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 1.5px ${c.color}` : 'none',
                }}
              >
                <EraAvatar slug={c.slug} color={c.color} size="sm" />
                <div>
                  <p className="font-display text-sm font-bold">{c.label}</p>
                  <p className="font-mono text-xs" style={{ color: c.color }}>{c.years}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clear Slider Units Explanation */}
        <div className="mt-5 space-y-3">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Adoption Assumptions:</strong> Each slider sets the projected societal adoption level (0% = minimal change, 100% = universal everyday norm).
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { key: 'aiAutonomy', label: 'Everyday Smart Assistance' },
              { key: 'spatialComputing', label: 'Smart Eyewear & Interactive Spaces' },
              { key: 'longevityWorkweek', label: 'Flexible Work & Longer Healthy Lives' },
              { key: 'climateUrbanShift', label: 'Clean Energy & Greener Cities' },
            ].map((s) => (
              <div key={s.key} className="genos-elevated p-3.5">
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span>{s.label}</span>
                  <span className="font-mono" style={{ color: activeMeta.color }}>
                    {sliders[s.key]}% adoption
                  </span>
                </div>
                <input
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
          <div className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400">
            {error}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: activeMeta.color }}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
          <span>{loading ? 'Generating Scenario...' : `Simulate ${activeMeta.label} (${activeMeta.years})`}</span>
        </button>
      </SpotlightCard>

      {(initialLoading || loading) && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: activeMeta.color }}>
            <Loader2 size={16} className="animate-spin" /> Modeling scenario for {activeMeta.label}...
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !loading && !activeScenario && (
        <SpotlightCard className="p-6">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Adjust the adoption sliders above and click <strong>Simulate {activeMeta.label}</strong> to view a scenario.
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !loading && activeScenario && (
        <div
          className="genos-surface p-6 space-y-4"
          style={{
            borderStyle: 'dashed',
            borderColor: activeMeta.color,
            backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${activeMeta.color} 9%, var(--bg-surface)), var(--bg-surface))`,
          }}
        >
          <div className="space-y-1.5">
            <span
              className="inline-block rounded-md border border-dashed px-2.5 py-0.5 font-mono text-xs font-bold uppercase"
              style={{ borderColor: activeMeta.color, color: activeMeta.color }}
            >
              Projected Horizon · {activeScenario.yearWindow}
            </span>
            <h2 className="font-display text-xl font-bold sm:text-2xl">{activeScenario.title}</h2>
            <p className="max-w-[64ch] text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {activeScenario.headline}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: GraduationCap, label: 'Schools & Learning', text: activeScenario.educationOutlook },
              { icon: Briefcase, label: 'Work & Purpose', text: activeScenario.careerLandscape },
              { icon: Users, label: 'Community & Friendships', text: activeScenario.socialNorms },
              { icon: Eye, label: 'Everyday Life', text: activeScenario.dailyInterface },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <div key={q.label} className="genos-elevated p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: 'var(--accent)' }}>
                    <Icon size={13} /> {q.label}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{q.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
