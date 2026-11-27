import React, { useState, useEffect } from 'react';
import {
  Search,
  Calendar,
  Sparkles,
  Paintbrush,
  BookOpen,
  Cpu,
  MessageCircle,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  GitCompare,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const QUICK_YEARS = [
  { year: 1927, label: '1927 (Cusp)' },
  { year: 1964, label: '1964 (Boomer End)' },
  { year: 1980, label: '1980 (Xennial)' },
  { year: 1996, label: '1996 (Zillennial)' },
  { year: 2012, label: '2012 (Zalpha)' },
  { year: 2026, label: '2026 (Gen Beta)' },
];

export default function ExplorerPage({ onNavigate }) {
  const { generations, activeEraSlug, shiftEra } = useGenOs();
  const [birthYearInput, setBirthYearInput] = useState('1996');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('genz');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const runLookup = async (yearVal) => {
    const yr = Number(yearVal);
    setLookupError('');
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setLookupError('Enter a birth year between 1883 and 2069.');
      return;
    }
    try {
      const data = await apiRequest(`/api/generations/lookup?year=${yr}`);
      setLookupResult(data);
      if (data.generation?.slug) {
        setSelectedSlug(data.generation.slug);
      }
    } catch (err) {
      setLookupError(err.message);
    }
  };

  useEffect(() => {
    if (generations.length > 0 && !lookupResult) {
      runLookup(1996);
    }
  }, [generations.length]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await apiRequest(`/api/generations/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchResults(res.results);
      if (res.results?.[0]?.generation?.slug) {
        setSelectedSlug(res.results[0].generation.slug);
      }
    } finally {
      setSearching(false);
    }
  };

  const inspectedGen =
    generations.find((g) => g.slug === selectedSlug) || generations[6] || generations[0];

  const displayedList = searchResults
    ? searchResults.map((r) => ({ ...r.generation, _similarity: r.similarity }))
    : generations;

  return (
    <div className="space-y-8">
      {/* Hero + Instant Birth-Year Lookup */}
      <section className="genos-surface relative overflow-hidden p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles size={13} />
              <span>11 Generations · 1883 to 2069 · Pew & McCrindle Cross-Referenced</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Explore 186 Years of Human Culture — & Shift Your Interface Through Time.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-muted)' }}>
              GenOS blends <strong style={{ color: 'var(--text-primary)' }}>ChronoShift</strong> (an era-morphing UI & multi-generation AI Council) with{' '}
              <strong style={{ color: 'var(--text-primary)' }}>CuspLab</strong> (behavioral DNA profiling, boundary analysis, and message stress-testing).
            </p>

            {/* Quick CTA pills */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                onClick={() => onNavigate('dna')}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] sm:text-sm"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <span>Discover Your Behavioral DNA</span>
                <ArrowRight size={15} />
              </button>
              <button
                onClick={() => onNavigate('council')}
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors hover:opacity-90 sm:text-sm"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <span>Debate the Council of 11</span>
              </button>
            </div>
          </div>

          {/* Interactive Birth-Year Lookup Card */}
          <div className="genos-elevated p-5 lg:col-span-5">
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              <Calendar size={14} style={{ color: 'var(--accent)' }} />
              Instant Birth-Year & Cusp Lookup
            </label>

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
                className="w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm font-semibold outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Lookup
              </button>
            </form>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_YEARS.map((item) => (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => {
                    setBirthYearInput(String(item.year));
                    runLookup(item.year);
                  }}
                  className="rounded-lg border px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {lookupError && <p className="mt-2 text-xs text-red-400">{lookupError}</p>}

            {lookupResult && (
              <div
                className="mt-4 rounded-xl border p-3.5"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <EraAvatar
                      slug={lookupResult.generation.slug}
                      color={lookupResult.generation.badgeColor}
                      size="sm"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold">
                          {lookupResult.generation.name}
                        </span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                          style={{
                            backgroundColor:
                              lookupResult.cuspStatus === 'cusper'
                                ? 'rgba(245, 158, 11, 0.16)'
                                : 'var(--accent-soft)',
                            color: lookupResult.cuspStatus === 'cusper' ? '#f59e0b' : 'var(--accent)',
                          }}
                        >
                          {lookupResult.cuspStatus === 'cusper' ? 'Cusp Year' : 'Core Cohort'}
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {lookupResult.generation.startYear}–{lookupResult.generation.endYear} · {lookupResult.ageRelation}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => shiftEra(lookupResult.generation.slug)}
                    title="Apply this era's UI theme"
                    className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      borderColor: lookupResult.generation.badgeColor,
                      color: lookupResult.generation.badgeColor,
                    }}
                  >
                    Shift UI
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {lookupResult.divergenceNote}
                </p>
                {lookupResult.cuspNeighbors?.length > 1 && (
                  <p className="mt-1 text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    Overlapping influences: {lookupResult.cuspNeighbors.join(' ↔ ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Semantic Search Bar */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">The 11-Generation Continuum (1883–2069)</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Select any generation below to inspect its historical artifacts, slang, and Pew/McCrindle boundaries.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-96">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim()) setSearchResults(null);
              }}
              placeholder="Semantic search (e.g. 'walkman', 'AI ethics', 'WWII')"
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-xs outline-none sm:text-sm"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
            }}
          >
            {searching ? '...' : 'Search'}
          </button>
        </form>
      </section>

      {/* Master-Detail Grid: 11 Generations List + Deep Inspector */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Left List (11 Cards) */}
        <div className="space-y-2.5 lg:col-span-5">
          {displayedList.map((gen) => {
            const isSelected = inspectedGen?.slug === gen.slug;
            return (
              <button
                key={gen.slug}
                onClick={() => setSelectedSlug(gen.slug)}
                className="genos-surface flex w-full items-center justify-between gap-3 p-3.5 text-left transition-all hover:translate-x-0.5"
                style={{
                  borderColor: isSelected ? gen.badgeColor : 'var(--border-color)',
                  boxShadow: isSelected ? `0 0 0 1px ${gen.badgeColor}` : 'none',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: gen.badgeColor }}
                  >
                    {gen.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-display text-sm font-bold">{gen.name}</span>
                      {gen.isSpeculative && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          {gen.slug === 'beta' ? 'Live / Emerging' : 'Projected'}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                      {gen.tagline}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="font-mono text-xs font-bold" style={{ color: gen.badgeColor }}>
                    {gen.startYear}–{gen.endYear}
                  </span>
                  {gen._similarity !== undefined && searchResults && (
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      Match {Math.round(gen._similarity * 100)}%
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Deep-Dive Inspector */}
        {inspectedGen && (
          <div className="genos-surface h-fit p-6 lg:sticky lg:top-24 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3.5">
                <EraAvatar slug={inspectedGen.slug} color={inspectedGen.badgeColor} size="lg" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold uppercase" style={{ color: inspectedGen.badgeColor }}>
                      Era #{inspectedGen.rank} · {inspectedGen.startYear}–{inspectedGen.endYear}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold">{inspectedGen.name}</h3>
                  <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
                    “{inspectedGen.tagline}”
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  shiftEra(activeEraSlug === inspectedGen.slug ? 'default' : inspectedGen.slug)
                }
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95"
                style={{ backgroundColor: inspectedGen.badgeColor }}
              >
                <Paintbrush size={14} />
                <span>
                  {activeEraSlug === inspectedGen.slug
                    ? 'Reset Studio Theme'
                    : `Morph UI → ${inspectedGen.uiTheme?.label}`}
                </span>
              </button>
            </div>

            {/* Pew vs McCrindle Comparison Banner */}
            <div className="genos-elevated mt-5 p-3.5">
              <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold">
                <GitCompare size={14} style={{ color: 'var(--accent)' }} />
                <span>Pew Research Center vs. McCrindle Boundary Check</span>
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Pew / Academic: </span>
                  <span className="font-semibold">{inspectedGen.pewRange}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>McCrindle: </span>
                  <span className="font-semibold">{inspectedGen.mccrindleRange}</span>
                </div>
              </div>
              <p className="mt-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {inspectedGen.boundaryNote}
              </p>
            </div>

            {/* Era Summary & Core Values */}
            <div className="mt-5 space-y-4">
              <div>
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  <BookOpen size={13} /> Cultural Context & Work Ethic
                </h4>
                <p className="text-sm leading-relaxed">{inspectedGen.eraDescriptor}</p>
                <p className="mt-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Work Ethic:</strong> {inspectedGen.workEthic}
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Core Values
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {inspectedGen.coreValues?.map((val) => (
                    <span
                      key={val}
                      className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                    >
                      {val}
                    </span>
                  ))}
                </div>
              </div>

              {/* Milestones + Artifacts */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="genos-elevated p-3.5">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Defining Milestones
                  </h4>
                  <ul className="space-y-1.5 text-xs">
                    {inspectedGen.historicalMilestones?.map((m) => (
                      <li key={m.year} className="flex gap-2">
                        <span className="font-mono font-bold" style={{ color: inspectedGen.badgeColor }}>
                          {m.year}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>{m.event}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="genos-elevated p-3.5">
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    <Cpu size={13} /> Iconic Tech & Mediums
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedGen.techArtifacts?.map((item) => (
                      <span
                        key={item}
                        className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <strong>Mediums:</strong> {inspectedGen.communicationMedium}
                  </p>
                </div>
              </div>

              {/* Slang Lexicon */}
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  <MessageCircle size={13} /> Era Slang & Vernacular
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {inspectedGen.slangLexicon?.map((s) => (
                    <div key={s.term} className="genos-elevated p-3 text-xs">
                      <p className="font-display font-bold" style={{ color: inspectedGen.badgeColor }}>
                        “{s.term}”
                      </p>
                      <p className="mt-1" style={{ color: 'var(--text-primary)' }}>
                        {s.meaning}
                      </p>
                      <p className="mt-1 text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
                        {s.example}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trust Triggers vs Friction */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-xs">
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-400">
                    <ShieldCheck size={14} /> What Earns Trust
                  </div>
                  <ul className="list-disc space-y-1 pl-4" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.trustTriggers?.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-400">
                    <AlertTriangle size={14} /> Instant Friction Triggers
                  </div>
                  <ul className="list-disc space-y-1 pl-4" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.frictionPoints?.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
