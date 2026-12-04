import React, { useEffect, useState } from 'react';
import {
  Dna,
  BarChart3,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Zap,
  PhoneCall,
  Wrench,
  Bot,
  Landmark,
  Crosshair,
  Sprout,
  Rocket,
  Phone,
  ListChecks,
  Headphones,
  PenTool,
  Puzzle,
  Flame,
  Cpu,
  Radio,
  Disc,
  Globe,
  Orbit,
  Award,
  Compass,
  Loader2,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import RadarChart from '../components/RadarChart.jsx';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const OPTION_ICONS = {
  PhoneCall,
  Wrench,
  Zap,
  Bot,
  Landmark,
  Crosshair,
  Sprout,
  Rocket,
  Phone,
  ListChecks,
  Headphones,
  Sparkles,
  PenTool,
  Puzzle,
  Flame,
  Cpu,
  Radio,
  Disc,
  Globe,
  Orbit,
  Award,
  Compass,
};

export default function DnaProfilerPage() {
  const { generations, refreshSystemStatus, shiftEra } = useGenOs();
  const [subTab, setSubTab] = useState('quiz');
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  // Start birthYear blank so visitors enter their own year rather than seeing a leftover value
  const [birthYear, setBirthYear] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoadingQuestions(true);
    apiRequest('/api/dna/questions')
      .then((res) => setQuestions(res.questions || []))
      .catch(() => setError('Could not load quiz questions. Please refresh.'))
      .finally(() => setLoadingQuestions(false));
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setAnalyticsLoading(true);
    try {
      const data = await apiRequest('/api/dna/analytics');
      setAnalytics(data);
    } catch {
      // ignore
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const submitAnswers = async (finalAnswers) => {
    const trimmed = birthYear.trim();
    if (!trimmed) {
      setError('Please enter your birth year (1883–2069) above before viewing your result.');
      return;
    }
    const yr = Number(trimmed);
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setError('Birth year must be between 1883 and 2069.');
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
          answers: finalAnswers,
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

  const handleTapOption = (questionId, optionId) => {
    setError('');
    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);
    if (stepIdx < questions.length - 1) {
      setTimeout(() => setStepIdx((i) => i + 1), 150);
    } else if (birthYear.trim()) {
      setTimeout(() => submitAnswers(nextAnswers), 180);
    }
  };

  const resetQuiz = () => {
    setResult(null);
    setAnswers({});
    setStepIdx(0);
    setError('');
  };

  const currentQuestion = questions[stepIdx];
  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id]);
  const chronoBaseline = generations.find((g) => g.slug === result?.profile?.chronologicalSlug);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Zap size={12} /> 20-Second Check
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Generational Mindset Quiz</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Enter your birth year and pick 5 quick everyday choices to compare your habits with all 11 cohorts.
            </p>
          </div>

          <div className="flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <button
              onClick={() => setSubTab('quiz')}
              className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: subTab === 'quiz' ? 'var(--accent)' : 'transparent',
                color: subTab === 'quiz' ? '#fff' : 'var(--text-muted)',
              }}
            >
              <Dna size={13} /> Quiz
            </button>
            <button
              onClick={() => {
                setSubTab('analytics');
                loadAnalytics();
              }}
              className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: subTab === 'analytics' ? 'var(--accent)' : 'transparent',
                color: subTab === 'analytics' ? '#fff' : 'var(--text-muted)',
              }}
            >
              <BarChart3 size={13} /> Saved Community Results ({analytics?.summary?.totalProfiles || 0})
            </button>
          </div>
        </div>
      </SpotlightCard>

      {subTab === 'quiz' && !result && (
        <SpotlightCard className="p-6">
          <div className="grid gap-3 border-b pb-4 sm:grid-cols-2" style={{ borderColor: 'var(--border-color)' }}>
            <div>
              <label htmlFor="quiz-birth-year" className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Your Birth Year (Required · 1883–2069)
              </label>
              <input
                id="quiz-birth-year"
                type="number"
                min={1883}
                max={2069}
                value={birthYear}
                onChange={(e) => {
                  setBirthYear(e.target.value);
                  setError('');
                }}
                placeholder="Enter birth year (e.g. 1995)"
                className="min-h-[42px] w-full rounded-xl border px-3 py-2 font-mono text-sm font-semibold outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label htmlFor="quiz-nickname" className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Your Name (Optional)
              </label>
              <input
                id="quiz-nickname"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex"
                className="min-h-[42px] w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {loadingQuestions ? (
            <p className="flex items-center gap-2 py-8 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              <Loader2 size={15} className="animate-spin" /> Loading quiz scenarios...
            </p>
          ) : !currentQuestion ? (
            <p className="py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
              No quiz questions available right now.
            </p>
          ) : (
            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {questions.map((q, i) => (
                    <button
                      key={q.id}
                      onClick={() => setStepIdx(i)}
                      aria-label={`Question ${i + 1}`}
                      className="h-2.5 w-8 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          i === stepIdx
                            ? 'var(--accent)'
                            : answers[q.id]
                            ? 'var(--accent-secondary)'
                            : 'var(--border-color)',
                      }}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                  {stepIdx + 1} / {questions.length}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold sm:text-2xl">{currentQuestion.prompt}</h2>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {currentQuestion.subtitle} — select one option:
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt) => {
                  const chosen = answers[currentQuestion.id] === opt.id;
                  const IconComp = OPTION_ICONS[opt.icon] || Sparkles;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleTapOption(currentQuestion.id, opt.id)}
                      className="genos-elevated flex min-h-[72px] items-center gap-3.5 p-4 text-left transition-colors"
                      style={{
                        borderColor: chosen ? 'var(--accent)' : 'var(--border-color)',
                        boxShadow: chosen ? '0 0 0 1.5px var(--accent)' : 'none',
                      }}
                    >
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: chosen ? 'var(--accent)' : 'var(--border-color)',
                          background: chosen
                            ? 'linear-gradient(135deg, var(--accent), var(--accent-secondary))'
                            : 'var(--accent-soft)',
                          color: chosen ? '#ffffff' : 'var(--accent)',
                        }}
                      >
                        <IconComp size={19} />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{opt.title}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {opt.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {allAnswered && (
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswers(answers)}
                    className="genos-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold"
                  >
                    <Sparkles size={15} />
                    <span>{submitting ? 'Calculating...' : 'See My Mindset Blend'}</span>
                  </button>
                </div>
              )}

              {submitting && (
                <p className="mt-4 flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  <Loader2 size={14} className="animate-spin" /> Building your generational blend...
                </p>
              )}
              {error && (
                <div className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400">
                  {error}
                </div>
              )}
            </div>
          )}
        </SpotlightCard>
      )}

      {subTab === 'quiz' && result && (
        <SpotlightCard className="p-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    {result.profile.archetypeTitle}
                  </span>
                  <span className="rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    Mindset Shift: {result.profile.eraDriftYears >= 0 ? `+${result.profile.eraDriftYears}` : result.profile.eraDriftYears} yrs
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold">
                  {result.profile.displayName} · <span style={{ color: 'var(--accent)' }}>{result.profile.dominantBehavioralName}</span> Mindset
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Born {result.profile.birthYear} ({result.profile.chronologicalName})
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => shiftEra(result.profile.dominantBehavioralSlug)}
                  className="genos-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold"
                >
                  Apply Era Colors
                </button>
                <button
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <RotateCcw size={13} /> Retake
                </button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-12 md:items-center">
              <div className="space-y-4 md:col-span-7">
                <p className="genos-elevated p-3.5 text-sm leading-relaxed">{result.profile.aiSummary}</p>

                <div className="flex h-3.5 w-full overflow-hidden rounded-full">
                  {result.profile.dnaBreakdown?.map((item) => (
                    <div key={item.generationSlug} style={{ width: `${item.percentage}%`, backgroundColor: item.color }} />
                  ))}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {result.profile.dnaBreakdown?.map((item) => (
                    <div key={item.generationSlug} className="genos-elevated flex items-center justify-between p-2.5">
                      <div className="flex items-center gap-2">
                        <EraAvatar slug={item.generationSlug} color={item.color} size="sm" />
                        <span className="text-xs font-semibold">{item.shortName || item.name}</span>
                      </div>
                      <span className="font-mono text-sm font-bold" style={{ color: item.color }}>
                        {item.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="genos-elevated flex justify-center p-4 md:col-span-5">
                <RadarChart
                  primaryScores={result.profile.behavioralScores}
                  comparisonScores={chronoBaseline?.behavioralVector}
                  comparisonLabel={chronoBaseline?.shortName}
                />
              </div>
            </div>
          </div>
        </SpotlightCard>
      )}

      {subTab === 'analytics' && (
        <section className="space-y-4">
          <SpotlightCard className="p-5">
            <h2 className="font-display text-lg font-bold">Saved Community Results</h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Aggregate summary of recent Mindset Quiz submissions saved across sessions.
            </p>
          </SpotlightCard>

          {analyticsLoading ? (
            <SpotlightCard className="p-6">
              <p className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                <Loader2 size={15} className="animate-spin" /> Loading saved community results...
              </p>
            </SpotlightCard>
          ) : !analytics || (analytics.summary?.totalProfiles || 0) === 0 ? (
            <SpotlightCard className="p-6">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No mindset profiles saved yet. Complete the 5-step quiz to add the first profile!
              </p>
            </SpotlightCard>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'People Assessed', val: analytics.summary?.totalProfiles || 0 },
                  { label: 'Average Mindset Shift', val: `${(analytics.summary?.avgDriftYears || 0) >= 0 ? '+' : ''}${Math.round(analytics.summary?.avgDriftYears || 0)} yrs` },
                  { label: 'Future-Tool Comfort', val: `${Math.round(analytics.summary?.avgAiReadiness || 0)}/100` },
                ].map((s) => (
                  <SpotlightCard key={s.label} className="p-4">
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                    <p className="mt-1 font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>{s.val}</p>
                  </SpotlightCard>
                ))}
              </div>

              <SpotlightCard className="p-5">
                <h3 className="mb-3 font-display text-sm font-bold">Recent Mindset Blends</h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {analytics.recentProfiles?.map((p) => (
                    <div key={p._id} className="genos-elevated flex items-center justify-between p-3 text-xs">
                      <div>
                        <p className="font-semibold">{p.displayName} ({p.birthYear})</p>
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
              </SpotlightCard>
            </>
          )}
        </section>
      )}
    </div>
  );
}
