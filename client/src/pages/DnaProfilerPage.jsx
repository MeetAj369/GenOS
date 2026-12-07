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

export default function DnaProfilerPage({ onNavigate }) {
  const { generations, refreshSystemStatus, shiftEra, colorMode } = useGenOs();
  const [subTab, setSubTab] = useState('quiz');
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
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
      // Offline mode handles cleanly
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
    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);
    setError('');
    if (stepIdx < questions.length - 1) {
      setTimeout(() => setStepIdx((i) => i + 1), 150);
    } else if (birthYear.trim()) {
      setTimeout(() => submitAnswers(nextAnswers), 160);
    } else {
      setError('Enter your birth year (1883–2069) above, then tap "See My Quiz Result".');
    }
  };

  const resetQuiz = () => {
    setResult(null);
    setAnswers({});
    setStepIdx(0);
    setError('');
  };

  const currentQuestion = questions[stepIdx];
  const chronoBaseline = generations.find((g) => g.slug === result?.profile?.chronologicalSlug);
  const safeAccent = (slug, fallback) => {
    const g = generations.find((item) => item.slug === slug);
    if (!g) return fallback || 'var(--accent)';
    return colorMode === 'dark' ? g.darkAccent || fallback : g.accentColor || fallback;
  };

  return (
    <div className="mx-auto max-w-4xl min-w-0 space-y-6">
      <SpotlightCard accentColor="#6366f1" className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: '#6366f1' }}
            >
              <Zap size={13} aria-hidden="true" /> Quick 5-Step Assessment
            </span>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">20-Second Quiz</h1>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              See whether your daily habits match your birth year—or lean older or younger.
            </p>
          </div>

          <div className="flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <button
              type="button"
              onClick={() => setSubTab('quiz')}
              aria-pressed={subTab === 'quiz'}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold"
              style={{
                backgroundColor: subTab === 'quiz' ? 'var(--btn-bg)' : 'transparent',
                color: subTab === 'quiz' ? '#fff' : 'var(--text-primary)',
              }}
            >
              <Dna size={15} aria-hidden="true" /> Quiz
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('analytics');
                loadAnalytics();
              }}
              aria-pressed={subTab === 'analytics'}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold"
              style={{
                backgroundColor: subTab === 'analytics' ? 'var(--btn-bg)' : 'transparent',
                color: subTab === 'analytics' ? '#fff' : 'var(--text-primary)',
              }}
            >
              <BarChart3 size={15} aria-hidden="true" /> Saved Results ({analytics?.summary?.totalProfiles || 0})
            </button>
          </div>
        </div>
      </SpotlightCard>

      {subTab === 'quiz' && !result && (
        <SpotlightCard className="p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 border-b pb-5 sm:grid-cols-2" style={{ borderColor: 'var(--border-color)' }}>
            <div className="min-w-0">
              <label htmlFor="quiz-birth-year" className="mb-1 block text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Your Birth Year (1883–2069)
              </label>
              <input
                id="quiz-birth-year"
                type="number"
                inputMode="numeric"
                min={1883}
                max={2069}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                placeholder="e.g. 1998"
                className="min-h-[46px] w-full rounded-xl border px-3.5 py-2 text-base font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="quiz-display-name" className="mb-1 block text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Your Name (Optional)
              </label>
              <input
                id="quiz-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex"
                className="min-h-[46px] w-full rounded-xl border px-3.5 py-2 text-base"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {loadingQuestions ? (
            <p className="mt-6 flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading quiz steps...
            </p>
          ) : currentQuestion ? (
            <div className="mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {questions.map((q, i) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setStepIdx(i)}
                      aria-label={`Question ${i + 1} of ${questions.length}`}
                      aria-current={i === stepIdx ? 'step' : undefined}
                      className="h-3 w-9 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          i === stepIdx
                            ? 'var(--btn-bg)'
                            : answers[q.id]
                            ? 'var(--accent)'
                            : 'var(--border-color)',
                      }}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                  Step {stepIdx + 1} of {questions.length}
                </span>
              </div>
              <div
                className="mb-5 h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(((stepIdx + 1) / questions.length) * 100)}%`,
                    backgroundColor: 'var(--btn-bg)',
                  }}
                />
              </div>

              <h2 className="font-display text-xl font-bold sm:text-2xl">{currentQuestion.prompt}</h2>
              <p className="mt-1 text-base" style={{ color: 'var(--text-muted)' }}>
                {currentQuestion.subtitle} — pick the option closest to you:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt) => {
                  const chosen = answers[currentQuestion.id] === opt.id;
                  const IconComp = OPTION_ICONS[opt.icon] || Sparkles;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleTapOption(currentQuestion.id, opt.id)}
                      className="genos-elevated flex min-w-0 w-full items-start gap-3.5 p-4 text-left"
                      style={{
                        borderColor: chosen ? 'var(--btn-bg)' : 'var(--border-color)',
                        boxShadow: chosen ? '0 0 0 2px var(--btn-bg)' : 'none',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: chosen ? 'var(--btn-bg)' : 'var(--border-color)',
                          backgroundColor: chosen ? 'var(--btn-bg)' : 'var(--accent-soft)',
                          color: chosen ? '#ffffff' : 'var(--accent)',
                        }}
                      >
                        <IconComp size={19} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-bold break-words">{opt.title}</p>
                        <p className="mt-0.5 text-sm break-words" style={{ color: 'var(--text-muted)' }}>
                          {opt.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {Object.keys(answers).length === questions.length && questions.length > 0 && (
                <div className="mt-5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => submitAnswers(answers)}
                    className="genos-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold"
                  >
                    {submitting ? (
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles size={16} aria-hidden="true" />
                    )}
                    <span>{submitting ? 'Calculating...' : 'See My Quiz Result'}</span>
                  </button>
                </div>
              )}

              {error && (
                <p role="alert" className="mt-4 text-sm font-semibold text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                <strong>Privacy:</strong>{' '}
                {import.meta.env.VITE_API_URL
                  ? 'Quiz responses are saved to the connected server database for aggregate trends—name is optional.'
                  : 'Answers stay in your browser local storage—no account needed and nothing leaves your device.'}
              </p>
            </div>
          ) : null}
        </SpotlightCard>
      )}

      {subTab === 'quiz' && result && (
        <SpotlightCard accentColor={safeAccent(result.profile.dominantBehavioralSlug, '#6366f1')} className="p-5 sm:p-6">
          <div className="space-y-5">
            <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-start sm:justify-between" style={{ borderColor: 'var(--border-color)' }}>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-sm font-bold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {result.profile.archetypeTitle}
                  </span>
                  <span
                    className="rounded-full px-3 py-1 text-sm font-semibold"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                  >
                    Mindset Shift: {result.profile.eraDriftYears >= 0 ? `+${result.profile.eraDriftYears}` : result.profile.eraDriftYears} yrs
                  </span>
                </div>
                <h2 className="pt-1 font-display text-2xl font-bold break-words">
                  {result.profile.displayName} · <span style={{ color: 'var(--accent)' }}>{result.profile.dominantBehavioralName}</span> Mindset
                </h2>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  Born {result.profile.birthYear} ({result.profile.chronologicalName})
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => shiftEra(result.profile.dominantBehavioralSlug)}
                  className="genos-btn-primary min-h-[40px] rounded-xl px-4 py-2 text-sm font-bold"
                >
                  Color by this era
                </button>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <RotateCcw size={14} aria-hidden="true" /> Retake
                </button>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('explorer')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold"
                    style={{
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Compass size={14} aria-hidden="true" /> All Eras
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="min-w-0 space-y-4 md:col-span-7">
                <p className="genos-elevated p-4 text-base leading-relaxed break-words">
                  {result.profile.aiSummary}
                </p>

                <div className="flex h-3.5 w-full overflow-hidden rounded-full">
                  {result.profile.dnaBreakdown?.map((item) => (
                    <div key={item.generationSlug} style={{ width: `${item.percentage}%`, backgroundColor: item.color }} />
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {result.profile.dnaBreakdown?.map((item) => (
                    <div
                      key={item.generationSlug}
                      className="genos-elevated flex min-w-0 items-center justify-between gap-2 p-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <EraAvatar slug={item.generationSlug} color={item.color} size="sm" />
                        <span className="text-sm font-bold break-words">
                          {item.shortName || item.name}
                        </span>
                      </div>
                      <span
                        className="shrink-0 text-sm font-bold"
                        style={{ color: safeAccent(item.generationSlug, item.color) }}
                      >
                        {item.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="genos-elevated flex min-w-0 justify-center p-4 md:col-span-5">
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
            <p className="mt-1 text-base" style={{ color: 'var(--text-muted)' }}>
              Aggregate summary of recent 20-Second Quiz submissions saved on this browser or server.
            </p>
          </SpotlightCard>

          {analyticsLoading ? (
            <SpotlightCard className="p-6">
              <p className="flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
                <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Loading saved results...
              </p>
            </SpotlightCard>
          ) : !analytics || (analytics.summary?.totalProfiles || 0) === 0 ? (
            <SpotlightCard className="p-6">
              <p className="text-base" style={{ color: 'var(--text-muted)' }}>
                No quiz profiles saved yet. Complete the 5-step quiz to view your blend here!
              </p>
            </SpotlightCard>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { label: 'People Assessed', val: analytics.summary?.totalProfiles || 0 },
                  { label: 'Average Mindset Shift', val: `${(analytics.summary?.avgDriftYears || 0) >= 0 ? '+' : ''}${Math.round(analytics.summary?.avgDriftYears || 0)} yrs` },
                  { label: 'Future-Tool Comfort', val: `${Math.round(analytics.summary?.avgAiReadiness || 0)}/100` },
                ].map((s) => (
                  <SpotlightCard key={s.label} className="p-4">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                    <p className="mt-1 font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>{s.val}</p>
                  </SpotlightCard>
                ))}
              </div>

              <SpotlightCard className="p-5">
                <h3 className="mb-3 font-display text-base font-bold">Recent Mindset Blends</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {analytics.recentProfiles?.map((p) => (
                    <div
                      key={p._id}
                      className="genos-elevated flex min-w-0 w-full items-start justify-between gap-3 p-3.5 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold break-words">{p.displayName} ({p.birthYear})</p>
                        <p className="mt-0.5 break-words" style={{ color: 'var(--text-muted)' }}>
                          {p.chronologicalName} <ArrowRight size={12} className="inline" aria-hidden="true" /> {p.dominantBehavioralName}
                        </p>
                      </div>
                      <span
                        className="shrink-0 rounded-md px-2.5 py-0.5 text-sm font-bold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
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
