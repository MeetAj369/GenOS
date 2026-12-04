import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Share2,
  Check,
  ArrowDown,
  ArrowRight,
  Landmark,
  Users,
  Clock,
  BookOpen,
  ExternalLink,
  MessageSquarePlus,
  Palette,
  RotateCcw,
  Dna,
  MessagesSquare,
  ShieldAlert,
  ArrowLeftRight,
  Rocket,
  Music,
  Cpu,
  Heart,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';
import { apiRequest } from '../lib/api.js';
import EraAvatar from '../components/EraAvatar.jsx';

const EPOCH_META = {
  historical: {
    id: 'historical',
    label: 'Historical',
    badgeText: 'Historical Era',
    icon: Landmark,
    range: '1883–1964',
    slugs: ['lost', 'greatest', 'silent', 'boomers'],
  },
  living: {
    id: 'living',
    label: 'Living Today',
    badgeText: 'Living Cohort',
    icon: Users,
    range: '1965–2024',
    slugs: ['genx', 'millennials', 'genz', 'alpha'],
  },
  speculative: {
    id: 'speculative',
    label: 'Future (Speculative)',
    badgeText: 'Speculative Forecast',
    icon: Clock,
    range: '2025–2069',
    slugs: ['beta', 'gamma', 'delta'],
  },
};

const QUICK_YEARS = [1938, 1958, 1974, 1990, 2004, 2018, 2026, 2045];

function getEpochInfo(gen) {
  if (!gen) return EPOCH_META.living;
  if (gen.rank <= 4) return EPOCH_META.historical;
  if (gen.rank <= 8) return EPOCH_META.living;
  return EPOCH_META.speculative;
}

function lookupLocalGeneration(generations, year) {
  if (!generations?.length || !Number.isInteger(year)) return null;
  const primary =
    generations.find((g) => year >= g.startYear && year <= g.endYear) ||
    generations[0];
  const currentYear = new Date().getFullYear();
  const isEdge = Math.abs(year - primary.startYear) <= 2 || Math.abs(year - primary.endYear) <= 2;
  const div =
    (year >= 1925 && year <= 1927) ||
    year === 1980 ||
    (year >= 1995 && year <= 1996) ||
    (year >= 2010 && year <= 2012);
  return {
    birthYear: year,
    ageRelation:
      year <= currentYear
        ? `Age ${currentYear - year} in ${currentYear}`
        : `Born ${year - currentYear} years after ${currentYear}`,
    generation: primary,
    cuspStatus: isEdge || div ? 'cusper' : 'core',
    divergenceNote: div
      ? `Birth year ${year} sits in a contested range where Pew Research and McCrindle boundaries overlap.`
      : isEdge
      ? `Birth year ${year} sits within 2 years of a cohort boundary ("cusper").`
      : `Birth year ${year} sits cleanly inside the ${primary.name} cohort.`,
  };
}

