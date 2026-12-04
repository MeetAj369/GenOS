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
      // ignore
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
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SpotlightCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <MessagesSquare size={12} /> Multi-Era Perspectives
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Generational Roundtable</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Ask any question and select 2 to 6 generations below to hear each era’s honest viewpoint.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STARTER_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className="min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-medium hover:opacity-80"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleRunDebate} className="mt-4 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ask any question..."
              className="min-h-[42px] flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              disabled={streaming}
              className="genos-btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {streaming ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
              <span>{streaming ? 'Listening...' : `Hear Voices (${selectedSlugs.length})`}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {generations.map((gen) => {
              const active = selectedSlugs.includes(gen.slug);
              return (
                <button
                  key={gen.slug}
                  type="button"
                  onClick={() => toggleSlug(gen.slug)}
                  aria-pressed={active}
                  className="min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: active ? gen.badgeColor : 'var(--border-color)',
                    backgroundColor: active ? gen.badgeColor : 'var(--bg-elevated)',
                    color: active ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  {gen.shortName}
                </button>
              );
            })}
          </div>
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-400">
              {error}
            </div>
          )}
        </form>
      </SpotlightCard>

      {(initialLoading || streaming) && liveResponses.length === 0 && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={16} className="animate-spin" /> Gathering perspectives across eras...
          </p>
        </SpotlightCard>
      )}

      {!initialLoading && !streaming && liveResponses.length === 0 && (
        <SpotlightCard className="p-6">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Select 2 to 6 generations above and click <strong>Hear Voices</strong> to compare perspectives side by side.
          </p>
        </SpotlightCard>
      )}

      {liveResponses.length > 0 && (
        <section className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {liveResponses.map((r) => (
              <SpotlightCard key={r.generationSlug} className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <EraAvatar slug={r.generationSlug} color={r.badgeColor} size="sm" />
                    <div>
                      <h3 className="font-display text-sm font-bold">{r.generationName}</h3>
                      <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                        {r.years}
                      </span>
                    </div>
                  </div>
                  <span
                    className="rounded-lg px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: r.badgeColor }}
                  >
                    {r.stance}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed">{r.argument}</p>
              </SpotlightCard>
            ))}
          </div>

          {liveSynthesis && (
            <SpotlightCard className="border-2 p-5" style={{ borderColor: 'var(--accent)' }}>
              <h3 className="mb-3 flex items-center gap-2 font-display text-base font-bold">
                <Scale size={16} style={{ color: 'var(--accent)' }} /> Finding Common Ground
              </h3>
              <div className="grid gap-3 sm:grid-cols-3 text-xs leading-relaxed">
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 font-bold text-emerald-400">Where All Agree</p>
                  <p style={{ color: 'var(--text-muted)' }}>{liveSynthesis.consensus}</p>
                </div>
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 font-bold text-amber-400">Where They Differ</p>
                  <p style={{ color: 'var(--text-muted)' }}>{liveSynthesis.clashPoints}</p>
                </div>
                <div className="genos-elevated p-3.5">
                  <p className="mb-1 font-bold" style={{ color: 'var(--accent)' }}>Best Bridge</p>
                  <p>{liveSynthesis.bridgeRecommendation}</p>
                </div>
              </div>
            </SpotlightCard>
          )}
        </section>
      )}

      {savedDebates.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold flex items-center gap-1.5">
            <Sparkles size={15} style={{ color: 'var(--accent)' }} /> Recent Discussions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {savedDebates.slice(0, 4).map((d) => (
              <div key={d._id} className="genos-surface flex items-center justify-between gap-3 p-4">
                <button
                  onClick={() => {
                    setTopic(d.topic);
                    setLiveResponses(d.responses || []);
                    setLiveSynthesis(d.synthesis || null);
                  }}
                  className="text-left min-w-0"
                >
                  <p className="truncate font-display text-sm font-bold hover:underline">{d.topic}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {d.participants?.length} generations
                  </p>
                </button>
                <button
                  onClick={() => handleUpvote(d._id)}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <ThumbsUp size={12} /> {d.upvotes || 0}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
