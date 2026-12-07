import React, { useState } from 'react';
import { ArrowLeftRight, Copy, Check, Sparkles, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const SAMPLES = [
  { label: 'Family Dinner Plan', text: 'Hey everyone, let us meet this Friday evening to catch up properly and plan our next family trip!' },
  { label: 'Fresh Idea Note', text: 'I have a new idea that could save us hours every week—can we sit down and try it out together?' },
];

export default function TranslatorPage() {
  const { generations, colorMode } = useGenOs();
  const [message, setMessage] = useState(SAMPLES[0].text);
  const [targetSlugs, setTargetSlugs] = useState(['greatest', 'boomers', 'genz', 'beta']);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState('');
  const [error, setError] = useState('');

  const toggleTarget = (slug) => {
    setTargetSlugs((prev) => {
      if (prev.includes(slug)) return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      if (prev.length >= 6) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const handleTranslate = async (e) => {
    e?.preventDefault();
    if (message.trim().length < 4) {
      setError('Enter at least 4 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/translate', {
        method: 'POST',
        body: { message: message.trim(), sourceSlug: 'auto', targetSlugs },
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (slug, text) => {
    navigator.clipboard.writeText(text);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 1500);
  };

  const getMediumAccent = (slug, fallback) => {
    const g = generations.find((item) => item.slug === slug);
    if (!g) return fallback || 'var(--accent)';
    return colorMode === 'dark' ? g.darkAccent || fallback : g.accentColor || fallback;
  };

  return (
    <div className="mx-auto max-w-5xl min-w-0 space-y-6">
      <SpotlightCard accentColor="#b84a00" className="p-5 sm:p-6">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: '#b84a00' }}
              >
                <ArrowLeftRight size={13} aria-hidden="true" /> Cross-Era Tone Shift
              </span>
              <h1 className="font-display text-2xl font-bold sm:text-3xl">Tone Shift</h1>
              <p className="text-base" style={{ color: 'var(--text-muted)' }}>
                Adapt any invitation, message, or note across 1 to 6 selected generations—from formal 1940s prose to concise Gen Z messaging.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setMessage(s.text)}
                  className="min-h-[38px] rounded-lg border px-3 py-1.5 text-sm font-semibold"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleTranslate} className="space-y-3">
            <label htmlFor="translator-message" className="sr-only">
              Message to adapt across generations
            </label>
            <textarea
              id="translator-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write any invitation, thank-you note, or message..."
              className="w-full min-w-0 rounded-xl border p-3.5 text-base"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Target generations (multi-select · Selected: {targetSlugs.length}/6)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTargetSlugs(['greatest', 'boomers', 'genz', 'beta'])}
                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    Historic + Future Mix
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetSlugs(['boomers', 'genx', 'millennials', 'genz'])}
                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    Living Adults
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {generations.map((gen) => {
                    const active = targetSlugs.includes(gen.slug);
                    return (
                      <button
                        key={gen.slug}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTarget(gen.slug)}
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
                  <span>{loading ? 'Adapting...' : `Shift Tone (${targetSlugs.length})`}</span>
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
                ? 'Messages are processed by the connected backend server to rewrite tone—avoid entering private secrets.'
                : 'Runs locally in your browser—your messages stay on this device and are never uploaded.'}
            </p>
          </form>
        </div>
      </SpotlightCard>

      {loading && (
        <SpotlightCard className="p-6">
          <p className="flex items-center gap-2 text-base font-semibold" style={{ color: 'var(--accent)' }}>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Adapting your message for {targetSlugs.length} eras...
          </p>
        </SpotlightCard>
      )}

      {!loading && !result && (
        <SpotlightCard className="p-6">
          <h2 className="font-display text-lg font-bold">Ready to Preview</h2>
          <p className="mt-1 text-base" style={{ color: 'var(--text-muted)' }}>
            Click <strong>Shift Tone ({targetSlugs.length})</strong> above to compare how your message reads across your selected generations.
          </p>
        </SpotlightCard>
      )}

      {!loading && result && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {result.translations?.map((t) => (
            <SpotlightCard key={t.generationSlug} accentColor={t.badgeColor} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <EraAvatar slug={t.generationSlug} color={t.badgeColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-bold break-words">{t.name}</h2>
                    <p
                      className="text-sm font-semibold break-words"
                      style={{ color: getMediumAccent(t.generationSlug, t.badgeColor) }}
                    >
                      {t.mediumLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(t.generationSlug, t.translatedText)}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1 text-sm font-semibold"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {copiedSlug === t.generationSlug ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  <span>{copiedSlug === t.generationSlug ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p
                className="genos-elevated mt-3 whitespace-pre-line break-words p-3.5 text-base leading-relaxed"
                style={{ borderLeft: `4px solid ${t.badgeColor}` }}
              >
                {t.translatedText}
              </p>
              <p className="mt-2.5 text-sm break-words" style={{ color: 'var(--text-muted)' }}>
                {t.adaptationNotes}
              </p>
            </SpotlightCard>
          ))}
        </section>
      )}
    </div>
  );
}