export default function ExplorerPage({ onNavigate }) {
  const { generations, activeEraSlug, shiftEra, colorMode } = useGenOs();

  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return { year: '1996', era: 'genz' };
    const sp = new URLSearchParams(window.location.search);
    const y = Number(sp.get('year'));
    const validYear = Number.isInteger(y) && y >= 1883 && y <= 2069 ? String(y) : '1996';
    const era = sp.get('era') || 'genz';
    return { year: validYear, era };
  }, []);

  const [birthYearInput, setBirthYearInput] = useState(initialParams.year);
  const [lookupResult, setLookupResult] = useState(() =>
    lookupLocalGeneration(generations, Number(initialParams.year))
  );
  const [lookupError, setLookupError] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(initialParams.era);
  const [epochFilter, setEpochFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const timelineStripRef = useRef(null);

  const runLookup = async (yearVal, scrollToCard = false) => {
    const yr = Number(yearVal);
    setLookupError('');
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setLookupError('Please enter a whole year between 1883 and 2069.');
      return;
    }
    try {
      const data = await apiRequest(`/api/generations/lookup?year=${yr}`);
      setLookupResult(data);
      if (data.generation?.slug) {
        setSelectedSlug(data.generation.slug);
        setEpochFilter('all');
        setSearchQuery('');
        if (scrollToCard) {
          requestAnimationFrame(() => {
            document
              .getElementById(`gen-${data.generation.slug}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      }
    } catch (err) {
      setLookupError(err.message || 'Could not look up that birth year.');
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const targetEra = sp.get('era');
      if (targetEra) {
        setTimeout(() => {
          document.getElementById(`gen-${targetEra}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, []);

  const scrollTimelineBy = (dx) => {
    timelineStripRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  const selectTimelineGen = (slug) => {
    setSelectedSlug(slug);
    setEpochFilter('all');
    setSearchQuery('');
    requestAnimationFrame(() => {
      document.getElementById(`gen-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleShare = async ({ key, year, gen }) => {
    const url = new URL(window.location.href.split('?')[0]);
    if (year) url.searchParams.set('year', String(year));
    if (gen?.slug) url.searchParams.set('era', gen.slug);

    const shareUrl = url.toString();
    const label = year && gen
      ? `Born in ${year}: ${gen.name} (${gen.startYear}–${gen.endYear}) on GenOS`
      : gen
      ? `${gen.name} (${gen.startYear}–${gen.endYear}) — Events, Tech, Music & Values on GenOS`
      : 'Find your generation (1883–2069) on GenOS';

    try {
      if (navigator.share) {
        await navigator.share({ title: 'GenOS Generations Guide', text: label, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${label} — ${shareUrl}`);
      }
      setCopiedKey(key);
      setShareMessage(`Share link copied for ${gen?.shortName || 'GenOS'}`);
      setTimeout(() => {
        setCopiedKey('');
        setShareMessage('');
      }, 2500);
    } catch {
      // Cancelled share dialog
    }
  };

  const visibleGenerations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return generations.filter((g) => {
      const epoch = getEpochInfo(g);
      if (epochFilter !== 'all' && epoch.id !== epochFilter) return false;
      if (!q) return true;
      const hay = [
        g.name,
        g.shortName,
        String(g.startYear),
        String(g.endYear),
        g.tagline,
        g.music || '',
        g.communicationMedium,
        ...g.coreValues,
        ...g.techArtifacts,
        ...(g.historicalMilestones || []).map((m) => `${m.year} ${m.event}`),
        ...(g.slangLexicon || []).map((s) => `${s.term} ${s.meaning}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [generations, epochFilter, searchQuery]);

  const eraTextColor = (gen) =>
    colorMode === 'dark' ? gen.darkAccent || '#cbd5e1' : gen.accentColor || gen.badgeColor;

  return (
    <div className="space-y-12">
      {/* Live status announcement for screen readers */}
      <div className="sr-only" role="status" aria-live="polite">
        {shareMessage}
      </div>

      {/* 1. HERO PROMISE + "FIND MY GENERATION" BOX */}
      <section className="space-y-8" aria-labelledby="hero-heading">
        <div className="max-w-3xl space-y-3">
          <h1
            id="hero-heading"
            className="font-display text-3xl font-bold tracking-tight sm:text-4xl leading-tight"
          >
            Every Generation From 1883 to 2069
          </h1>
          <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            A free, plain-English guide to all 11 generations—enter any birth year to see defining events, tech, music, slang, and core values, built for families, teachers, and curious minds.
          </p>
        </div>

        {/* Most Shareable Feature: Find My Generation */}
        <section
          aria-labelledby="finder-heading"
          className="genos-surface p-6 sm:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-5">
              <div>
                <h2 id="finder-heading" className="font-display text-xl font-bold sm:text-2xl">
                  Find My Generation
                </h2>
                <p className="mt-1 text-base" style={{ color: 'var(--text-muted)' }}>
                  Type any birth year between 1883 and 2069.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runLookup(birthYearInput, false);
                }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <div className="flex-1">
                  <label htmlFor="birth-year-input" className="sr-only">
                    Birth year between 1883 and 2069
                  </label>
                  <input
                    id="birth-year-input"
                    type="number"
                    inputMode="numeric"
                    min={1883}
                    max={2069}
                    value={birthYearInput}
                    onChange={(e) => setBirthYearInput(e.target.value)}
                    placeholder="e.g. 1996"
                    className="min-h-[48px] w-full rounded-xl border px-4 py-2.5 text-base font-bold"
                    style={{
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="genos-btn-primary min-h-[48px] shrink-0 rounded-xl px-6 py-2.5 text-base font-bold"
                >
                  Find Year
                </button>
              </form>

              {lookupError && (
                <p role="alert" className="text-sm font-semibold text-red-600 dark:text-red-400">
                  {lookupError}
                </p>
              )}

              <div className="space-y-2">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Try a quick year:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_YEARS.map((yr) => {
                    const active = Number(birthYearInput) === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setBirthYearInput(String(yr));
                          runLookup(yr, false);
                        }}
                        title={`Look up birth year ${yr}`}
                        className="min-h-[38px] rounded-lg border px-3 py-1 text-sm font-bold"
                        style={{
                          borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                          backgroundColor: active ? 'var(--btn-bg)' : 'var(--bg-elevated)',
                          color: active ? '#ffffff' : 'var(--text-primary)',
                        }}
                      >
                        {yr}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Lookup Result Card */}
            <div className="lg:col-span-7" aria-live="polite">
              {lookupResult && (
                <div
                  className={`genos-elevated p-5 sm:p-6 ${
                    lookupResult.generation.isSpeculative ? 'border-dashed' : ''
                  }`}
                  style={{
                    borderLeft: `6px solid ${lookupResult.generation.badgeColor}`,
                  }}
                >
                  {(() => {
                    const gen = lookupResult.generation;
                    const epoch = getEpochInfo(gen);
                    const EpochIcon = epoch.icon;
                    return (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <EraAvatar slug={gen.slug} color={gen.badgeColor} size="md" />
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
                                  style={{ backgroundColor: gen.badgeColor }}
                                >
                                  <EpochIcon size={13} aria-hidden="true" />
                                  <span>{epoch.badgeText}</span>
                                </span>
                                <span className="text-sm font-bold" style={{ color: eraTextColor(gen) }}>
                                  {gen.startYear}–{gen.endYear}
                                </span>
                              </div>
                              <h3 className="font-display text-2xl font-bold">
                                {gen.name}
                              </h3>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleShare({
                                  key: 'finder',
                                  year: lookupResult.birthYear,
                                  gen,
                                })
                              }
                              title={`Share ${gen.name} result`}
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold"
                              style={{
                                borderColor: 'var(--border-color)',
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {copiedKey === 'finder' ? (
                                <Check size={15} aria-hidden="true" />
                              ) : (
                                <Share2 size={15} aria-hidden="true" />
                              )}
                              <span>{copiedKey === 'finder' ? 'Link Copied' : 'Share Result'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => selectTimelineGen(gen.slug)}
                              className="genos-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
                            >
                              <span>See Full Card</span>
                              <ArrowDown size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                          {gen.tagline}
                        </p>

                        <div
                          className="rounded-xl border p-3.5 text-sm sm:text-base"
                          style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <p>
                            <strong style={{ color: 'var(--text-primary)' }}>
                              Born {lookupResult.birthYear} ({lookupResult.ageRelation}):
                            </strong>{' '}
                            {lookupResult.divergenceNote}
                          </p>
                          <p className="mt-1 text-sm">
                            <strong style={{ color: 'var(--text-primary)' }}>Sources comparison:</strong>{' '}
                            Pew: {gen.pewRange} · McCrindle: {gen.mccrindleRange}
                          </p>
                        </div>

                        {gen.isSpeculative && (
                          <p
                            className="flex items-start gap-2 rounded-xl border border-dashed p-3 text-sm font-medium"
                            style={{
                              borderColor: eraTextColor(gen),
                              color: 'var(--text-primary)',
                              backgroundColor: 'var(--bg-surface)',
                            }}
                          >
                            <AlertTriangle size={17} className="mt-0.5 shrink-0" style={{ color: eraTextColor(gen) }} aria-hidden="true" />
                            <span>
                              <strong>Speculative Horizon:</strong>{' '}
                              {gen.slug === 'beta'
                                ? 'Generation Beta births began in 2025. Later tech, work, and cultural traits through 2039 are future projections.'
                                : `${gen.name} (${gen.startYear}–${gen.endYear}) is a speculative forecast, not recorded history.`}
                            </span>
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </section>
      </section>

      {/* 2. SCROLLABLE & TAPPABLE HORIZONTAL TIMELINE (1883 -> 2069) */}
      <section aria-labelledby="timeline-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="timeline-heading" className="font-display text-2xl font-bold">
              Timeline: 1883 to 2069
            </h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Swipe or tap any generation below. Icons and badges distinguish Historical, Living, and Speculative eras—never color alone.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTimelineBy(-300)}
              aria-label="Scroll timeline left"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTimelineBy(300)}
              aria-label="Scroll timeline right"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Era Legend (Shape + Icon + Label, not color alone) */}
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Landmark size={15} aria-hidden="true" />
            <span>Historical (1883–1964) · Solid card</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-1"
            style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Users size={15} aria-hidden="true" />
            <span>Living Today (1965–2024) · Highlighted</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-1"
            style={{ borderColor: 'var(--text-muted)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Clock size={15} aria-hidden="true" />
            <span>Speculative (2025–2069) · Dashed border</span>
          </span>
        </div>

        {/* Horizontal Touch-Friendly Scroll Strip */}
        <div
          ref={timelineStripRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 pt-1"
          role="region"
          aria-label="Horizontal generations timeline"
        >
          {generations.map((gen) => {
            const isSelected = selectedSlug === gen.slug;
            const epoch = getEpochInfo(gen);
            const EpochIcon = epoch.icon;
            return (
              <button
                key={gen.slug}
                type="button"
                onClick={() => selectTimelineGen(gen.slug)}
                aria-pressed={isSelected}
                className={`snap-start min-w-[168px] shrink-0 rounded-2xl p-3.5 text-left transition-colors ${
                  gen.isSpeculative ? 'border-2 border-dashed' : 'border-2'
                }`}
                style={{
                  borderColor: isSelected ? gen.badgeColor : 'var(--border-color)',
                  backgroundColor: isSelected ? gen.badgeColor : 'var(--bg-surface)',
                  color: isSelected ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1">
                    <EpochIcon size={13} aria-hidden="true" />
                    <span>{epoch.label}</span>
                  </span>
                  <span>#{gen.rank}</span>
                </div>
                <p className="mt-1.5 font-display text-base font-bold leading-snug">
                  {gen.shortName}
                </p>
                <p
                  className="mt-0.5 text-sm font-semibold"
                  style={{ color: isSelected ? '#ffffff' : eraTextColor(gen) }}
                >
                  {gen.startYear}–{gen.endYear}
                </p>
              </button>
            );
          })}
        </div>

        {/* Lightweight Lazy-Loaded Compressed WebP Visual Overview */}
        <figure className="genos-surface overflow-hidden p-3 sm:p-4">
          <img
            src="./timeline-spectrum.webp"
            alt="186-year visual spectrum comparing Historical eras (1883 to 1964), Living cohorts (1965 to 2024), and Speculative Future generations (2025 to 2069)"
            width={1200}
            height={160}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full rounded-xl object-cover"
          />
          <figcaption className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Generational timeline map: 11 cohorts spanning historical industrial eras, living generations, and speculative projections up to 2069.
          </figcaption>
        </figure>
      </section>

      {/* 3. ALL 11 GENERATION CARDS (Consistent Colors, Readable Short Chunks, >=16px) */}
      <section aria-labelledby="cards-heading" className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 id="cards-heading" className="font-display text-2xl font-bold sm:text-3xl">
              Explore All 11 Generations
            </h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Each card covers years, defining events, technology, music &amp; slang, and core values.
            </p>
          </div>

          {/* Search & Epoch Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <label htmlFor="era-search" className="sr-only">
                Filter generations by year, tech, music, slang, or event
              </label>
              <input
                id="era-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search year, tech, music, slang…"
                className="min-h-[44px] w-full rounded-xl border py-2 pl-10 pr-3 text-base"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {activeEraSlug !== 'default' && (
              <button
                type="button"
                onClick={() => shiftEra('default')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Reset Accent</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by era category">
          {[
            { id: 'all', label: `All 11 (${generations.length})` },
            { id: 'historical', label: 'Historical (1883–1964)' },
            { id: 'living', label: 'Living Today (1965–2024)' },
            { id: 'speculative', label: 'Speculative Future (2025–2069)' },
          ].map((tab) => {
            const active = epochFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEpochFilter(tab.id)}
                aria-pressed={active}
                className="min-h-[42px] rounded-xl border px-4 py-1.5 text-sm font-bold"
                style={{
                  borderColor: active ? 'var(--btn-bg)' : 'var(--border-color)',
                  backgroundColor: active ? 'var(--btn-bg)' : 'var(--bg-surface)',
                  color: active ? '#ffffff' : 'var(--text-primary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Speculative Notice */}
        {(epochFilter === 'all' || epochFilter === 'speculative') && (
          <aside
            aria-label="Important note on speculative predictions up to 2069"
            className="genos-elevated flex items-start gap-3 border-dashed p-4 text-base"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <AlertTriangle size={20} className="mt-1 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <div>
              <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                Note on Future Predictions (2025–2069)
              </p>
              <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
                Generation Beta births started in 2025. Later Beta decades, Generation Gamma (2040–2054), and Generation Delta (2055–2069) are clearly labeled <strong>Speculative Forecast</strong>—projections based on demographic naming and trend research, not guaranteed history.
              </p>
            </div>
          </aside>
        )}

        {/* Cards Grid */}
        {visibleGenerations.length === 0 ? (
          <div className="genos-surface p-8 text-center space-y-3">
            <p className="text-base font-semibold">No generations matched “{searchQuery}”.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setEpochFilter('all');
              }}
              className="genos-btn-primary rounded-xl px-4 py-2 text-sm font-bold"
            >
              Show All 11 Generations
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleGenerations.map((gen) => {
              const epoch = getEpochInfo(gen);
              const EpochIcon = epoch.icon;
              const isSelected = selectedSlug === gen.slug;
              const isAccented = activeEraSlug === gen.slug;

              return (
                <article
                  key={gen.slug}
                  id={`gen-${gen.slug}`}
                  className={`genos-surface scroll-mt-24 flex flex-col justify-between p-6 sm:p-7 ${
                    gen.isSpeculative ? 'border-2 border-dashed' : 'border'
                  }`}
                  style={{
                    borderTopWidth: '6px',
                    borderTopStyle: 'solid',
                    borderTopColor: gen.badgeColor,
                    boxShadow: isSelected ? `0 0 0 2px ${gen.badgeColor}` : undefined,
                  }}
                >
                  <div className="space-y-5">
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <EraAvatar slug={gen.slug} color={gen.badgeColor} size="md" />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
                              style={{ backgroundColor: gen.badgeColor }}
                            >
                              <EpochIcon size={12} aria-hidden="true" />
                              <span>{epoch.badgeText}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-sm font-bold" style={{ color: eraTextColor(gen) }}>
                              <Calendar size={14} aria-hidden="true" />
                              <span>{gen.startYear}–{gen.endYear}</span>
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-bold sm:text-2xl">
                            {gen.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => shiftEra(isAccented ? 'default' : gen.slug)}
                          aria-pressed={isAccented}
                          title={isAccented ? `Reset ${gen.shortName} page accent` : `Use ${gen.shortName} color accent`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold"
                          style={{
                            borderColor: isAccented ? gen.badgeColor : 'var(--border-color)',
                            backgroundColor: isAccented ? gen.badgeColor : 'var(--bg-elevated)',
                            color: isAccented ? '#ffffff' : 'var(--text-primary)',
                          }}
                        >
                          <Palette size={14} aria-hidden="true" />
                          <span>{isAccented ? 'Active' : 'Accent'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShare({ key: gen.slug, gen })}
                          aria-label={`Share ${gen.name}`}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-bold"
                          style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--bg-elevated)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {copiedKey === gen.slug ? (
                            <Check size={14} aria-hidden="true" />
                          ) : (
                            <Share2 size={14} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {gen.tagline}
                    </p>

                    {/* Structured Short Chunks */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-bold uppercase tracking-wide" style={{ color: eraTextColor(gen) }}>
                          Defining Events
                        </h4>
                        <ul className="mt-1.5 space-y-1.5 text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                          {(gen.historicalMilestones || []).slice(0, 3).map((m) => (
                            <li key={m.year} className="flex gap-2.5">
                              <span className="shrink-0 font-bold" style={{ color: eraTextColor(gen) }}>
                                {m.year}:
                              </span>
                              <span>{m.event}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide" style={{ color: eraTextColor(gen) }}>
                            <Cpu size={14} aria-hidden="true" />
                            <span>Tech</span>
                          </h4>
                          <p className="mt-1 text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                            {(gen.techArtifacts || []).slice(0, 4).join(' · ')}
                          </p>
                        </div>

                        <div>
                          <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide" style={{ color: eraTextColor(gen) }}>
                            <Heart size={14} aria-hidden="true" />
                            <span>Values</span>
                          </h4>
                          <p className="mt-1 text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                            {(gen.coreValues || []).slice(0, 4).join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="genos-elevated p-3.5 space-y-2">
                        <h4 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide" style={{ color: eraTextColor(gen) }}>
                          <Music size={14} aria-hidden="true" />
                          <span>Music &amp; Slang</span>
                        </h4>
                        <p className="text-base leading-snug" style={{ color: 'var(--text-primary)' }}>
                          <strong>Music:</strong> {gen.music}
                        </p>
                        <p className="text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>Slang:</strong>{' '}
                          {(gen.slangLexicon || []).map((s) => `“${s.term}”`).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Boundaries & Accessible Expandable Notes */}
                  <div className="mt-5 border-t pt-4 space-y-2" style={{ borderColor: 'var(--border-color)' }}>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>Ranges:</strong>{' '}
                      {gen.pewRange} | McCrindle: {gen.mccrindleRange}
                    </p>

                    <details className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      <summary
                        className="cursor-pointer font-bold hover:underline"
                        style={{ color: eraTextColor(gen) }}
                      >
                        Slang meanings &amp; boundary notes
                      </summary>
                      <div className="mt-2 space-y-2 rounded-xl border p-3" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}>
                        <p className="text-sm sm:text-base">{gen.boundaryNote}</p>
                        <ul className="space-y-1 text-sm sm:text-base">
                          {(gen.slangLexicon || []).map((s) => (
                            <li key={s.term}>
                              <strong style={{ color: 'var(--text-primary)' }}>{s.term}:</strong> {s.meaning}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. CITED SOURCES & CONTESTED BOUNDARIES NOTE */}
      <section
        aria-labelledby="sources-heading"
        className="genos-surface p-6 sm:p-8 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <h2 id="sources-heading" className="font-display text-2xl font-bold">
              Sources &amp; Why Year Boundaries Differ
            </h2>
          </div>

          <a
            href="https://github.com/MeetAj369/GenOS/issues/new?title=Suggest+a+correction+for+GenOS"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-bold hover:underline"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--accent)',
            }}
          >
            <MessageSquarePlus size={16} aria-hidden="true" />
            <span>Suggest a correction</span>
          </a>
        </div>

        <p className="max-w-3xl text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Researchers often disagree by 1 to 3 years because generational habits shift gradually with major world events and technology. For instance, <strong>Pew Research Center</strong> places Gen Z at <strong>1997–2012</strong>, while <strong>McCrindle</strong> places Gen Z at <strong>1995–2009</strong> and Gen Alpha at <strong>2010–2024</strong>. People born on an edge year are often called “cuspers.”
        </p>

        <ul className="grid gap-3 sm:grid-cols-3 text-sm sm:text-base">
          <li className="genos-elevated p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>Pew Research Center</strong>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Primary benchmark for Greatest, Silent, Boomers (1946–1964), Gen X, Millennials (1981–1996), and Gen Z (1997–2012).
            </p>
            <a
              href="https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-bold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <span>Pew methodology</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </li>

          <li className="genos-elevated p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>McCrindle Research</strong>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Source of the 15-year post-2010 naming convention (Generation Alpha, Beta 2025–2039, Gamma, and Delta).
            </p>
            <a
              href="https://mccrindle.com.au/article/topic/demographics/the-generations-defined/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-bold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <span>McCrindle definitions</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </li>

          <li className="genos-elevated p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>U.S. Census Bureau &amp; Historical Archives</strong>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Demographic Baby Boom baseline (1946–1964) and early 20th-century cohort context (Lost Generation, 1883–1900).
            </p>
            <a
              href="https://www.census.gov/library/stories/2019/12/by-2030-all-baby-boomers-will-be-age-65-or-older.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-bold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              <span>Census reference</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>

      {/* 5. OPTIONAL INTERACTIVE TOOLS (Progressive Exploration Without Clutter) */}
      <section aria-labelledby="tools-heading" className="space-y-4">
        <div>
          <h2 id="tools-heading" className="font-display text-2xl font-bold">
            Interactive Tools
          </h2>
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Want to go deeper? Try these no-login exercises offline or online.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              id: 'dna',
              icon: Dna,
              title: '20-Second Mindset Quiz',
              desc: 'See whether your daily habits match your birth cohort or lean toward another era.',
              cta: 'Take the quiz',
            },
            {
              id: 'council',
              icon: MessagesSquare,
              title: 'Generational Roundtable',
              desc: 'Compare how different generations view career risk, family, and modern technology.',
              cta: 'Open roundtable',
            },
            {
              id: 'translator',
              icon: ArrowLeftRight,
              title: 'Cross-Era Tone Shift',
              desc: 'Adapt one message across eras—from a 1940s note to a concise modern text.',
              cta: 'Try tone shift',
            },
            {
              id: 'stress',
              icon: ShieldAlert,
              title: 'Message Check',
              desc: 'Spot wording in job posts or announcements that might alienate other age groups.',
              cta: 'Check a message',
            },
            {
              id: 'future',
              icon: Rocket,
              title: 'Future 2069 Simulator',
              desc: 'Explore speculative scenarios for Beta (2025–2039), Gamma, and Delta cohorts.',
              cta: 'View speculative lab',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="genos-surface flex flex-col justify-between gap-4 p-5 text-left transition-colors hover:border-[var(--accent)]"
              >
                <div className="space-y-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ backgroundColor: 'var(--btn-bg)' }}>
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{tool.title}</h3>
                  <p className="text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                    {tool.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                  <span>{tool.cta}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
