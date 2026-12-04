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
  const { generations, user, refreshSystemStatus, shiftEra } = useGenOs();
  const [subTab, setSubTab] = useState('quiz');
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

  const submitAnswers = async (finalAnswers) => {
    const yr = Number(birthYear);
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setError('Enter a birth year between 1883 and 2069.');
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
    if (stepIdx < questions.length - 1) {
      setTimeout(() => setStepIdx((i) => i + 1), 150);
    } else {
      setTimeout(() => submitAnswers(nextAnswers), 180);
    }
  };

  const resetQuiz = () => {
    setResult(null);
    setAnswers({});
    setStepIdx(0);
  };

  const currentQuestion = questions[stepIdx];
  const chronoBaseline = generations.find((g) => g.slug === result?.profile?.chronologicalSlug);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Zap size={14} aria-hidden="true" /> Quick assessment
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">20-Second Quiz</h1>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Does your everyday style match your birth year—or lean older or younger?
            </p>
          </div>

          <div className="flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <button
              type="button"
              onClick={() => setSubTab('quiz')}
              aria-pressed={subTab === 'quiz'}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold"
              style={{
                backgroundColor: subTab === 'quiz' ? 'var(--btn-bg)' : 'transparent',
                color: subTab === 'quiz' ? '#fff' : 'var(--text-primary)',
              }}
            >
              <Dna size={14} aria-hidden="true" /> Quiz
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('analytics');
                loadAnalytics();
              }}
              aria-pressed={subTab === 'analytics'}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold"
              style={{
                backgroundColor: subTab === 'analytics' ? 'var(--btn-bg)' : 'transparent',
                color: subTab === 'analytics' ? '#fff' : 'var(--text-primary)',
              }}
            >
              <BarChart3 size={14} aria-hidden="true" /> Trends ({analytics?.summary?.totalProfiles || 0})
            </button>
          </div>
        </div>
      </SpotlightCard>

      {subTab === 'quiz' && !result && (
        <SpotlightCard className="p-6">
          <div className="grid gap-3 border-b pb-4 sm:grid-cols-2" style={{ borderColor: 'var(--border-color)' }}>
            <div>
              <label htmlFor="quiz-birth-year" className="mb-1 block text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Your Birth Year
              </label>
              <input
                id="quiz-birth-year"
                type="number"
                min={1883}
                max={2069}
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border px-3 py-2 text-base font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label htmlFor="quiz-display-name" className="mb-1 block text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Your Name (Optional)
              </label>
              <input
                id="quiz-display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex"
                className="min-h-[44px] w-full rounded-xl border px-3 py-2 text-base"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {currentQuestion && (
            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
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
                            ? 'var(--accent-secondary)'
                            : answers[q.id]
                            ? 'var(--accent)'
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
                {currentQuestion.subtitle} — pick the option closest to you:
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
                      className="genos-elevated group flex items-center gap-3.5 p-4 text-left transition-all hover:-translate-y-0.5"
                      style={{
                        borderColor: chosen ? 'var(--accent)' : 'var(--border-color)',
                        boxShadow: chosen ? '0 0 0 1.5px var(--accent)' : 'none',
                      }}
                    >
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors"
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
                        <p className="font-display text-sm font-bold">{opt.title}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {opt.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitting && (
                <p className="mt-4 flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  <Sparkles size={14} className="animate-spin" /> Building your generational blend...
                </p>
              )}
              {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
              <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                <strong>Privacy:</strong>{' '}
                {import.meta.env.VITE_API_URL
                  ? 'Quiz responses are saved to the connected server database for aggregate trends—name is optional.'
                  : 'Answers stay in your browser local storage—no account needed and nothing leaves your device.'}
              </p>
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

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => shiftEra(result.profile.dominantBehavioralSlug)}
                  className="genos-btn-primary rounded-xl px-4 py-2 text-sm font-bold"
                >
                  Color by this era
                </button>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-sm font-bold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                >
                  <RotateCcw size={14} aria-hidden="true" /> Retake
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

      {subTab === 'analytics' && analytics && (
        <section className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'People Assessed', val: analytics.summary?.totalProfiles || 0 },
              { label: 'Average Era Shift', val: `${(analytics.summary?.avgDriftYears || 0) >= 0 ? '+' : ''}${Math.round(analytics.summary?.avgDriftYears || 0)} yrs` },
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
        </section>
      )}
    </div>
  );
}
