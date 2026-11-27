import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Sparkles,
  Check,
  Copy,
  AlertTriangle,
  ThumbsUp,
  Loader2,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const CATEGORIES = [
  { id: 'job_posting', label: 'Job Posting' },
  { id: 'marketing', label: 'Marketing Ad' },
  { id: 'policy', label: 'Workplace Policy' },
  { id: 'ui_copy', label: 'Product / UI Copy' },
  { id: 'general', label: 'General Message' },
];

const PRESETS = [
  {
    label: 'Hype Job Ad (Red Flags)',
    category: 'job_posting',
    title: 'Senior Full-Stack Role Pitch',
    text: 'We are a fast-paced family looking for a rockstar 10x ninja developer to hustle hard, crush deadlines in-office 5 days a week, and wear many hats! Competitive salary based on experience.',
  },
  {
    label: 'Strict RTO Policy',
    category: 'policy',
    title: 'Mandatory Office Attendance Memo',
    text: 'Effective Monday, all staff must work 5 days in office with mandatory daily standups at 8:30 AM sharp. Remote flexibility is discontinued to rebuild company synergy.',
  },
  {
    label: 'Gen-Z Product Launch',
    category: 'marketing',
    title: 'Fintech Savings App Copy',
    text: 'No cap, your budget is cooked unless you lock in with VaultFlow. Auto-save spare change, zero hidden fees, total transparency—built for real life.',
  },
];

export default function StressTestPage() {
  const { generations, refreshSystemStatus } = useGenOs();
  const [title, setTitle] = useState(PRESETS[0].title);
  const [category, setCategory] = useState('job_posting');
  const [inputText, setInputText] = useState(PRESETS[0].text);
  const [targetSlugs, setTargetSlugs] = useState(['boomers', 'genx', 'millennials', 'genz']);
  const [activeReport, setActiveReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      const res = await apiRequest('/api/stress-tests');
      setHistory(res.reports || []);
      if (!activeReport && res.reports?.[0]) {
        setActiveReport(res.reports[0]);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadHistory();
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
      setError('Enter at least 12 characters of copy to stress-test.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/stress-tests/analyze', {
        method: 'POST',
        body: {
          title: title.trim(),
          category,
          inputText: inputText.trim(),
          targetGenerations: targetSlugs,
        },
      });
      setActiveReport(res.report);
      loadHistory();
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
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <section className="genos-surface p-6">
        <div
          className="mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <ShieldAlert size={13} />
          <span>CuspLab Audience Auditor · Friction Detection & Rewrite</span>
        </div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Message & Policy Stress-Tester
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Audit job ads, product copy, or workplace policies across multiple generations before shipping—catch jargon, trust gaps, and burnout flags early.
        </p>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setCategory(p.category);
                  setInputText(p.text);
                }}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                Load: {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Audit Label
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q3 Product Onboarding Copy"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your job description, marketing campaign, company memo, or UI copy..."
            className="w-full rounded-xl border p-3.5 text-sm outline-none"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          />

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Target Audience Cohorts ({targetSlugs.length} selected · 2–6)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {generations.map((g) => {
                const active = targetSlugs.includes(g.slug);
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => toggleTarget(g.slug)}
                    className="rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all"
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
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{loading ? 'Auditing Copy...' : 'Run Multi-Era Stress Test'}</span>
          </button>
        </form>
      </section>

      {/* Active Audit Report */}
      {activeReport && (
        <section className="space-y-5">
          {/* Harmony Summary Banner */}
          <div className="genos-surface flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Audit Report · {activeReport.title}
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold">
                Cross-Generational Harmony Score:{' '}
                <span
                  style={{
                    color:
                      activeReport.overallHarmonyScore >= 72
                        ? '#22c55e'
                        : activeReport.overallHarmonyScore >= 50
                        ? '#f59e0b'
                        : '#ef4444',
                  }}
                >
                  {activeReport.overallHarmonyScore}/100
                </span>
              </h2>
            </div>

            <div className="h-3 w-full max-w-xs overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${activeReport.overallHarmonyScore}%`,
                  backgroundColor:
                    activeReport.overallHarmonyScore >= 72
                      ? '#22c55e'
                      : activeReport.overallHarmonyScore >= 50
                      ? '#f59e0b'
                      : '#ef4444',
                }}
              />
            </div>
          </div>

          {/* Per-Cohort Breakdown Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {activeReport.cohortScores?.map((c) => (
              <div key={c.generationSlug} className="genos-surface p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <EraAvatar slug={c.generationSlug} color={c.color} size="sm" />
                    <div>
                      <h3 className="font-display text-base font-bold">{c.name}</h3>
                      <span
                        className="text-[11px] font-semibold"
                        style={{
                          color:
                            c.sentiment === 'Strong Fit'
                              ? '#22c55e'
                              : c.sentiment === 'Mixed'
                              ? '#f59e0b'
                              : '#ef4444',
                        }}
                      >
                        {c.sentiment}
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold" style={{ color: c.color }}>
                    {c.resonanceScore}%
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  {c.frictionFlags?.length > 0 && (
                    <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-2.5">
                      <p className="mb-1 flex items-center gap-1 font-semibold text-amber-400">
                        <AlertTriangle size={12} /> Friction Flags
                      </p>
                      <ul className="list-disc space-y-0.5 pl-4" style={{ color: 'var(--text-muted)' }}>
                        {c.frictionFlags.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {c.resonanceDrivers?.length > 0 && (
                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-2.5">
                      <p className="mb-1 flex items-center gap-1 font-semibold text-emerald-400">
                        <ThumbsUp size={12} /> What Works
                      </p>
                      <ul className="list-disc space-y-0.5 pl-4" style={{ color: 'var(--text-muted)' }}>
                        {c.resonanceDrivers.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="genos-elevated p-2.5" style={{ color: 'var(--text-primary)' }}>
                    <strong>Fix:</strong> {c.suggestedEdit}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Unified AI Rewrite */}
          <div className="genos-surface border-2 p-6" style={{ borderColor: 'var(--accent)' }}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Sparkles size={17} style={{ color: 'var(--accent)' }} />
                Unified Cross-Generational Rewrite
              </h3>
              <button
                onClick={() => copyRewrite(activeReport.unifiedRewrite)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'Copy Rewrite'}</span>
              </button>
            </div>
            <p className="genos-elevated whitespace-pre-line p-4 text-sm leading-relaxed">
              {activeReport.unifiedRewrite}
            </p>
          </div>
        </section>
      )}

      {/* Recent Saved Audits */}
      {history.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Saved Audits (MongoDB)</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {history.map((item) => (
              <button
                key={item._id}
                onClick={() => setActiveReport(item)}
                className="genos-surface p-4 text-left transition-all hover:opacity-90"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase font-semibold" style={{ color: 'var(--accent)' }}>
                    {item.category.replace('_', ' ')}
                  </span>
                  <span className="font-mono font-bold">{item.overallHarmonyScore}/100</span>
                </div>
                <p className="mt-1 truncate font-display text-sm font-bold">{item.title}</p>
                <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {item.inputText}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
