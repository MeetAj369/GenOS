import React, { useEffect, useState } from 'react';
import {
  Rocket,
  GraduationCap,
  Briefcase,
  Users,
  Eye,
  AlertOctagon,
  ThumbsUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const FUTURE_COHORTS = [
  { slug: 'beta', label: 'Gen Beta', years: '2025–2039', desc: 'The first generation of the AI era', color: '#d93870' },
  { slug: 'gamma', label: 'Gen Gamma', years: '2040–2054', desc: 'Growing up in a world of innovation & change', color: '#e26a2c' },
  { slug: 'delta', label: 'Gen Delta', years: '2055–2069', desc: 'Future leaders of a smarter tomorrow', color: '#2b8f66' },
];

const SLIDER_META = [
  { key: 'aiAutonomy', label: 'AI & Robotics Autonomy', low: 'Assistive Tools', high: 'Ambient Autonomous Agents' },
  { key: 'spatialComputing', label: 'Spatial / AR Interfaces', low: 'Screen-Centric', high: 'Screenless Holographic HUD' },
  { key: 'longevityWorkweek', label: 'Longevity & Flexible Work', low: 'Standard 40h Career', high: '100-Yr Multi-Chapter Sabbaticals' },
  { key: 'climateUrbanShift', label: 'Climate & Clean-Grid Shift', low: 'Incremental Policy', high: 'Regenerative Bio-Cities' },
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
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadGallery = async () => {
    try {
      const res = await apiRequest('/api/scenarios');
      setGallery(res.scenarios || []);
      if (!activeScenario && res.scenarios?.[0]) {
        setActiveScenario(res.scenarios[0]);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadGallery();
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
      loadGallery();
      refreshSystemStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const res = await apiRequest(`/api/scenarios/${id}/upvote`, { method: 'POST' });
      setGallery((prev) => prev.map((s) => (s._id === id ? res.scenario : s)));
      if (activeScenario?._id === id) setActiveScenario(res.scenario);
    } catch {
      // ignore
    }
  };

  const activeMeta = FUTURE_COHORTS.find((c) => c.slug === targetGen);

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <section className="genos-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div
              className="mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Rocket size={13} />
              <span>2025–2069 Speculative Forecasting Lab</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Beta · Gamma · Delta Scenario Simulator
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Explore how macro technology and climate forces shape the cohorts born between 2025 and 2069—saved directly to MongoDB.
            </p>
          </div>

          <button
            onClick={() => shiftEra(targetGen)}
            className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{ borderColor: activeMeta.color, color: activeMeta.color }}
          >
            Preview {activeMeta.label} UI Theme
          </button>
        </div>

        {/* Target Future Cohort Cards */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {FUTURE_COHORTS.map((c) => {
            const active = targetGen === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setTargetGen(c.slug)}
                className="genos-elevated flex items-center gap-3 p-4 text-left transition-all"
                style={{
                  borderColor: active ? c.color : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 1px ${c.color}` : 'none',
                }}
              >
                <EraAvatar slug={c.slug} color={c.color} size="md" />
                <div>
                  <p className="font-display text-sm font-bold">{c.label}</p>
                  <p className="font-mono text-[11px]" style={{ color: c.color }}>
                    {c.years}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {c.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 4 Sliders */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {SLIDER_META.map((s) => (
            <div key={s.key} className="genos-elevated p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold">{s.label}</span>
                <span className="font-mono font-bold" style={{ color: activeMeta.color }}>
                  {sliders[s.key]}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sliders[s.key]}
                onChange={(e) =>
                  setSliders((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                }
                className="w-full accent-current"
                style={{ color: activeMeta.color }}
              />
              <div className="mt-1 flex justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                <span>{s.low}</span>
                <span>{s.high}</span>
              </div>
            </div>
          ))}
        </div>

        {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
          style={{ backgroundColor: activeMeta.color }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          <span>{loading ? 'Simulating Future...' : `Simulate ${activeMeta.label} World`}</span>
        </button>
      </section>

      {/* Active Forecast Output */}
      {activeScenario && (
        <section className="genos-surface p-6 space-y-5">
          <div className="border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {activeScenario.targetName} ({activeScenario.yearWindow})
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold">{activeScenario.title}</h2>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {activeScenario.headline}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: GraduationCap, title: 'Education & Learning', body: activeScenario.educationOutlook },
              { icon: Briefcase, title: 'Career Landscape', body: activeScenario.careerLandscape },
              { icon: Users, title: 'Social Norms & Prestige', body: activeScenario.socialNorms },
              { icon: Eye, title: 'Daily Human Interface', body: activeScenario.dailyInterface },
            ].map((quad) => {
              const Icon = quad.icon;
              return (
                <div key={quad.title} className="genos-elevated p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    <Icon size={15} />
                    <span>{quad.title}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{quad.body}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs">
              <p className="mb-2 flex items-center gap-1.5 font-bold text-amber-400">
                <AlertOctagon size={14} /> Societal Watchouts
              </p>
              <ul className="list-disc space-y-1 pl-4" style={{ color: 'var(--text-muted)' }}>
                {activeScenario.riskWatchouts?.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="genos-elevated p-4 text-xs">
              <p className="mb-2 font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Emerging Roles ({activeScenario.yearWindow})
              </p>
              <div className="flex flex-wrap gap-2">
                {activeScenario.emergingRoles?.map((role) => (
                  <span
                    key={role}
                    className="rounded-lg border px-2.5 py-1.5 font-semibold"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Community Forecast Gallery */}
      {gallery.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Community Future Scenarios (MongoDB)</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {gallery.map((s) => (
              <div key={s._id} className="genos-surface flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <span>{s.targetName} · {s.yearWindow}</span>
                    <span>AI {s.sliders?.aiAutonomy}% · Spatial {s.sliders?.spatialComputing}%</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold">{s.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {s.headline}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--border-color)' }}>
                  <button
                    onClick={() => setActiveScenario(s)}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    Inspect Scenario →
                  </button>
                  <button
                    onClick={() => handleUpvote(s._id)}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <ThumbsUp size={12} />
                    <span>{s.upvotes || 0}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
