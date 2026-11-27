import React, { useState } from 'react';
import { ArrowLeftRight, Copy, Check, Sparkles, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const SAMPLE_MESSAGES = [
  {
    label: 'Startup Launch Ping',
    text: 'Hey team, we need to push the new AI analytics release by Friday! Let us align quickly and keep things super transparent with users.',
  },
  {
    label: 'Meeting Reschedule',
    text: 'Lowkey swamped today—can we move our 3pm sync to async bullet points so everyone saves an hour?',
  },
  {
    label: 'Career Mentorship Note',
    text: 'Thank you for reviewing my architecture doc. I appreciate the honest feedback and want to build something durable over the next few years.',
  },
];

export default function TranslatorPage() {
  const { generations } = useGenOs();
  const [message, setMessage] = useState(SAMPLE_MESSAGES[0].text);
  const [sourceSlug, setSourceSlug] = useState('millennials');
  const [targetSlugs, setTargetSlugs] = useState(['lost', 'boomers', 'genz', 'delta']);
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
      setError('Enter at least 4 characters to translate.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/translate', {
        method: 'POST',
        body: { message: message.trim(), sourceSlug, targetSlugs },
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
    setTimeout(() => setCopiedSlug(''), 1600);
  };

  return (
    <div className="space-y-6">
      <section className="genos-surface p-6">
        <div
          className="mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <ArrowLeftRight size={13} />
          <span>1883–2069 Tone, Medium & Idiom Adaptation</span>
        </div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Cross-Era Message Translator</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Keep your core intent intact while transforming vocabulary, cadence, and format from 1918 telegraphs to 2060s holographic briefs.
        </p>

        <form onSubmit={handleTranslate} className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_MESSAGES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setMessage(s.text)}
                  className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  Load: {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: 'var(--text-muted)' }}>Source Era:</span>
              <select
                value={sourceSlug}
                onChange={(e) => setSourceSlug(e.target.value)}
                className="rounded-lg border px-2.5 py-1.5 font-medium outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="auto">Auto-Detect</option>
                {generations.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste an email, Slack update, pitch, or casual DM..."
            className="w-full rounded-xl border p-3.5 text-sm outline-none"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          />

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Target Eras ({targetSlugs.length} selected · up to 6)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {generations.map((gen) => {
                const active = targetSlugs.includes(gen.slug);
                return (
                  <button
                    key={gen.slug}
                    type="button"
                    onClick={() => toggleTarget(gen.slug)}
                    className="rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all"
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
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{loading ? 'Translating...' : 'Translate Across Eras'}</span>
          </button>
        </form>
      </section>

      {result && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              Era Translations · Detected Tone: <span style={{ color: 'var(--accent)' }}>{result.detectedTone}</span>
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {result.translations?.map((t) => (
              <div key={t.generationSlug} className="genos-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <EraAvatar slug={t.generationSlug} color={t.badgeColor} size="sm" />
                      <div>
                        <h3 className="font-display text-base font-bold">{t.name}</h3>
                        <p className="font-mono text-[11px]" style={{ color: t.badgeColor }}>
                          {t.mediumLabel} ({t.years})
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopy(t.generationSlug, t.translatedText)}
                      className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                    >
                      {copiedSlug === t.generationSlug ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedSlug === t.generationSlug ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div
                    className="genos-elevated mt-3 whitespace-pre-line p-3.5 text-sm leading-relaxed"
                    style={{ borderLeft: `3px solid ${t.badgeColor}` }}
                  >
                    {t.translatedText}
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <p>
                    <strong style={{ color: 'var(--text-primary)' }}>Adaptation:</strong> {t.adaptationNotes}
                  </p>
                  <p>
                    <strong style={{ color: 'var(--text-primary)' }}>Cultural Swap:</strong> {t.culturalSwap}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
