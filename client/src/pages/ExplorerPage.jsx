import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Paintbrush,
  ArrowRight,
  ArrowLeft,
  Dna,
  MessagesSquare,
  ArrowLeftRight,
  ShieldAlert,
  Cpu,
  Clock,
  Calendar,
  Compass,
  Flag,
  RotateCcw,
  FastForward,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import ChronoCinema from '../components/ChronoCinema.jsx';
import EraAvatar from '../components/EraAvatar.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const EPOCHS = [
  { id: 'past', label: 'Past · Historical', span: '1883–1964', slugs: ['lost', 'greatest', 'silent', 'boomers'] },
  { id: 'present', label: 'Present · Living', span: '1965–2024', slugs: ['genx', 'millennials', 'genz', 'alpha'] },
  { id: 'future', label: 'Future · Projected', span: '2025–2069', slugs: ['beta', 'gamma', 'delta'] },
];

function getEpochForGen(gen) {
  if (!gen) return EPOCHS[1];
  if (gen.rank <= 4) return EPOCHS[0];
  if (gen.rank <= 8) return EPOCHS[1];
  return EPOCHS[2];
}

export default function ExplorerPage({ onNavigate }) {
  const { generations, activeEraSlug, shiftEra } = useGenOs();
  const [birthYearInput, setBirthYearInput] = useState('1996');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('genz');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const timelineRef = useRef(null);
  const inspectorRef = useRef(null);

  const runLookup = async (yearVal, scrollToExplorer = false) => {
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
        if (scrollToExplorer) {
          inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch (err) {
      setLookupError(err.message);
    }
  };

  useEffect(() => {
    if (generations.length > 0 && !lookupResult) runLookup(1996, false);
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

  const inspectedIdx = generations.findIndex((g) => g.slug === selectedSlug);
  const inspectedGen =
    (inspectedIdx >= 0 ? generations[inspectedIdx] : generations[6]) || generations[0];
  const prevGen = inspectedIdx > 0 ? generations[inspectedIdx - 1] : null;
  const nextGen =
    inspectedIdx >= 0 && inspectedIdx < generations.length - 1
      ? generations[inspectedIdx + 1]
      : null;

  const activeEpoch = getEpochForGen(inspectedGen);
  const isFuture = activeEpoch.id === 'future';
  const isPast = activeEpoch.id === 'past';

  const jumpToEra = (slug, scrollTarget = 'inspector') => {
    setSelectedSlug(slug);
    setSearchQuery('');
    setSearchResults(null);
    const ref = scrollTarget === 'timeline' ? timelineRef : inspectorRef;
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. CRYSTAL-CLEAR FIRST SCREEN: Purpose + One Primary Birth-Year Finder + Calm Time Reel */}
      <section className="grid min-w-0 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              GenOS · 1883–2069 Cultural Guide
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl leading-[1.15]">
              Understand Every Generation From 1883 to 2069.
            </h1>
            <p className="max-w-[56ch] text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              GenOS is an interactive cultural map across 11 generations. Look up any birth year, trace how history shaped each era, test your personal mindset, or learn how different ages communicate.
            </p>
          </div>

          {/* Primary Action Card: Birth-Year Lookup */}
          <SpotlightCard className="p-5">
            <label
              htmlFor="hero-birth-year"
              className="mb-2 block text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Look Up Any Birth Year (1883–2069)
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runLookup(birthYearInput, false);
              }}
              className="flex gap-2"
            >
              <input
                id="hero-birth-year"
                type="number"
                min={1883}
                max={2069}
                value={birthYearInput}
                onChange={(e) => setBirthYearInput(e.target.value)}
                placeholder="e.g. 1996"
                className="min-h-[44px] w-full rounded-xl border px-3.5 py-2 font-mono text-sm font-bold outline-none"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="genos-btn-primary min-h-[44px] shrink-0 rounded-xl px-5 py-2 text-sm font-semibold"
              >
                Find Era
              </button>
            </form>

            {lookupError && <p className="mt-2 text-xs font-medium text-red-400">{lookupError}</p>}

            {lookupResult && (
              <div
                className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <EraAvatar
                    slug={lookupResult.generation.slug}
                    color={lookupResult.generation.badgeColor}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold">
                      {lookupResult.generation.name} ({lookupResult.generation.startYear}–{lookupResult.generation.endYear})
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {lookupResult.ageRelation} · {lookupResult.cuspStatus === 'cusper' ? 'Boundary / Cusp Year' : 'Core Cohort'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => jumpToEra(lookupResult.generation.slug)}
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Read Era Profile <ArrowRight size={13} />
                </button>
              </div>
            )}
          </SpotlightCard>

          {/* Two Clear Primary Navigation Paths */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => jumpToEra('lost', 'timeline')}
              className="genos-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Compass size={16} />
              <span>Start Timeline (1883)</span>
            </button>
            <button
              onClick={() => onNavigate('dna')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <Dna size={16} style={{ color: 'var(--accent)' }} />
              <span>20s Mindset Quiz</span>
            </button>
          </div>
        </div>

        <div className="min-w-0 w-full lg:col-span-7">
          <ChronoCinema onSelectGeneration={(slug) => jumpToEra(slug)} />
        </div>
      </section>

      {/* 2. PERSISTENT PAST -> PRESENT -> FUTURE PROGRESSION NAVIGATOR */}
      <section ref={timelineRef} className="space-y-6">
        <SpotlightCard className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: 'var(--border-color)' }}>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Timeline Progression · Past → Present → Future
              </p>
              <h2 className="font-display text-2xl font-bold">
                11 Generations Across 186 Years
              </h2>
              {inspectedGen && (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Currently viewing <strong style={{ color: 'var(--text-primary)' }}>#{inspectedGen.rank} of 11 · {inspectedGen.name}</strong> ({activeEpoch.label})
                </p>
              )}
            </div>

            {/* Quick Jump & Filter Controls */}
            <div className="flex flex-col gap-2 sm:items-end">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => jumpToEra('lost', 'timeline')}
                  className="min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  Start 1883
                </button>
                <button
                  onClick={() => jumpToEra('genz', 'timeline')}
                  className="min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  Present Era
                </button>
                <button
                  onClick={() => jumpToEra('delta', 'timeline')}
                  className="min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  Jump to 2069
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Find era, tech, or event..."
                  className="min-h-[38px] w-full rounded-xl border py-1.5 pl-9 pr-3 text-xs outline-none"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Visual Progress Track (Past -> Present -> Future) */}
          {inspectedGen && (
            <div className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  <span>1883 · Past</span>
                  <span>1965–2024 · Present</span>
                  <span>2025–2069 · Future</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${(inspectedGen.rank / 11) * 100}%`,
                      backgroundColor: inspectedGen.badgeColor,
                    }}
                  />
                </div>
              </div>

              {/* 3 Grouped Epoch Selectors (Easy Jump Without Continuous Scrolling) */}
              {searchResults ? (
                <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {searchResults.slice(0, 6).map(({ generation: g }) => (
                    <button
                      key={g.slug}
                      onClick={() => jumpToEra(g.slug)}
                      className="genos-elevated flex min-h-[48px] items-center justify-between gap-2 px-3 py-2 text-left"
                      style={{
                        borderColor: inspectedGen.slug === g.slug ? g.badgeColor : 'var(--border-color)',
                      }}
                    >
                      <span className="truncate text-xs font-bold">{g.name}</span>
                      <span className="font-mono text-xs" style={{ color: g.badgeColor }}>{g.startYear}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-3">
                  {EPOCHS.map((epoch) => {
                    const items = generations.filter((g) => epoch.slugs.includes(g.slug));
                    const containsActive = epoch.id === activeEpoch.id;
                    return (
                      <div
                        key={epoch.id}
                        className={`rounded-2xl p-3.5 ${epoch.id === 'future' ? 'border border-dashed' : 'border'}`}
                        style={{
                          borderColor: containsActive ? 'var(--accent)' : 'var(--border-color)',
                          backgroundColor: 'var(--bg-elevated)',
                        }}
                      >
                        <div className="mb-2.5 flex items-center justify-between text-xs">
                          <span className="font-bold">{epoch.label}</span>
                          <span className="font-mono" style={{ color: 'var(--text-muted)' }}>{epoch.span}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {items.map((g) => {
                            const active = inspectedGen.slug === g.slug;
                            return (
                              <button
                                key={g.slug}
                                onClick={() => jumpToEra(g.slug)}
                                className="flex min-h-[40px] flex-col justify-center rounded-xl border px-2.5 py-1.5 text-left transition-colors"
                                style={{
                                  borderColor: active ? g.badgeColor : 'var(--border-color)',
                                  backgroundColor: active ? g.badgeColor : 'var(--bg-surface)',
                                  color: active ? '#ffffff' : 'var(--text-primary)',
                                }}
                              >
                                <span className="truncate text-xs font-bold">{g.shortName}</span>
                                <span className="font-mono text-[11px] opacity-85">{g.startYear}–{g.endYear}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </SpotlightCard>

        {/* 3. STRUCTURED 6-STAGE GENERATION EXPLORER:
            Generation -> Era -> Years -> Culture -> Technology -> Key Events
            with distinct Past / Current / Future visual treatment! */}
        {inspectedGen && (
          <div
            ref={inspectorRef}
            className="genos-surface overflow-hidden p-6 sm:p-8"
            style={{
              borderStyle: isFuture ? 'dashed' : undefined,
              borderLeftWidth: isPast ? '6px' : undefined,
              borderLeftColor: isPast ? inspectedGen.badgeColor : undefined,
              backgroundImage: isFuture
                ? `linear-gradient(135deg, color-mix(in srgb, ${inspectedGen.badgeColor} 10%, var(--bg-surface)), var(--bg-surface))`
                : undefined,
            }}
          >
            {/* Stage 1 & 2 & 3: Generation -> Era -> Years */}
            <div
              className="flex flex-wrap items-start justify-between gap-4 border-b pb-6"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-start gap-4">
                <EraAvatar slug={inspectedGen.slug} color={inspectedGen.badgeColor} size="lg" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span
                      className="rounded-md px-2.5 py-0.5 text-white"
                      style={{ backgroundColor: inspectedGen.badgeColor }}
                    >
                      #{inspectedGen.rank} of 11
                    </span>
                    <span
                      className="rounded-md border px-2.5 py-0.5"
                      style={{
                        borderColor: isFuture ? inspectedGen.badgeColor : 'var(--border-color)',
                        color: isFuture ? inspectedGen.badgeColor : 'var(--text-muted)',
                      }}
                    >
                      {activeEpoch.label}
                    </span>
                    <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                      {inspectedGen.startYear}–{inspectedGen.endYear}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold sm:text-3xl">{inspectedGen.name}</h3>
                  <p className="max-w-[60ch] text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {inspectedGen.tagline}
                  </p>
                </div>
              </div>

              <button
                onClick={() => shiftEra(activeEraSlug === inspectedGen.slug ? 'default' : inspectedGen.slug)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
                style={{
                  borderColor: inspectedGen.badgeColor,
                  backgroundColor: activeEraSlug === inspectedGen.slug ? inspectedGen.badgeColor : 'var(--bg-elevated)',
                  color: activeEraSlug === inspectedGen.slug ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                <Paintbrush size={14} />
                <span>{activeEraSlug === inspectedGen.slug ? 'Reset Default Theme' : `Apply ${inspectedGen.shortName} Theme`}</span>
              </button>
            </div>

            {/* Future Visual Distinction Notice */}
            {isFuture && (
              <div
                className="mt-5 rounded-xl border border-dashed px-4 py-3 text-xs leading-relaxed sm:text-sm"
                style={{
                  borderColor: inspectedGen.badgeColor,
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                }}
              >
                <strong style={{ color: inspectedGen.badgeColor }}>
                  {inspectedGen.slug === 'beta' ? 'Emerging AI Generation (2025–2039):' : 'Projected Future Horizon:'}
                </strong>{' '}
                Unlike recorded historical generations, details for {inspectedGen.name} reflect emerging technological and demographic projections through {inspectedGen.endYear}.
              </div>
            )}

            {/* Structured Flow Grid: Years/Boundaries -> Culture -> Technology -> Key Events */}
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {/* Step A: Years & Boundaries */}
              <div className="genos-elevated p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: inspectedGen.badgeColor }}>
                  <Calendar size={14} /> <span>1. Years & Generational Boundaries</span>
                </div>
                <p className="font-display text-lg font-bold">
                  {inspectedGen.startYear} to {inspectedGen.endYear}
                </p>
                <div className="space-y-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  <p><strong style={{ color: 'var(--text-primary)' }}>Pew Research:</strong> {inspectedGen.pewRange}</p>
                  <p><strong style={{ color: 'var(--text-primary)' }}>McCrindle:</strong> {inspectedGen.mccrindleRange}</p>
                  <p className="pt-1 text-xs">{inspectedGen.boundaryNote}</p>
                </div>
              </div>

              {/* Step B: Culture & Values */}
              <div className="genos-elevated p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: inspectedGen.badgeColor }}>
                  <Clock size={14} /> <span>2. Culture, Values & Expressions</span>
                </div>
                <p className="max-w-[60ch] text-sm leading-relaxed">
                  {inspectedGen.eraDescriptor}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {inspectedGen.coreValues?.map((v) => (
                    <span
                      key={v}
                      className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      {v}
                    </span>
                  ))}
                </div>
                {inspectedGen.slangLexicon?.[0] && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Signature phrase:</strong> “{inspectedGen.slangLexicon[0].term}” — {inspectedGen.slangLexicon[0].meaning}
                  </p>
                )}
              </div>

              {/* Step C: Technology & Mediums */}
              <div className="genos-elevated p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: inspectedGen.badgeColor }}>
                  <Cpu size={14} /> <span>3. Technology & Communication</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Primary channels:</strong> {inspectedGen.communicationMedium}
                </p>
                <div className="flex flex-wrap gap-2">
                  {inspectedGen.techArtifacts?.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Step D: Key Events */}
              <div className="genos-elevated p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: inspectedGen.badgeColor }}>
                  <Flag size={14} /> <span>4. Key Historical & Defining Events</span>
                </div>
                <ul className="space-y-2.5 text-sm leading-relaxed">
                  {inspectedGen.historicalMilestones?.map((m) => (
                    <li key={m.year} className="flex gap-3">
                      <span className="shrink-0 font-mono text-xs font-bold pt-0.5" style={{ color: inspectedGen.badgeColor }}>
                        {m.year}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>{m.event}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Obvious Step-by-Step Next / Previous Generation Controls */}
            <div
              className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: 'var(--border-color)' }}
            >
              {prevGen ? (
                <button
                  onClick={() => jumpToEra(prevGen.slug)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold sm:text-sm"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
                >
                  <ArrowLeft size={15} />
                  <span>Previous: {prevGen.shortName} ({prevGen.startYear})</span>
                </button>
              ) : (
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Beginning of timeline (1883)
                </span>
              )}

              {nextGen ? (
                <button
                  onClick={() => jumpToEra(nextGen.slug)}
                  className="genos-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
                >
                  <span>Next: {nextGen.shortName} ({nextGen.startYear})</span>
                  <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('future')}
                  className="genos-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
                >
                  <span>Simulate 2025–2069 World</span>
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4. INTERACTIVE TOOLS DIRECTORY (Clear Next Activities) */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            Interactive Tools
          </p>
          <h2 className="font-display text-2xl font-bold">Put Generational Insights Into Practice</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              id: 'dna',
              icon: Dna,
              title: '20-Second Mindset Quiz',
              desc: 'See whether your everyday habits align with your birth year—or match an earlier or future generation.',
              cta: 'Start Quiz',
              color: '#6f67c4',
            },
            {
              id: 'council',
              icon: MessagesSquare,
              title: 'Generational Roundtable',
              desc: 'Ask any life, family, or workplace question and read perspectives across multiple generations side by side.',
              cta: 'Open Roundtable',
              color: '#2aa298',
            },
            {
              id: 'stress',
              icon: ShieldAlert,
              title: 'Message Check & Tone Shift',
              desc: 'Check if an invitation, announcement, or job note alienates younger or older readers—and adapt its tone.',
              cta: 'Check a Message',
              color: '#d93870',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <SpotlightCard key={tool.id} onClick={() => onNavigate(tool.id)} className="p-6 text-left">
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: tool.color }}
                    >
                      <Icon size={20} />
                    </div>
                    <h3 className="font-display text-lg font-bold">{tool.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {tool.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: tool.color }}>
                    {tool.cta} <ArrowRight size={14} />
                  </span>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* 5. DELIBERATE ENDING EXPERIENCE: Clear Next Paths */}
      <section>
        <SpotlightCard className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-[54ch] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Continue Exploring · 1883–2069
              </p>
              <h2 className="font-display text-2xl font-bold">
                Where Would You Like to Go Next?
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Jump back to the dawn of the timeline in 1883, leap ahead to 2069, inspect another cohort, or translate a message across eras.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => jumpToEra('lost')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold sm:text-sm"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <RotateCcw size={14} />
                <span>Start from 1883</span>
              </button>

              <button
                onClick={() => jumpToEra('delta')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold sm:text-sm"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <FastForward size={14} />
                <span>Jump to 2069</span>
              </button>

              <button
                onClick={() => timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="genos-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                <ArrowLeftRight size={14} />
                <span>Explore Another Generation</span>
              </button>
            </div>
          </div>
        </SpotlightCard>
      </section>
    </div>
  );
}
