import React, { useEffect, useState } from 'react';
import { Rocket, GraduationCap, Briefcase, Users, Eye, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const FUTURE_COHORTS = [
  { slug: 'beta', label: 'Gen Beta (Emerging + Speculative)', years: '2025–2039', color: '#be185d' },
  { slug: 'gamma', label: 'Gen Gamma (Speculative)', years: '2040–2054', color: '#b8440e' },
  { slug: 'delta', label: 'Gen Delta (Speculative)', years: '2055–2069', color: '#166d4a' },
];

export default function FutureLabPage() {
  const { colorByEra, shiftEra, toggleColorByEra, refreshSystemStatus } = useGenOs();
  const [targetGen, setTargetGen] = useState('beta');
  const [sliders, setSliders] = useState({
    aiAutonomy: 82,
    spatialComputing: 65,
    longevityWorkweek: 58,
    climateUrbanShift: 72,
  });
  const [activeScenario, setActiveScenario] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiRequest('/api/scenarios')
      .then((res) => {
        if (res.scenarios?.[0]) setActiveScenario(res.scenarios[0]);
      })
      .catch(() => {});
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/scenarios/generate', {
        method: 'POST',
        body: { targetGeneration: targetGen, sliders },
      });
      setActiveScenario(res.scenario);
      refreshSystemStatus();
    } finally {
      setLoading(false);
    }
  };

  const activeMeta = FUTURE_COHORTS.find((c) => c.slug === targetGen);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div
        role="note"
        className="genos-elevated flex items-start gap-3 border-dashed p-4 text-base"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <AlertTriangle size={20} className="mt-1 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
        <div>
          <p className="font-bold">Speculative Scenarios (2025–2069)</p>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Generations up to 2069 are educational forecasts—not predictions guaranteed to happen. Gen Beta started in 2025; Gamma and Delta are not born yet.
          </p>
        </div>
      </div>

      <SpotlightCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: activeMeta.color }}
            >
              <Rocket size={13} aria-hidden="true" /> Speculative Horizon · 2025–2069
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Explore Future Cohort Scenarios</h1>
            <p className="mt-1 text-base" style={{ color: 'var(--text-muted)' }}>
              Adjust technology and social pace sliders to explore how life might unfold through 2069.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={colorByEra}
            onClick={() => (colorByEra ? toggleColorByEra() : shiftEra(targetGen))}
            className="min-h-[40px] rounded-xl border px-3.5 py-2 text-sm font-bold"
            style={{
              borderColor: colorByEra ? activeMeta.color : 'var(--border-color)',
              backgroundColor: colorByEra ? activeMeta.color : 'var(--bg-elevated)',
              color: colorByEra ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            Color by era: {colorByEra ? 'On' : 'Off'}
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {FUTURE_COHORTS.map((c) => {
            const active = targetGen === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetGen(c.slug)}
                className="genos-elevated flex min-h-[60px] items-center gap-3 border-dashed p-3.5 text-left"
                style={{
                  borderColor: active ? c.color : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 2px ${c.color}` : 'none',
                }}
              >
                <EraAvatar slug={c.slug} color={c.color} size="sm" />
                <div>
                  <p className="font-display text-sm font-bold">{c.label}</p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>{c.years}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            { key: 'aiAutonomy', label: 'Everyday Smart Assistance' },
            { key: 'spatialComputing', label: 'Smart Eyewear & Spatial Tools' },
            { key: 'longevityWorkweek', label: 'Flexible Work & Longer Lives' },
            { key: 'climateUrbanShift', label: 'Clean Energy & Greener Cities' },
          ].map((s) => (
            <div key={s.key} className="genos-elevated p-4">
              <div className="mb-1.5 flex justify-between text-sm font-bold">
                <label htmlFor={`slider-${s.key}`}>{s.label}</label>
                <span>{sliders[s.key]}%</span>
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

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold text-white"
          style={{ backgroundColor: activeMeta.color }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
          <span>{loading ? 'Modeling...' : `Preview Speculative Scenario`}</span>
        </button>
      </SpotlightCard>

      {activeScenario && (
        <div
          className="genos-surface border-2 border-dashed p-6 space-y-5"
          style={{ borderColor: activeMeta.color }}
        >
          <div className="space-y-1.5">
            <span
              className="inline-block rounded-md px-2.5 py-0.5 text-xs font-bold uppercase text-white"
              style={{ backgroundColor: activeMeta.color }}
            >
              Speculative Forecast · {activeMeta.years}
            </span>
            <h2 className="font-display text-xl font-bold sm:text-2xl">{activeScenario.title}</h2>
            <p className="max-w-3xl text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {activeScenario.headline}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: GraduationCap, label: 'Schools & Learning (Speculative)', text: activeScenario.educationOutlook },
              { icon: Briefcase, label: 'Work & Purpose (Speculative)', text: activeScenario.careerLandscape },
              { icon: Users, label: 'Community & Friendships (Speculative)', text: activeScenario.socialNorms },
              { icon: Eye, label: 'Everyday Life (Speculative)', text: activeScenario.dailyInterface },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <div key={q.label} className="genos-elevated p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    <Icon size={15} aria-hidden="true" /> {q.label}
                  </p>
                  <p className="text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>{q.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
