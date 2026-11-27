import React, { useEffect, useState } from 'react';
import { Dna, BarChart3, Sparkles, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import RadarChart from '../components/RadarChart.jsx';
import EraAvatar from '../components/EraAvatar.jsx';

export default function DnaProfilerPage() {
  const { generations, user, refreshSystemStatus, shiftEra } = useGenOs();
  const [subTab, setSubTab] = useState('quiz'); // 'quiz' | 'analytics'
  const [questions, setQuestions] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [birthYear, setBirthYear] = useState(String(user?.birthYear || 1998));
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/dna/questions').then((res) => setQuestions(res.questions || [])).catch(() => {});
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await apiRequest('/api/dna/analytics');
      setAnalytics(data);
    } catch {
      // ignore
    }
  };

  const handleSelectOption = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    if (stepIdx < questions.length - 1) {
      setTimeout(() => setStepIdx((i) => i + 1), 160);
    }
  };

  const handleAnalyze = async () => {
    const yr = Number(birthYear);
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setError('Enter a valid birth year between 1883 and 2069.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/dna/analyze', {
        method: 'POST',
        body: {
          displayName: displayName.trim() || undefined,
          birthYear: yr,
          answers,
        },
      });
      setResult(res);
      loadAnalytics();
      refreshSystemStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setResult(null);
    setAnswers({});
    setStepIdx(0);
  };

  const currentQuestion = questions[stepIdx];
  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id]);
  const chronoBaseline = generations.find((g) => g.slug === result?.profile?.chronologicalSlug);

  return (
    <div className="space-y-6">
      {/* Header + Sub-Tab Toggle */}
      <section className="genos-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div
            className="mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Dna size={13} />
            <span>CuspLab Behavioral Profiler + MongoDB Aggregation Insights</span>
          </div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Generational DNA Profiler
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Birth year is only half the story. Measure your 6D behavioral DNA and see how many years ahead or behind your cohort you operate.
          </p>
        </div>

        <div className="flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          <button
            onClick={() => setSubTab('quiz')}
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: subTab === 'quiz' ? 'var(--accent)' : 'transparent',
              color: subTab === 'quiz' ? '#fff' : 'var(--text-muted)',
            }}
          >
            <Dna size={14} />
            <span>DNA Assessment</span>
          </button>
          <button
            onClick={() => {
              setSubTab('analytics');
              loadAnalytics();
            }}
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: subTab === 'analytics' ? 'var(--accent)' : 'transparent',
              color: subTab === 'analytics' ? '#fff' : 'var(--text-muted)',
            }}
          >
            <BarChart3 size={14} />
            <span>Global Insights ({analytics?.summary?.totalProfiles || 0})</span>
          </button>
        </div>
      </section>

      {subTab === 'quiz' && !result && (
        <section className="genos-surface p-6">
          {/* Identity & Progress */}
          <div className="grid gap-4 border-b pb-5 sm:grid-cols-2" style={{ borderColor: 'var(--border-color)' }}>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Your Birth Year (1883–2069)
              </label>
              <input
                type="number"
                min={1883}
                max={2069}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 font-mono text-sm font-semibold outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Display Name (Optional for Global Stats)
              </label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Jordan (Zillennial)"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {/* Question Stepper */}
          {currentQuestion && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                  Scenario {stepIdx + 1} of {questions.length}
                </span>
                <span>{Object.keys(answers).length}/{questions.length} answered</span>
              </div>

              <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${((stepIdx + 1) / questions.length) * 100}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>

              <h2 className="font-display text-xl font-bold">{currentQuestion.prompt}</h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                {currentQuestion.subtitle}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt) => {
                  const chosen = answers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                      className="genos-elevated flex flex-col justify-between p-4 text-left transition-all hover:scale-[1.01]"
                      style={{
                        borderColor: chosen ? 'var(--accent)' : 'var(--border-color)',
                        boxShadow: chosen ? '0 0 0 1px var(--accent)' : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          {opt.tag}
                        </span>
                        {chosen && <CheckCircle2 size={16} style={{ color: 'var(--accent)' }} />}
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed">{opt.label}</p>
                    </button>
                  );
                })}
              </div>

              {/* Navigation Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1.5">
                  {questions.map((q, i) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setStepIdx(i)}
                      className="h-7 w-7 rounded-lg font-mono text-xs font-bold"
                      style={{
                        backgroundColor:
                          i === stepIdx
                            ? 'var(--accent)'
                            : answers[q.id]
                            ? 'var(--accent-soft)'
                            : 'var(--bg-elevated)',
                        color: i === stepIdx ? '#fff' : 'var(--text-primary)',
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  {stepIdx < questions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setStepIdx((i) => i + 1)}
                      className="rounded-xl border px-4 py-2 text-xs font-semibold"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                    >
                      Next →
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!allAnswered || submitting}
                    onClick={handleAnalyze}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-45"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Sparkles size={15} />
                    <span>{submitting ? 'Computing DNA...' : 'Reveal My Generational DNA'}</span>
                  </button>
                </div>
              </div>

              {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
            </div>
          )}
        </section>
      )}

      {/* Results Dashboard */}
      {subTab === 'quiz' && result && (
        <section className="space-y-6">
          <div className="genos-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {result.profile.archetypeTitle}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
                  >
                    Era Drift: {result.profile.eraDriftYears >= 0 ? `+${result.profile.eraDriftYears}` : result.profile.eraDriftYears} years
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold">
                  {result.profile.displayName} ({result.profile.birthYear})
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                  Chronologically <strong style={{ color: 'var(--text-primary)' }}>{result.profile.chronologicalName}</strong> · Dominant Behavioral Match:{' '}
                  <strong style={{ color: 'var(--accent)' }}>{result.profile.dominantBehavioralName}</strong>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => shiftEra(result.profile.dominantBehavioralSlug)}
                  className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                >
                  Morph UI to Dominant DNA
                </button>
                <button
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <RotateCcw size={13} /> Retake
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-center">
              {/* Left: DNA Breakdown Bars */}
              <div className="space-y-4 lg:col-span-7">
                <p className="genos-elevated p-4 text-sm leading-relaxed">{result.profile.aiSummary}</p>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Behavioral Generational DNA Composition
                  </h3>
                  {/* Stacked Composition Bar */}
                  <div className="mb-4 flex h-4 w-full overflow-hidden rounded-full">
                    {result.profile.dnaBreakdown?.map((item) => (
                      <div
                        key={item.generationSlug}
                        style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                        title={`${item.name}: ${item.percentage}%`}
                      />
                    ))}
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {result.profile.dnaBreakdown?.map((item) => (
                      <div key={item.generationSlug} className="genos-elevated flex items-center justify-between p-3">
                        <div className="flex items-center gap-2.5">
                          <EraAvatar slug={item.generationSlug} color={item.color} size="sm" />
                          <span className="text-xs font-semibold">{item.name}</span>
                        </div>
                        <span className="font-mono text-sm font-bold" style={{ color: item.color }}>
                          {item.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {result.divergenceNote}
                </p>
              </div>

              {/* Right: SVG Radar Chart */}
              <div className="genos-elevated flex flex-col items-center justify-center p-5 lg:col-span-5">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  6D Behavioral Vector vs. Cohort
                </h3>
                <RadarChart
                  primaryScores={result.profile.behavioralScores}
                  comparisonScores={chronoBaseline?.behavioralVector}
                  comparisonLabel={chronoBaseline?.shortName}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Global Analytics Tab (MongoDB $facet Aggregation) */}
      {subTab === 'analytics' && analytics && (
        <section className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { label: 'Profiles Analyzed', val: analytics.summary?.totalProfiles || 0 },
              {
                label: 'Avg Era Drift',
                val: `${(analytics.summary?.avgDriftYears || 0) >= 0 ? '+' : ''}${Math.round(analytics.summary?.avgDriftYears || 0)} yrs`,
              },
              { label: 'Avg AI Readiness', val: `${Math.round(analytics.summary?.avgAiReadiness || 0)}/100` },
              { label: 'Avg Autonomy Drive', val: `${Math.round(analytics.summary?.avgAutonomy || 0)}/100` },
            ].map((stat) => (
              <div key={stat.label} className="genos-surface p-4">
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>
                  {stat.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="genos-surface p-5">
              <h3 className="mb-3 font-display text-base font-bold">Dominant Behavioral Cohorts ($group)</h3>
              <div className="space-y-2.5">
                {analytics.byDominantBehavioral?.map((row) => {
                  const total = analytics.summary?.totalProfiles || 1;
                  const pct = Math.round((row.count / total) * 100);
                  return (
                    <div key={row._id}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium">{row._id}</span>
                        <span className="font-mono">{row.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="genos-surface p-5">
              <h3 className="mb-3 font-display text-base font-bold">Recent Community DNA Passports</h3>
              <div className="space-y-2.5">
                {analytics.recentProfiles?.map((p) => (
                  <div key={p._id} className="genos-elevated flex items-center justify-between p-3 text-xs">
                    <div>
                      <p className="font-semibold">
                        {p.displayName} · <span className="font-mono">{p.birthYear}</span>
                      </p>
                      <p style={{ color: 'var(--text-muted)' }}>
                        {p.chronologicalName} <ArrowRight size={10} className="inline" /> {p.dominantBehavioralName}
                      </p>
                    </div>
                    <span className="rounded-md px-2 py-0.5 font-mono font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      {p.eraDriftYears >= 0 ? `+${p.eraDriftYears}` : p.eraDriftYears}y
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
