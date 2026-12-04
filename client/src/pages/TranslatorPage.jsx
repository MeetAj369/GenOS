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
  const { generations } = useGenOs();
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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SpotlightCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <ArrowLeftRight size={12} /> Cross-Era Tone Shift
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Say It So Any Generation Gets You</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Turn the same message into a classic 1940s letter, a friendly 80s note, or a crisp modern text.
            </p>
          </div>

          <div className="flex gap-1.5">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setMessage(s.text)}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleTranslate} className="mt-4 space-y-3">
          <label htmlFor="translator-message" className="sr-only">
            Message to adapt across generations
          </label>
          <textarea
            id="translator-message"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write any invitation, thank-you note, or message..."
            className="w-full rounded-xl border p-3.5 text-base"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {generations.map((gen) => {
                const active = targetSlugs.includes(gen.slug);
                return (
                  <button
                    key={gen.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTarget(gen.slug)}
                    className="min-h-[38px] rounded-full border px-3 py-1 text-xs font-bold"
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
              className="genos-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
              <span>{loading ? 'Adapting...' : 'Shift Tone'}</span>
            </button>
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            <strong>Privacy:</strong>{' '}
            {import.meta.env.VITE_API_URL
              ? 'Messages are processed by the connected backend server to rewrite tone—avoid entering private secrets.'
              : 'Runs locally in your browser—your messages stay on your device and are never uploaded.'}
          </p>
        </form>
      </SpotlightCard>

      {result && (
        <section className="grid gap-4 md:grid-cols-2">
          {result.translations?.map((t) => (
            <SpotlightCard key={t.generationSlug} className="p-5" accent={t.badgeColor}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <EraAvatar slug={t.generationSlug} color={t.badgeColor} size="sm" />
                  <div>
                    <h3 className="font-display text-sm font-bold">{t.name}</h3>
                    <p className="font-mono text-[10px]" style={{ color: t.badgeColor }}>
                      {t.mediumLabel}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(t.generationSlug, t.translatedText)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  {copiedSlug === t.generationSlug ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedSlug === t.generationSlug ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p
                className="genos-elevated mt-3 whitespace-pre-line p-3 text-sm leading-relaxed"
                style={{ borderLeft: `3px solid ${t.badgeColor}` }}
              >
                {t.translatedText}
              </p>
              <p className="mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {t.adaptationNotes}
              </p>
            </SpotlightCard>
          ))}
        </section>
      )}
    </div>
  );
}
