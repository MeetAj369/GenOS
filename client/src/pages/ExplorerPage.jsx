import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  Paintbrush,
  ArrowRight,
  Dna,
  MessagesSquare,
  ArrowLeftRight,
  ShieldAlert,
  GitCompare,
  Cpu,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import ChronoCinema from '../components/ChronoCinema.jsx';
import EraAvatar from '../components/EraAvatar.jsx';

const QUICK_YEARS = [1946, 1978, 1996, 2004, 2012, 2026];

export default function ExplorerPage({ onNavigate }) {
  const { generations, activeEraSlug, shiftEra } = useGenOs();
  const [birthYearInput, setBirthYearInput] = useState('1996');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('genz');
  const [inspectorTab, setInspectorTab] = useState('overview'); // 'overview' | 'tech' | 'trust'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const inspectorRef = useRef(null);

  const runLookup = async (yearVal) => {
    const yr = Number(yearVal);
    setLookupError('');
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setLookupError('Enter a year between 1883 and 2069.');
      return;
    }
    try {
      const data = await apiRequest(`/api/generations/lookup?year=${yr}`);
      setLookupResult(data);
      if (data.generation?.slug) setSelectedSlug(data.generation.slug);
    } catch (err) {
      setLookupError(err.message);
    }
  };

  useEffect(() => {
    if (generations.length > 0 && !lookupResult) runLookup(1996);
  }, [generations.length]);

  const handleSearch = async (q) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const res = await apiRequest(`/api/generations/search?q=${encodeURIComponent(q.trim())}`);
      setSearchResults(res.results);
      if (res.results?.[0]?.generation?.slug) {
        setSelectedSlug(res.results[0].generation.slug);
      }
    } catch {
      // ignore transient search error
    }
  };

  const inspectedGen =
    generations.find((g) => g.slug === selectedSlug) || generations[6] || generations[0];

  const displayedList = searchResults
    ? searchResults.map((r) => ({ ...r.generation, _similarity: r.similarity }))
    : generations;

  const focusGeneration = (slug) => {
    setSelectedSlug(slug);
    inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="space-y-8">
      {/* Clean Hero Grid: Left = Simple Actionable Lookup, Right = Live Motion Cinema */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="genos-surface flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles size={12} />
              <span>1883–2069 Generational OS</span>
            </span>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Every Generation, Decoded Live.
            </h1>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Check your birth year, shift the UI across 11 eras, or test your behavioral DNA in 20 seconds.
            </p>

            {/* Instant Birth-Year Pill Bar */}
            <div className="genos-elevated mt-5 p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runLookup(birthYearInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  min={1883}
                  max={2069}
                  value={birthYearInput}
                  onChange={(e) => setBirthYearInput(e.target.value)}
                  placeholder="Birth year (1883–2069)"
                  className="w-full rounded-xl border px-3.5 py-2 font-mono text-sm font-bold outline-none"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="submit"
                  className="genos-btn-primary shrink-0 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  Check Year
                </button>
              </form>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_YEARS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setBirthYearInput(String(yr));
                      runLookup(yr);
                    }}
                    className="rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium hover:opacity-80"
                    style={{
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {yr}
                  </button>
                ))}
              </div>

              {lookupError && <p className="mt-2 text-xs text-red-400">{lookupError}</p>}

              {lookupResult && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <EraAvatar
                      slug={lookupResult.generation.slug}
                      color={lookupResult.generation.badgeColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold">
                          {lookupResult.generation.name}
                        </span>
                        {lookupResult.cuspStatus === 'cusper' && (
                          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                            Cusp
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {lookupResult.ageRelation} · {lookupResult.generation.startYear}–{lookupResult.generation.endYear}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => shiftEra(lookupResult.generation.slug)}
                    className="shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      borderColor: lookupResult.generation.badgeColor,
                      color: lookupResult.generation.badgeColor,
                    }}
                  >
                    Try Theme
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('dna')}
              className="genos-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold sm:text-sm"
            >
              <Dna size={15} />
              <span>20s DNA Quiz</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => onNavigate('council')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold sm:text-sm"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <MessagesSquare size={15} />
              <span>AI Council</span>
            </button>
          </div>
        </div>

        {/* Interactive Motion Cinema Video */}
        <div className="lg:col-span-7">
          <ChronoCinema onSelectGeneration={focusGeneration} />
        </div>
      </section>

      {/* 4 Clean Quick-Launch Studio Cards */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { id: 'dna', icon: Dna, title: '20s DNA Quiz', desc: '5 quick taps reveal your true mindset era & radar.', color: '#6f67c4' },
          { id: 'council', icon: MessagesSquare, title: 'AI Council of 11', desc: 'Watch any era debate modern career & tech topics live.', color: '#2aa298' },
          { id: 'translator', icon: ArrowLeftRight, title: 'Era Translator', desc: 'Rewrite any text from 1918 telegraph to 2062 node.', color: '#3b82c4' },
          { id: 'stress', icon: ShieldAlert, title: 'Copy Audit', desc: 'Spot generational red flags in job ads & copy fast.', color: '#d93870' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => onNavigate(card.id)}
              className="genos-surface group flex items-start gap-3 p-4 text-left hover:-translate-y-0.5"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: card.color }}
              >
                <Icon size={18} />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold group-hover:underline">{card.title}</h3>
                <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {card.desc}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Interactive 11-Era Cards + Clean 3-Tab Micro Inspector */}
      <section ref={inspectorRef} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">Explore All 11 Eras</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Tap any card to explore concise highlights without visual clutter.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Filter (e.g. 'AI', 'cassette', 'WWII')"
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-xs outline-none"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        {/* Horizontal Era Strip */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {displayedList.map((gen) => {
            const active = inspectedGen?.slug === gen.slug;
            return (
              <button
                key={gen.slug}
                onClick={() => setSelectedSlug(gen.slug)}
                className="genos-surface flex w-48 shrink-0 flex-col justify-between p-3.5 text-left transition-all hover:-translate-y-0.5"
                style={{
                  borderColor: active ? gen.badgeColor : 'var(--border-color)',
                  boxShadow: active ? `0 0 0 1.5px ${gen.badgeColor}` : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                    style={{ backgroundColor: gen.badgeColor }}
                  >
                    #{gen.rank}
                  </span>
                  <span className="font-mono text-[11px] font-bold" style={{ color: gen.badgeColor }}>
                    {gen.startYear}–{gen.endYear}
                  </span>
                </div>
                <div className="mt-3">
                  <h3 className="truncate font-display text-sm font-bold">{gen.name}</h3>
                  <p className="mt-0.5 line-clamp-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {gen.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Tabbed Inspector Card */}
        {inspectedGen && (
          <div className="genos-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3">
                <EraAvatar slug={inspectedGen.slug} color={inspectedGen.badgeColor} size="lg" />
                <div>
                  <span className="font-mono text-xs font-bold" style={{ color: inspectedGen.badgeColor }}>
                    {inspectedGen.startYear}–{inspectedGen.endYear}
                  </span>
                  <h3 className="font-display text-2xl font-bold">{inspectedGen.name}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.tagline}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'tech', label: 'Tech & Slang' },
                    { id: 'trust', label: 'Cusp & Trust' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setInspectorTab(t.id)}
                      className="rounded-lg px-3 py-1 text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: inspectorTab === t.id ? inspectedGen.badgeColor : 'transparent',
                        color: inspectorTab === t.id ? '#fff' : 'var(--text-muted)',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => shiftEra(activeEraSlug === inspectedGen.slug ? 'default' : inspectedGen.slug)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: inspectedGen.badgeColor }}
                >
                  <Paintbrush size={13} />
                  <span>{activeEraSlug === inspectedGen.slug ? 'Reset UI' : 'Shift UI'}</span>
                </button>
              </div>
            </div>

            {/* Only ONE clean tab visible at a time */}
            {inspectorTab === 'overview' && (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed">{inspectedGen.eraDescriptor}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedGen.coreValues?.map((v) => (
                      <span
                        key={v}
                        className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="genos-elevated p-4">
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Key Milestones
                  </h4>
                  <ul className="space-y-1.5 text-xs">
                    {inspectedGen.historicalMilestones?.slice(0, 3).map((m) => (
                      <li key={m.year} className="flex gap-2">
                        <span className="font-mono font-bold" style={{ color: inspectedGen.badgeColor }}>
                          {m.year}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>{m.event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {inspectorTab === 'tech' && (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="genos-elevated p-4">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    <Cpu size={13} /> Signature Tech
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedGen.techArtifacts?.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="genos-elevated p-4">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    <MessageCircle size={13} /> Popular Slang
                  </h4>
                  <div className="space-y-2 text-xs">
                    {inspectedGen.slangLexicon?.slice(0, 2).map((s) => (
                      <div key={s.term}>
                        <span className="font-bold" style={{ color: inspectedGen.badgeColor }}>
                          “{s.term}”
                        </span>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>— {s.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'trust' && (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="genos-elevated p-4 text-xs space-y-1.5">
                  <h4 className="flex items-center gap-1.5 font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    <GitCompare size={13} /> Pew vs. McCrindle
                  </h4>
                  <p><strong>Pew:</strong> {inspectedGen.pewRange}</p>
                  <p><strong>McCrindle:</strong> {inspectedGen.mccrindleRange}</p>
                  <p style={{ color: 'var(--text-muted)' }}>{inspectedGen.boundaryNote}</p>
                </div>
                <div className="genos-elevated p-4 text-xs space-y-1.5">
                  <h4 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-emerald-400">
                    <ShieldCheck size={13} /> What Earns Trust
                  </h4>
                  <ul className="list-disc space-y-1 pl-4" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.trustTriggers?.slice(0, 3).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
