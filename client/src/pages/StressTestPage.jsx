import React, { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles, Check, Copy, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const PRESET =
  'Mandatory attendance! We are a fast-paced family looking for a rockstar ninja who hustles nonstop 5 days a week with zero excuses. Pay depends on experience.';

export default function StressTestPage() {
  const { generations, refreshSystemStatus } = useGenOs();
  const [category, setCategory] = useState('job_posting');
  const [inputText, setInputText] = useState(PRESET);
  const [targetSlugs, setTargetSlugs] = useState(['boomers', 'genx', 'millennials', 'genz']);
  const [activeReport, setActiveReport] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInitialLoading(true);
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
      setError('Enter at least 12 characters to check your message.');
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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SpotlightCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <ShieldAlert size={12} /> Message & Tone Check
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Check How Your Words Land Across Ages</h1>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Spot blind spots in invitations, announcements, job posts, or everyday notes before hitting send.
            </p>
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Message category"
            className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold outline-none"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="job_posting">Workplace & Hiring</option>
            <option value="marketing">Event or Brand Invite</option>
            <option value="policy">School or Team Policy</option>
            <option value="general">Everyday / Family Note</option>
          </select>
        </div>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste an announcement, event invite, job notice, or message..."
            className="w-full rounded-xl border p-3.5 text-sm outline-none"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {generations.map((g) => {
                const active = targetSlugs.includes(g.slug);
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => toggleTarget(g.slug)}
                    aria-pressed={active}
                    className="min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold"
                    style={{
                      borderColor: active ? g.badgeColor : 'var(--border-color)',
                      backgroundColor: active ? g.badgeColor : 'var(--bg-elevated)',
                      color: active ? '#fff' : 'var(--text-muted)',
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
              className="genos-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              <span>{loading ? 'Checking...' : 'Check Message'}</span>
            </button>
          </div>
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400">
              {error}
            </div>
          )}
        </form>
      </SpotlightCard>

      {(initialLoading || loading) && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={16} className="animate-spin" /> Evaluating tone patterns across selected generations...
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !loading && !activeReport && (
        <SpotlightCard className="p-6">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Enter a message above and click <strong>Check Message</strong> to see estimated cohort resonance and suggested rewrites.
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !loading && activeReport && (
        <section className="space-y-4">
          <SpotlightCard className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Estimated All-Ages Resonance
                </p>
                <p className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
                  {activeReport.overallHarmonyScore}/100
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Note: Scores are rough estimates based on word patterns and generational tone heuristics—use as a directional guide.
                </p>
              </div>
              <div className="h-3 w-full max-w-xs overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${activeReport.overallHarmonyScore}%`, backgroundColor: 'var(--accent)' }}
                />
              </div>
            </div>
          </SpotlightCard>

          <div className="grid gap-3 sm:grid-cols-2">
            {activeReport.cohortScores?.map((c) => (
              <SpotlightCard key={c.generationSlug} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <EraAvatar slug={c.generationSlug} color={c.color} size="sm" />
                    <div>
                      <h3 className="font-display text-sm font-bold">{c.name}</h3>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.sentiment}</span>
                    </div>
                  </div>
                  <span className="font-mono text-base font-bold" style={{ color: c.color }}>
                    ~{c.resonanceScore}%
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Watchout:</strong> {c.frictionFlags?.[0]}
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--accent)' }}>Tip:</strong> {c.suggestedEdit}
                </p>
              </SpotlightCard>
            ))}
          </div>

          <SpotlightCard className="border-2 p-5" style={{ borderColor: 'var(--accent)' }}>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">Polished All-Ages Version</h3>
              <button
                onClick={() => copyRewrite(activeReport.unifiedRewrite)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="genos-elevated whitespace-pre-line p-3.5 text-sm leading-relaxed">
              {activeReport.unifiedRewrite}
            </p>
          </SpotlightCard>
        </section>
      )}
    </div>
  );
}
