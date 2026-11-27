import React, { useEffect, useState } from 'react';
import { Rocket, GraduationCap, Briefcase, Users, Eye, Loader2, Sparkles } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const FUTURE_COHORTS = [
  { slug: 'beta', label: 'Gen Beta', years: '2025–2039', color: '#d93870' },
  { slug: 'gamma', label: 'Gen Gamma', years: '2040–2054', color: '#e26a2c' },
  { slug: 'delta', label: 'Gen Delta', years: '2055–2069', color: '#2b8f66' },
];

export default function FutureLabPage() {
  const { shiftEra, refreshSystemStatus } = useGenOs();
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
      <section className="genos-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Rocket size={12} /> 2025–2069 Simulator
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Future Scenario Lab</h1>
          </div>
          <button
            onClick={() => shiftEra(targetGen)}
            className="rounded-xl border px-3 py-1.5 text-xs font-semibold"
            style={{ borderColor: activeMeta.color, color: activeMeta.color }}
          >
            Preview {activeMeta.label} Theme
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {FUTURE_COHORTS.map((c) => {
            const active = targetGen === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setTargetGen(c.slug)}
                className="genos-elevated flex items-center gap-3 p-3.5 text-left"
                style={{
                  borderColor: active ? c.color : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 1.5px ${c.color}` : 'none',
                }}
              >
                <EraAvatar slug={c.slug} color={c.color} size="sm" />
                <div>
                  <p className="font-display text-sm font-bold">{c.label}</p>
                  <p className="font-mono text-[11px]" style={{ color: c.color }}>{c.years}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            { key: 'aiAutonomy', label: 'AI Autonomy' },
            { key: 'spatialComputing', label: 'Spatial / AR Tech' },
            { key: 'longevityWorkweek', label: 'Flexible Work & Longevity' },
            { key: 'climateUrbanShift', label: 'Clean Energy & Eco-Cities' },
          ].map((s) => (
            <div key={s.key} className="genos-elevated p-3.5">
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>{s.label}</span>
                <span className="font-mono" style={{ color: activeMeta.color }}>{sliders[s.key]}%</span>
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

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: activeMeta.color }}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
          <span>{loading ? 'Simulating...' : `Simulate ${activeMeta.label}`}</span>
        </button>
      </section>

      {activeScenario && (
        <section className="genos-surface p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold">{activeScenario.title}</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {activeScenario.headline}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: GraduationCap, label: 'Learning', text: activeScenario.educationOutlook },
              { icon: Briefcase, label: 'Careers', text: activeScenario.careerLandscape },
              { icon: Users, label: 'Culture', text: activeScenario.socialNorms },
              { icon: Eye, label: 'Daily Tech', text: activeScenario.dailyInterface },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <div key={q.label} className="genos-elevated p-4">
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: 'var(--accent)' }}>
                    <Icon size={13} /> {q.label}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{q.text}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
