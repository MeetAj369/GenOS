import React, { useEffect, useState } from 'react';
import { MessagesSquare, Play, ThumbsUp, Sparkles, Scale, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest, streamDebate } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const STARTER_TOPICS = [
  'Is it better to take a steady safe path or a bold leap early in life?',
  'Does modern technology bring families closer or pull us apart?',
  'What matters most at work: stability, freedom, or purpose?',
];

export default function CouncilPage() {
  const { generations, refreshSystemStatus } = useGenOs();
  const [topic, setTopic] = useState(STARTER_TOPICS[0]);
  const [selectedSlugs, setSelectedSlugs] = useState(['boomers', 'genx', 'millennials', 'genz']);
  const [streaming, setStreaming] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [liveResponses, setLiveResponses] = useState([]);
  const [liveSynthesis, setLiveSynthesis] = useState(null);
  const [error, setError] = useState('');
  const [savedDebates, setSavedDebates] = useState([]);

  const loadSavedDebates = async () => {
    try {
      const res = await apiRequest('/api/debates');
      setSavedDebates(res.debates || []);
      if (liveResponses.length === 0 && res.debates?.[0]) {
        setLiveResponses(res.debates[0].responses || []);
        setLiveSynthesis(res.debates[0].synthesis || null);
      }
    } catch {
      // Offline/static mode uses local state seamlessly
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    loadSavedDebates();
  }, []);

  const toggleSlug = (slug) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) return prev.length > 2 ? prev.filter((s) => s !== slug) : prev;
      if (prev.length >= 6) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const handleRunDebate = async (e) => {
    e?.preventDefault();
    if (topic.trim().length < 5) {
      setError('Enter a question of at least 5 characters.');
      return;
    }
    setError('');
    setStreaming(true);
    setLiveResponses([]);
    setLiveSynthesis(null);

    try {
      await streamDebate({
        topic: topic.trim(),
        category: 'Generational Roundtable',
        participants: selectedSlugs,
        onEvent: (event, data) => {
          if (event === 'persona') setLiveResponses((prev) => [...prev, data]);
          else if (event === 'synthesis') setLiveSynthesis(data.synthesis);
          else if (event === 'done') {
            loadSavedDebates();
            refreshSystemStatus();
          } else if (event === 'error') setError(data.error);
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
      // ignore upvote transient error
    }
  };

  return (
    <div className="mx-auto max-w-6xl min-w-0 space-y-6">
      <SpotlightCard accentColor="#136f67" className="p-5 sm:p-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: '#136f67' }}
            >
              <MessagesSquare size={13} aria-hidden="true" /> Multi-Era Perspectives
            </span>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Roundtable</h1>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Ask a question and pick 2 to 6 generations to compare how different age groups view the issue.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
              Starter questions:
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_TOPICS.map((t) => {
                const chosen = topic.trim() === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className="min-h-[38px] max-w-full rounded-xl border px-3 py-1.5 text-left text-sm font-medium break-words whitespace-normal transition-colors"
                    style={{
                      borderColor: chosen ? 'var(--accent)' : 'var(--border-color)',
                      backgroundColor: chosen ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleRunDebate} className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="roundtable-topic" className="sr-only">
                Ask a question for generations to compare
              </label>
              <input
                id="roundtable-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ask any question..."
                className="min-h-[46px] min-w-0 flex-1 rounded-xl border px-4 py-2.5 text-base"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                disabled={streaming}
                className="genos-btn-primary inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60"
              >
                {streaming ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Play size={16} aria-hidden="true" />
                )}
                <span>{streaming ? 'Comparing...' : `Compare Perspectives (${selectedSlugs.length})`}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Select 2 to 6 participating generations (Selected: {selectedSlugs.length}/6)
              </p>
              <div className="flex flex-wrap gap-2">
                {generations.map((gen) => {
                  const active = selectedSlugs.includes(gen.slug);
                  return (
                    <button
                      key={gen.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSlug(gen.slug)}
                      className="min-h-[38px] rounded-full border px-3 py-1 text-sm font-bold transition-colors"
                      style={{
                        borderColor: active ? gen.badgeColor : 'var(--border-color)',
                        backgroundColor: active ? gen.badgeColor : 'var(--bg-elevated)',
                        color: active ? '#fff' : 'var(--text-primary)',
                      }}
                    >
                      {gen.shortName}
                    </button>
                  );
                })}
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
                ? 'Questions typed here are processed by the connected AI server to generate era responses—avoid entering sensitive personal details.'
                : 'Questions run locally in your browser and save only to this device—nothing is sent to external servers.'}
            </p>
          </form>
        </div>
      </SpotlightCard>

      {(initialLoading || streaming) && liveResponses.length === 0 && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Gathering perspectives across selected generations...
          </p>
        </SpotlightCard>
      )}

      {liveResponses.length > 0 && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {liveResponses.map((r) => (
              <SpotlightCard key={r.generationSlug} accentColor={r.badgeColor} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <EraAvatar slug={r.generationSlug} color={r.badgeColor} size="sm" />
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold break-words">{r.generationName}</h2>
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                        {r.years}
                      </span>
                    </div>
                  </div>
                  <span
                    className="max-w-full rounded-lg px-2.5 py-0.5 text-xs font-bold text-white break-words"
                    style={{ backgroundColor: r.badgeColor }}
                  >
                    {r.stance}
                  </span>
                </div>
                <p className="mt-3 text-base leading-relaxed break-words">{r.argument}</p>
                {r.eraQuote && (
                  <blockquote
                    className="genos-elevated mt-3 border-l-4 p-3 text-sm italic break-words"
                    style={{ borderLeftColor: r.badgeColor, color: 'var(--text-muted)' }}
                  >
                    “{r.eraQuote}”
                  </blockquote>
                )}
                {r.keyPriority && (
                  <p className="mt-2.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Priority: {r.keyPriority}
                  </p>
                )}
              </SpotlightCard>
            ))}
          </div>

          {liveSynthesis && (
            <SpotlightCard className="border-2 p-5" style={{ borderColor: 'var(--accent)' }}>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
                <Scale size={18} style={{ color: 'var(--accent)' }} aria-hidden="true" /> Finding Common Ground
              </h2>
              <div className="grid grid-cols-1 gap-3 text-base sm:grid-cols-3">
                <div className="genos-elevated p-4">
                  <p className="mb-1 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Where All Agree</p>
                  <p style={{ color: 'var(--text-muted)' }}>{liveSynthesis.consensus}</p>
                </div>
                <div className="genos-elevated p-4">
                  <p className="mb-1 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Where They Differ</p>
                  <p style={{ color: 'var(--text-muted)' }}>{liveSynthesis.clashPoints}</p>
                </div>
                <div className="genos-elevated p-4">
                  <p className="mb-1 text-sm font-bold" style={{ color: 'var(--accent)' }}>Best Bridge</p>
                  <p>{liveSynthesis.bridgeRecommendation}</p>
                </div>
              </div>
            </SpotlightCard>
          )}
        </section>
      )}

      {savedDebates.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-1.5 font-display text-lg font-bold">
            <Sparkles size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" /> Recent Discussions
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {savedDebates.slice(0, 4).map((d) => (
              <div
                key={d._id}
                className="genos-surface flex min-w-0 w-full items-start justify-between gap-3 p-4 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTopic(d.topic);
                    setLiveResponses(d.responses || []);
                    setLiveSynthesis(d.synthesis || null);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="font-display text-base font-bold leading-snug break-words hover:underline">
                    {d.topic}
                  </p>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    {d.participants?.length} generations
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleUpvote(d._id)}
                  aria-label={`Upvote discussion: ${d.topic}`}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ThumbsUp size={14} aria-hidden="true" />
                  <span>{d.upvotes || 0}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
