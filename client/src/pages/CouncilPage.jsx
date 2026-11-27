import React, { useEffect, useState } from 'react';
import { MessagesSquare, Play, ThumbsUp, Sparkles, Scale, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest, streamDebate } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const STARTER_TOPICS = [
  'Should an early-career builder choose a stable institution or join a small AI startup?',
  'Is remote and async work helping creativity or hurting mentorship?',
  'Will AI companions strengthen human well-being or deepen loneliness?',
  'How should society balance rapid innovation with long-term climate stability?',
];

const CAST_PRESETS = [
  { label: 'Workforce Clash', slugs: ['boomers', 'genx', 'millennials', 'genz'] },
  { label: '186-Year Span', slugs: ['greatest', 'genx', 'genz', 'delta'] },
  { label: 'AI Inflection', slugs: ['millennials', 'genz', 'alpha', 'beta'] },
];

export default function CouncilPage() {
  const { generations, refreshSystemStatus } = useGenOs();
  const [topic, setTopic] = useState(STARTER_TOPICS[0]);
  const [selectedSlugs, setSelectedSlugs] = useState(['boomers', 'genx', 'millennials', 'genz']);
  const [streaming, setStreaming] = useState(false);
  const [liveResponses, setLiveResponses] = useState([]);
  const [liveSynthesis, setLiveSynthesis] = useState(null);
  const [activeAiMode, setActiveAiMode] = useState('');
  const [error, setError] = useState('');
  const [savedDebates, setSavedDebates] = useState([]);

  const loadSavedDebates = async () => {
    try {
      const res = await apiRequest('/api/debates');
      setSavedDebates(res.debates || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSavedDebates();
  }, []);

  const toggleSlug = (slug) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 2 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 6) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const handleRunDebate = async (e) => {
    e?.preventDefault();
    if (!topic.trim() || topic.trim().length < 5) {
      setError('Enter a debate question of at least 5 characters.');
      return;
    }
    setError('');
    setStreaming(true);
    setLiveResponses([]);
    setLiveSynthesis(null);

    try {
      await streamDebate({
        topic: topic.trim(),
        category: 'Cross-Era Council',
        participants: selectedSlugs,
        onEvent: (event, data) => {
          if (event === 'persona') {
            setLiveResponses((prev) => [...prev, data]);
          } else if (event === 'synthesis') {
            setLiveSynthesis(data.synthesis);
            setActiveAiMode(data.aiMode);
          } else if (event === 'done') {
            loadSavedDebates();
            refreshSystemStatus();
          } else if (event === 'error') {
            setError(data.error);
          }
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setStreaming(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const res = await apiRequest(`/api/debates/${id}/upvote`, { method: 'POST' });
      setSavedDebates((prev) => prev.map((d) => (d._id === id ? res.debate : d)));
    } catch {
      // ignore
    }
  };

  const loadIntoArena = (debate) => {
    setTopic(debate.topic);
    setSelectedSlugs(debate.participants);
    setLiveResponses(debate.responses || []);
    setLiveSynthesis(debate.synthesis || null);
    setActiveAiMode(debate.aiMode || 'era-engine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <section className="genos-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div
              className="mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <MessagesSquare size={13} />
              <span>Real-Time SSE Streaming · RAG-Grounded Personas</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Council of 11 Debate Arena
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Convene 2–6 generations in a live streamed roundtable and receive an AI Bridge Synthesis.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CAST_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSelectedSlugs(preset.slugs)}
                className="rounded-xl border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                Cast: {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Form */}
        <form onSubmit={handleRunDebate} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Debate Prompt / Dilemma
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ask any career, tech, money, or society question..."
                className="flex-1 rounded-xl border px-4 py-3 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                disabled={streaming}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {streaming ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                <span>{streaming ? 'Convening...' : 'Convene Council'}</span>
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {STARTER_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className="rounded-lg border px-2.5 py-1 text-left text-[11px] transition-opacity hover:opacity-80"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Participant Picker */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Select 2–6 Generations ({selectedSlugs.length} active)
            </label>
            <div className="flex flex-wrap gap-2">
              {generations.map((gen) => {
                const active = selectedSlugs.includes(gen.slug);
                return (
                  <button
                    key={gen.slug}
                    type="button"
                    onClick={() => toggleSlug(gen.slug)}
                    className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all"
                    style={{
                      borderColor: active ? gen.badgeColor : 'var(--border-color)',
                      backgroundColor: active ? gen.badgeColor : 'var(--bg-elevated)',
                      color: active ? '#ffffff' : 'var(--text-muted)',
                    }}
                  >
                    <span>#{gen.rank} {gen.shortName}</span>
                    <span className="opacity-75 text-[10px]">{gen.startYear}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
        </form>
      </section>

      {/* Live Streamed Output */}
      {(liveResponses.length > 0 || streaming) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              Roundtable Deliberation
            </h2>
            {activeAiMode && (
              <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                Engine: {activeAiMode}
              </span>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {liveResponses.map((r) => (
              <article key={r.generationSlug} className="genos-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <EraAvatar slug={r.generationSlug} color={r.badgeColor} size="md" />
                    <div>
                      <h3 className="font-display text-base font-bold">{r.generationName}</h3>
                      <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {r.years} · Priority: {r.keyPriority}
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: r.badgeColor }}
                  >
                    {r.stance}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed">{r.argument}</p>

                {r.eraQuote && (
                  <blockquote
                    className="mt-3 border-l-2 pl-3 text-xs italic"
                    style={{ borderColor: r.badgeColor, color: 'var(--text-muted)' }}
                  >
                    {r.eraQuote}
                  </blockquote>
                )}
              </article>
            ))}
          </div>

          {liveSynthesis && (
            <div className="genos-surface border-2 p-6" style={{ borderColor: 'var(--accent)' }}>
              <div className="mb-3 flex items-center gap-2">
                <Scale size={18} style={{ color: 'var(--accent)' }} />
                <h3 className="font-display text-lg font-bold">GenOS Moderator Synthesis</h3>
              </div>
              <div className="grid gap-4 md:grid-cols-3 text-sm">
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 text-xs font-bold uppercase text-emerald-400">Shared Consensus</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {liveSynthesis.consensus}
                  </p>
                </div>
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 text-xs font-bold uppercase text-amber-400">Core Clash Point</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {liveSynthesis.clashPoints}
                  </p>
                </div>
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 text-xs font-bold uppercase" style={{ color: 'var(--accent)' }}>
                    Bridge Strategy
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {liveSynthesis.bridgeRecommendation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Community Archive */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Saved Community Debates (MongoDB)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {savedDebates.map((d) => (
            <div key={d._id} className="genos-surface flex flex-col justify-between p-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <span>{d.category} · by {d.authorName || 'Explorer'}</span>
                  <span>{d.participants?.length || 0} generations</span>
                </div>
                <h3 className="font-display text-base font-bold leading-snug">{d.topic}</h3>
                <p className="mt-2 line-clamp-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {d.synthesis?.bridgeRecommendation}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => loadIntoArena(d)}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Open Full Roundtable →
                </button>
                <button
                  onClick={() => handleUpvote(d._id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium hover:opacity-80"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <ThumbsUp size={12} />
                  <span>{d.upvotes || 0}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
