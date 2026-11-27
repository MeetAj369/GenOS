import React, { useState } from 'react';
import { ArrowLeftRight, Copy, Check, Sparkles, Loader2 } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const SAMPLES = [
  { label: 'Launch Update', text: 'Hey team, let us ship the AI release Friday and keep users updated transparently!' },
  { label: 'Move Meeting', text: 'Can we switch our 3pm meeting to quick async bullet notes so everyone saves time?' },
];

export default function TranslatorPage() {
  const { generations } = useGenOs();
  const [message, setMessage] = useState(SAMPLES[0].text);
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
      <section className="genos-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <ArrowLeftRight size={12} /> Cross-Era Translator
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold">Translate Any Message Across Time</h1>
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
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type any message..."
            className="w-full rounded-xl border p-3.5 text-sm outline-none"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {generations.map((gen) => {
                const active = targetSlugs.includes(gen.slug);
                return (
                  <button
                    key={gen.slug}
                    type="button"
                    onClick={() => toggleTarget(gen.slug)}
                    className="rounded-full border px-2.5 py-1 text-[11px] font-semibold"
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

            <button
              type="submit"
              disabled={loading}
              className="genos-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              <span>{loading ? 'Translating...' : 'Translate'}</span>
            </button>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </form>
      </section>

      {result && (
        <section className="grid gap-4 md:grid-cols-2">
          {result.translations?.map((t) => (
            <div key={t.generationSlug} className="genos-surface p-5">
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
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
