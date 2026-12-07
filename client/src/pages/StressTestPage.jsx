import React, { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles, Check, Copy, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const PRESET =
  'Mandatory attendance! We are a fast-paced family looking for a rockstar ninja who hustles nonstop 5 days a week with zero excuses. Pay depends on experience.';

export default function StressTestPage() {
  const { generations, refreshSystemStatus, colorMode } = useGenOs();
  const [category, setCategory] = useState('job_posting');
  const [inputText, setInputText] = useState(PRESET);
  const [targetSlugs, setTargetSlugs] = useState(['boomers', 'genx', 'millennials', 'genz']);
  const [activeReport, setActiveReport] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/stress-tests')
      .then((res) => {
        if (res.reports?.[0]) setActiveReport(res.reports[0]);
      })
      .catch(() => {})
      .finally(() => setInitialLoading(false));
  }, []);

  const toggleTarget = (slug) => {
    setTargetSlugs((prev) => {
      if (prev.includes(slug)) return prev.length > 2 ? prev.filter((s) => s !== slug) : prev;
      if (prev.length >= 6) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    if (inputText.trim().length < 12) {
      setError('Enter at least 12 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/stress-tests/analyze', {
        method: 'POST',
        body: {
          title: 'Message Check',
          category,
          inputText: inputText.trim(),
          targetGenerations: targetSlugs,
        },
      });
      setActiveReport(res.report);
      refreshSystemStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyRewrite = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const safeTextColor = (slug, fallback) => {
    const g = generations.find((item) => item.slug === slug);
    if (!g) return fallback || 'var(--accent)';
    return colorMode === 'dark' ? g.darkAccent || fallback : g.accentColor || fallback;
  };

  return (
    <div className="mx-auto max-w-5xl min-w-0 space-y-6">
      <SpotlightCard accentColor="#1d5fa3" className="p-5 sm:p-6">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: '#1d5fa3' }}
              >
                <ShieldAlert size={13} aria-hidden="true" /> Message &amp; Tone Check
              </span>
              <h1 className="font-display text-2xl font-bold sm:text-3xl">Message Check</h1>
              <p className="text-base" style={{ color: 'var(--text-muted)' }}>
                Check invitations, job posts, or team announcements for phrases that may put off certain generations.
              </p>
            </div>

            <div className="shrink-0">
              <label htmlFor="stress-category" className="sr-only">
                Message category
              </label>
              <select
                id="stress-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-[42px] rounded-xl border px-3 py-1.5 text-sm font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="job_posting">Workplace &amp; Hiring</option>
                <option value="marketing">Event or Brand Invite</option>
                <option value="policy">School or Team Policy</option>
                <option value="general">Everyday / Family Note</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-3">
            <label htmlFor="stress-input" className="sr-only">
              Message text to check across generations
            </label>
            <textarea
              id="stress-input"
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste an announcement, event invite, job notice, or message..."
              className="w-full min-w-0 rounded-xl border p-3.5 text-base"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            />

            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Target audiences (select 2 to 6 · Selected: {targetSlugs.length}/6)
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {generations.map((g) => {
                  const active = targetSlugs.includes(g.slug);
                  return (
                    <button
                      key={g.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTarget(g.slug)}
                      className="min-h-[38px] rounded-full border px-3 py-1 text-sm font-bold"
                      style={{
                        borderColor: active ? g.badgeColor : 'var(--border-color)',
                        backgroundColor: active ? g.badgeColor : 'var(--bg-elevated)',
                        color: active ? '#fff' : 'var(--text-primary)',
                      }}
                    >
                      {g.shortName}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="genos-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles size={16} aria-hidden="true" />
                )}
                <span>{loading ? 'Checking...' : 'Check Message'}</span>
              </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              <strong>Privacy:</strong>{' '}
              {import.meta.env.VITE_API_URL
                ? 'Text entered here is sent to the connected server API to analyze tone—avoid confidential or sensitive information.'
                : 'Checks run locally inside your browser and save only on this device—nothing you paste leaves your browser.'}
            </p>
          </form>
        </div>
      </SpotlightCard>

      {(initialLoading || loading) && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Checking wording across selected generations...
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !loading && activeReport && (
        <section className="space-y-4">
          <SpotlightCard
            accentColor={
              activeReport.overallHarmonyScore >= 70
                ? '#15803d'
                : activeReport.overallHarmonyScore >= 45
                ? '#b45309'
                : '#b91c1c'
            }
            className="p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold" style={{ color: 'var(--text-muted)' }}>
                    Estimated All-Ages Resonance
                  </p>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{
                      backgroundColor:
                        activeReport.overallHarmonyScore >= 70
                          ? '#15803d'
                          : activeReport.overallHarmonyScore >= 45
                          ? '#b45309'
                          : '#b91c1c',
                    }}
                  >
                    {activeReport.overallHarmonyScore >= 70
                      ? 'Strong Cross-Era Fit'
                      : activeReport.overallHarmonyScore >= 45
                      ? 'Mixed Tone'
                      : 'High Friction Risk'}
                  </span>
                </div>
                <p className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
                  {activeReport.overallHarmonyScore}/100
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Rough directional estimate based on wording patterns and generational communication preferences.
                </p>
              </div>
              <div className="h-3 w-full max-w-xs overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${activeReport.overallHarmonyScore}%`, backgroundColor: 'var(--btn-bg)' }}
                />
              </div>
            </div>
          </SpotlightCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {activeReport.cohortScores?.map((c) => {
              const txtColor = safeTextColor(c.generationSlug, c.color);
              return (
                <SpotlightCard key={c.generationSlug} accentColor={c.color} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <EraAvatar slug={c.generationSlug} color={c.color} size="sm" />
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold break-words">{c.name}</h2>
                        <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                          {c.sentiment}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-lg font-bold" style={{ color: txtColor }}>
                      ~{c.resonanceScore}%
                    </span>
                  </div>
                  {c.resonanceDrivers?.[0] && (
                    <p className="mt-3 text-sm leading-relaxed break-words" style={{ color: 'var(--text-muted)' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>Strength:</strong> {c.resonanceDrivers[0]}
                    </p>
                  )}
                  <p className="mt-2 text-sm sm:text-base leading-relaxed break-words" style={{ color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Watchout:</strong> {c.frictionFlags?.[0]}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed break-words" style={{ color: 'var(--text-muted)' }}>
                    <strong style={{ color: txtColor }}>Tip:</strong> {c.suggestedEdit}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>

          <SpotlightCard className="border-2 p-5" style={{ borderColor: 'var(--accent)' }}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Polished All-Ages Version</h2>
              <button
                type="button"
                onClick={() => copyRewrite(activeReport.unifiedRewrite)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="genos-elevated whitespace-pre-line break-words p-4 text-base leading-relaxed">
              {activeReport.unifiedRewrite}
            </p>
          </SpotlightCard>
        </section>
      )}
    </div>
  );
}
