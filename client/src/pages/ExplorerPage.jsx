import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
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
  CheckCircle2,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import ChronoCinema from '../components/ChronoCinema.jsx';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const QUICK_YEARS = [1946, 1978, 1996, 2004, 2012, 2026];

export default function ExplorerPage({ onNavigate }) {
  const { generations, activeEraSlug, shiftEra } = useGenOs();
  const [birthYearInput, setBirthYearInput] = useState('1996');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('genz');
  const [inspectorTab, setInspectorTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showRewrite, setShowRewrite] = useState(false);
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
      {/* 1. HERO: Universal Human Story + Birth-Year Finder + Live Chrono-Reel */}
      <section className="grid min-w-0 gap-6 lg:grid-cols-12 lg:items-stretch">
        <SpotlightCard className="p-5 sm:p-7 lg:col-span-5">
          <div className="flex h-full flex-col justify-between">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Layers size={12} />
                <span>1883–2069 · Generations & Culture</span>
              </span>

              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[34px] leading-[1.14]">
                Every Generation Sees the World Differently. Explore Why.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                From your grandparents’ stories to children growing up today—discover what shaped each generation, compare mindsets, and learn how to communicate across ages.
              </p>

              {/* Interactive Birth-Year Decoder */}
              <div className="genos-elevated mt-5 p-4">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Find Any Birth Year (1883–2069)
                </p>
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
                    placeholder="Enter year (e.g. 1996)"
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
                    Explore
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
                              Boundary Year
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
                      Era Theme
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
                <span>Take 20s Mindset Quiz</span>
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
                <span>Hear Era Voices</span>
              </button>
            </div>
          </div>
        </SpotlightCard>

        {/* Live 60fps Chrono-Reel Cinema */}
        <div className="min-w-0 w-full lg:col-span-7">
          <ChronoCinema onSelectGeneration={focusGeneration} />
        </div>
      </section>

      {/* 2. KINETIC ERA TICKER MARQUEE */}
      <div
        className="w-full max-w-full overflow-hidden rounded-2xl border py-2.5 backdrop-blur-md"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'color-mix(in srgb, var(--bg-surface) 76%, transparent)' }}
      >
        <div className="animate-marquee items-center gap-6 px-4 text-xs font-medium">
          {[...generations, ...generations].map((g, i) => (
            <button
              key={`${g.slug}-${i}`}
              onClick={() => focusGeneration(g.slug)}
              className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.badgeColor }} />
              <span className="font-mono font-bold" style={{ color: g.badgeColor }}>
                {g.startYear}
              </span>
              <span className="font-display font-semibold">{g.shortName}</span>
              <span style={{ color: 'var(--text-muted)' }}>· {g.techArtifacts?.[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. PRACTICAL VALUE FOR EVERYONE: Live Message Improvement Example + 3 Activities */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">Explore, Connect & Understand</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Whether you are curious about family history, navigating work across ages, or crafting a message that lands well.
          </p>
        </div>

        <div className="grid min-w-0 gap-4 lg:grid-cols-12">
          {/* Interactive Everyday Message Before/After Card */}
          <SpotlightCard className="p-5 lg:col-span-6" accent="#d93870">
            <div className="flex h-full flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: '#d93870' }}>
                    <ShieldAlert size={14} /> Why Words Land Differently by Age
                  </span>
                  <button
                    onClick={() => setShowRewrite((s) => !s)}
                    className="rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors"
                    style={{
                      borderColor: showRewrite ? '#22c55e' : 'var(--border-color)',
                      backgroundColor: showRewrite ? 'rgba(34,197,94,0.14)' : 'var(--bg-elevated)',
                      color: showRewrite ? '#22c55e' : 'var(--text-primary)',
                    }}
                  >
                    {showRewrite ? 'After Polish (94% Fit)' : 'Try Better Version'}
                  </button>
                </div>

                <div className="genos-elevated mt-3 p-3.5 text-xs leading-relaxed">
                  {!showRewrite ? (
                    <>
                      <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-400">
                        <AlertTriangle size={13} /> Original Message · 34% Younger Gen Trust
                      </div>
                      <p style={{ color: 'var(--text-muted)' }}>
                        “Mandatory attendance! We expect everyone to hustle nonstop like a family and put in extra hours with zero excuses. Pay depends on experience.”
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-400">
                        <CheckCircle2 size={13} /> Polished Version · 94% All-Ages Resonance
                      </div>
                      <p>
                        “Join a supportive, high-trust team with clear goals, fair transparent pay, healthy work-life balance, and genuine respect for your time.”
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'var(--text-muted)' }}>
                  Test your own announcements, invitations, or job posts.
                </span>
                <button
                  onClick={() => onNavigate('stress')}
                  className="inline-flex items-center gap-1 font-bold hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Open Message Check <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </SpotlightCard>

          {/* 3 Bento Discovery Cards */}
          <div className="grid min-w-0 gap-4 sm:grid-cols-3 lg:col-span-6">
            {[
              {
                id: 'dna',
                icon: Dna,
                title: 'Age vs. Mindset',
                desc: 'Born in 1996, yet have habits from the 1980s or 2020s? Discover your personal blend in 5 quick taps.',
                cta: 'Mindset Quiz',
                color: '#6f67c4',
              },
              {
                id: 'council',
                icon: MessagesSquare,
                title: 'Hear Every Side',
                desc: 'Ask a big question about family, career, or life and hear how different eras think about it.',
                cta: 'Open Roundtable',
                color: '#2aa298',
              },
              {
                id: 'translator',
                icon: ArrowLeftRight,
                title: 'Bridge the Tone',
                desc: 'Adapt any text so it sounds respectful to elders, natural to peers, and engaging to younger readers.',
                cta: 'Try Tone Shift',
                color: '#3b82c4',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <SpotlightCard
                  key={card.id}
                  onClick={() => onNavigate(card.id)}
                  accent={card.color}
                  className="p-4 text-left hover:-translate-y-1"
                >
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <div
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: card.color }}
                      >
                        <Icon size={18} />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold">{card.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {card.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold" style={{ color: card.color }}>
                      {card.cta} <ArrowRight size={12} />
                    </span>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. 11 GENERATIONS TIMELINE & CLEAN INSPECTOR */}
      <section ref={inspectorRef} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">The 11 Generations (1883–2069)</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Tap any era to see the events, inventions, expressions, and values that shaped it.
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
              placeholder="Search (e.g. 'radio', 'vinyl', 'AI')"
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-xs outline-none"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <div className="flex min-w-0 w-full gap-3 overflow-x-auto pb-2">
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

        {inspectedGen && (
          <SpotlightCard className="p-6" accent={inspectedGen.badgeColor}>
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
                    { id: 'overview', label: 'Story & Values' },
                    { id: 'tech', label: 'Everyday Life & Slang' },
                    { id: 'trust', label: 'Dates & Trust' },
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
                  <span>{activeEraSlug === inspectedGen.slug ? 'Default Look' : 'Wear This Era'}</span>
                </button>
              </div>
            </div>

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
                    Defining Moments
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
                    <Cpu size={13} /> Iconic Objects & Tools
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
                    <MessageCircle size={13} /> Everyday Expressions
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
                    <GitCompare size={13} /> Year Ranges (Pew vs. McCrindle)
                  </h4>
                  <p><strong>Pew Research:</strong> {inspectedGen.pewRange}</p>
                  <p><strong>McCrindle:</strong> {inspectedGen.mccrindleRange}</p>
                  <p style={{ color: 'var(--text-muted)' }}>{inspectedGen.boundaryNote}</p>
                </div>
                <div className="genos-elevated p-4 text-xs space-y-1.5">
                  <h4 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-emerald-400">
                    <ShieldCheck size={13} /> What Builds Respect & Trust
                  </h4>
                  <ul className="list-disc space-y-1 pl-4" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.trustTriggers?.slice(0, 3).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </SpotlightCard>
        )}
      </section>
    </div>
  );
}
