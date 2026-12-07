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
import ChronoCinema from '../components/ChronoCinema.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';

const EPOCH_META = {
  mostly_historical: {
    id: 'mostly_historical',
    label: 'Mostly historical',
    badgeText: 'MOSTLY HISTORICAL',
    icon: Landmark,
    range: '1883–1927',
    slugs: ['lost', 'greatest'],
  },
  living: {
    id: 'living',
    label: 'Living generations',
    badgeText: 'LIVING GENERATION',
    icon: Users,
    range: '1928–2024',
    slugs: ['silent', 'boomers', 'genx', 'millennials', 'genz', 'alpha'],
  },
  projected: {
    id: 'projected',
    label: 'Projected',
    badgeText: 'PROJECTED · SPECULATIVE',
    icon: Clock,
    range: '2025–2069',
    slugs: ['beta', 'gamma', 'delta'],
  },
};

const QUICK_YEARS = [1938, 1958, 1974, 1990, 2004, 2018, 2026, 2045];

function getEpochInfo(gen) {
  if (!gen) return EPOCH_META.living;
  if (gen.rank <= 2) return EPOCH_META.mostly_historical;
  if (gen.rank <= 8) return EPOCH_META.living;
  return EPOCH_META.projected;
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
  const {
    generations,
    selectedEraSlug,
    selectEraSlug,
    colorByEra,
    toggleColorByEra,
    colorMode,
  } = useGenOs();

  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return { year: '', era: 'genz' };
    const sp = new URLSearchParams(window.location.search);
    const rawYear = sp.get('year');
    const y = rawYear ? Number(rawYear) : NaN;
    const validYear = Number.isInteger(y) && y >= 1883 && y <= 2069 ? String(y) : '';
    const era = sp.get('era') || 'genz';
    return { year: validYear, era };
  }, []);

  const [birthYearInput, setBirthYearInput] = useState(initialParams.year);
  const [lookupResult, setLookupResult] = useState(() =>
    initialParams.year ? lookupLocalGeneration(generations, Number(initialParams.year)) : null
  );
  const [lookupError, setLookupError] = useState('');
  const [scrubYear, setScrubYear] = useState(() =>
    initialParams.year ? Number(initialParams.year) : 1998
  );
  const [epochFilter, setEpochFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const timelineStripRef = useRef(null);

  const scrubMatch = useMemo(
    () => lookupLocalGeneration(generations, scrubYear),
    [generations, scrubYear]
  );

  const runLookup = async (yearVal, scrollToCard = false) => {
    const yr = Number(yearVal);
    setLookupError('');
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      setLookupError('Please enter a whole year between 1883 and 2069.');
      return;
    }
    setScrubYear(yr);
    try {
      const data = await apiRequest(`/api/generations/lookup?year=${yr}`);
      setLookupResult(data);
      if (data.generation?.slug) {
        selectEraSlug(data.generation.slug);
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
        selectEraSlug(targetEra);
        setTimeout(() => {
          document.getElementById(`gen-${targetEra}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else if (lookupResult?.generation?.slug) {
        selectEraSlug(lookupResult.generation.slug);
      }
    }
  }, []);

  const scrollTimelineBy = (dx) => {
    timelineStripRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  const selectTimelineGen = (slug) => {
    selectEraSlug(slug);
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
      ? `Born in ${year}: I belong to ${gen.name} (${gen.startYear}–${gen.endYear}) — see your generation on GenOS`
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
    <div className="min-w-0 space-y-12">
      <div className="sr-only" role="status" aria-live="polite">
        {shareMessage}
      </div>

      {/* 1. HERO PROMISE + TIME REEL + "FIND MY GENERATION" BOX */}
      <section className="min-w-0 space-y-8" aria-labelledby="hero-heading">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-4 lg:col-span-5">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent)',
              }}
            >
              1883–2069 · Past, Living &amp; Future Eras
            </span>
            <h1
              id="hero-heading"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl leading-tight"
            >
              Every Generation From 1883 to 2069
            </h1>
            <p className="max-w-xl text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              A free, plain-English guide to all 11 generations—watch the Time Reel or enter any birth year to explore defining events, tech, music, slang, and core values.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#finder-heading"
                className="genos-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold"
              >
                <Search size={16} aria-hidden="true" />
                <span>Find My Birth Year</span>
              </a>
              <a
                href="#timeline-heading"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              >
                <Clock size={16} aria-hidden="true" />
                <span>Jump to 1883–2069 Timeline</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <ChronoCinema onSelectGeneration={selectTimelineGen} />
          </div>
        </div>

        <section aria-labelledby="finder-heading" className="genos-surface p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 space-y-4 lg:col-span-5">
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
                <div className="min-w-0 flex-1">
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

            <div className="min-w-0 lg:col-span-7" aria-live="polite">
              {!lookupResult ? (
                <div
                  className="genos-elevated flex min-h-[210px] min-w-0 flex-col justify-between gap-4 border border-dashed p-5 sm:p-6"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                      <Calendar size={16} aria-hidden="true" />
                      <span>Enter a birth year to see your generation</span>
                    </div>
                    <p className="max-w-xl text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      Type any year between 1883 and 2069 on the left—or tap a quick year pill—to check which generation it falls into, its exact age span in 2026, Pew &amp; McCrindle boundaries, and major historical context.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Explore 1996 (Millennials)', y: '1996' },
                      { label: 'Explore 2004 (Gen Z)', y: '2004' },
                      { label: 'Preview 2069 (Gen Delta)', y: '2069' },
                    ].map((sample) => (
                      <button
                        key={sample.y}
                        type="button"
                        onClick={() => {
                          setBirthYearInput(sample.y);
                          runLookup(sample.y, false);
                        }}
                        className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold"
                        style={{
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className={`genos-elevated min-w-0 p-5 sm:p-6 ${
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
                      <div className="min-w-0 space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-start gap-3">
                            <EraAvatar slug={gen.slug} color={gen.badgeColor} size="md" />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-sm font-bold text-white"
                                  style={{ backgroundColor: gen.badgeColor }}
                                >
                                  <EpochIcon size={14} aria-hidden="true" />
                                  <span>{epoch.badgeText}</span>
                                </span>
                                <span className="text-sm font-bold" style={{ color: eraTextColor(gen) }}>
                                  {gen.startYear}–{gen.endYear}
                                </span>
                              </div>
                              <h3 className="font-display text-2xl font-bold break-words">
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
                              <span>{copiedKey === 'finder' ? 'Link Copied' : 'Share my generation'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => selectTimelineGen(gen.slug)}
                              className="genos-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
                            >
                              <span>Details</span>
                              <ArrowDown size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <p className="text-base leading-relaxed break-words" style={{ color: 'var(--text-primary)' }}>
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
                          <p className="break-words">
                            <strong style={{ color: 'var(--text-primary)' }}>
                              Born {lookupResult.birthYear} ({lookupResult.ageRelation}):
                            </strong>{' '}
                            {lookupResult.divergenceNote}
                          </p>
                          <p className="mt-1 text-sm break-words">
                            <strong style={{ color: 'var(--text-primary)' }}>Sources:</strong>{' '}
                            Pew: {gen.pewRange} · McCrindle: {gen.mccrindleRange}
                          </p>
                        </div>

                        {gen.isSpeculative && (
                          <p
                            className="flex items-start gap-2 rounded-xl border border-dashed p-3 text-sm sm:text-base font-medium"
                            style={{
                              borderColor: eraTextColor(gen),
                              color: 'var(--text-primary)',
                              backgroundColor: 'var(--bg-surface)',
                            }}
                          >
                            <AlertTriangle size={17} className="mt-1 shrink-0" style={{ color: eraTextColor(gen) }} aria-hidden="true" />
                            <span className="break-words">
                              <strong>Speculative forecast:</strong>{' '}
                              {gen.slug === 'beta'
                                ? 'Generation Beta births began in 2025. Later tech, work, and cultural traits through 2039 are projected scenarios.'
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

      {/* 2. SINGLE TIMELINE NAVIGATOR + COLOR BY ERA SWITCH */}
      <section aria-labelledby="timeline-heading" className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h2 id="timeline-heading" className="font-display text-2xl font-bold">
              Timeline: 1883 to 2069
            </h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Swipe or tap any generation below. Icons and borders distinguish cohorts alongside colors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={colorByEra}
              onClick={toggleColorByEra}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold"
              style={{
                borderColor: colorByEra ? 'var(--btn-bg)' : 'var(--border-color)',
                backgroundColor: colorByEra ? 'var(--btn-bg)' : 'var(--bg-surface)',
                color: colorByEra ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              <span>Color by era: {colorByEra ? 'On' : 'Off'}</span>
            </button>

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
        </div>

        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Landmark size={15} aria-hidden="true" />
            <span>Mostly historical (1883–1927) · Solid card</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-1"
            style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Users size={15} aria-hidden="true" />
            <span>Living generations (1928–2024) · Highlighted</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-1"
            style={{ borderColor: 'var(--text-muted)', backgroundColor: 'var(--bg-surface)' }}
          >
            <Clock size={15} aria-hidden="true" />
            <span>Projected (2025–2069) · Dashed border</span>
          </span>
        </div>

        <div className="relative min-w-0">
          <div
            ref={timelineStripRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 pr-8 pt-1"
            role="region"
            aria-label="Horizontal generations timeline"
          >
            {generations.map((gen) => {
              const isSelected = selectedEraSlug === gen.slug;
              const epoch = getEpochInfo(gen);
              const EpochIcon = epoch.icon;
              return (
                <button
                  key={gen.slug}
                  type="button"
                  onClick={() => selectTimelineGen(gen.slug)}
                  aria-pressed={isSelected}
                  className={`snap-start min-w-[178px] shrink-0 rounded-2xl p-3.5 text-left transition-colors ${
                    gen.isSpeculative ? 'border-2 border-dashed' : 'border-2'
                  }`}
                  style={{
                    borderColor: isSelected ? gen.badgeColor : 'var(--border-color)',
                    backgroundColor: isSelected ? gen.badgeColor : 'var(--bg-surface)',
                    color: isSelected ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <EpochIcon size={14} aria-hidden="true" />
                    <span>{epoch.label}</span>
                  </div>
                  <p className="mt-1 font-display text-base font-bold leading-snug">
                    {gen.shortName}
                  </p>
                  <p
                    className="mt-0.5 text-sm font-bold"
                    style={{ color: isSelected ? '#ffffff' : eraTextColor(gen) }}
                  >
                    {gen.startYear}–{gen.endYear}
                  </p>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-3 w-10"
            style={{
              background: 'linear-gradient(to left, var(--bg-canvas), transparent)',
            }}
          />
        </div>

        <figure className="genos-surface overflow-hidden p-3 sm:p-4">
          <img
            src="./timeline-spectrum.webp"
            alt="186-year visual spectrum comparing Mostly historical eras (1883 to 1927), Living generations (1928 to 2024), and Projected generations (2025 to 2069)"
            width={1200}
            height={160}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full rounded-xl object-cover"
          />
          <figcaption className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Generational timeline spectrum from 1883 (Lost Generation) across six living generations (1928–2024) to projected cohorts up to 2069.
          </figcaption>
        </figure>

        {/* Interactive Year-by-Year Scrubber (1883-2069) */}
        {scrubMatch?.generation && (
          <div className="genos-surface min-w-0 space-y-4 p-4 sm:p-5" aria-label="Year-by-year generational scrubber">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-md px-2.5 py-0.5 font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: scrubMatch.generation.badgeColor }}
                  >
                    Year {scrubYear}
                  </span>
                  <h3 className="font-display text-lg font-bold">
                    {scrubMatch.generation.name} ({scrubMatch.generation.startYear}–{scrubMatch.generation.endYear})
                  </h3>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {scrubMatch.ageRelation} · {scrubMatch.divergenceNote}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBirthYearInput(String(scrubYear));
                    runLookup(String(scrubYear), false);
                  }}
                  className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Load {scrubYear} in Finder
                </button>
                <button
                  type="button"
                  onClick={() => selectTimelineGen(scrubMatch.generation.slug)}
                  className="genos-btn-primary min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold"
                >
                  Open Full Card
                </button>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setScrubYear((y) => Math.max(1883, y - 1))}
                disabled={scrubYear <= 1883}
                aria-label="Previous year"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-bold disabled:opacity-40"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <label htmlFor="year-scrubber-range" className="sr-only">
                  Scrub across birth years from 1883 to 2069
                </label>
                <input
                  id="year-scrubber-range"
                  type="range"
                  min={1883}
                  max={2069}
                  value={scrubYear}
                  onChange={(e) => setScrubYear(Number(e.target.value))}
                  className="w-full cursor-pointer accent-indigo-600"
                />
              </div>
              <button
                type="button"
                onClick={() => setScrubYear((y) => Math.min(2069, y + 1))}
                disabled={scrubYear >= 2069}
                aria-label="Next year"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-bold disabled:opacity-40"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
              <div className="genos-elevated min-w-0 p-3">
                <span className="block text-xs font-bold uppercase tracking-wider" style={{ color: eraTextColor(scrubMatch.generation) }}>
                  Key Milestone
                </span>
                <p className="mt-1 break-words font-medium" style={{ color: 'var(--text-primary)' }}>
                  {(() => {
                    const list = scrubMatch.generation.historicalMilestones || [];
                    if (!list.length) return scrubMatch.generation.tagline;
                    const targetAgeYear = scrubYear + 18;
                    const closest = list.reduce((best, item) =>
                      Math.abs(item.year - targetAgeYear) < Math.abs(best.year - targetAgeYear) ? item : best
                    );
                    return `${closest.year}: ${closest.event}`;
                  })()}
                </p>
              </div>
              <div className="genos-elevated min-w-0 p-3">
                <span className="block text-xs font-bold uppercase tracking-wider" style={{ color: eraTextColor(scrubMatch.generation) }}>
                  Key Technology
                </span>
                <p className="mt-1 break-words font-medium" style={{ color: 'var(--text-primary)' }}>
                  {scrubMatch.generation.techArtifacts?.slice(0, 3).join(' · ') ||
                    scrubMatch.generation.communicationMedium ||
                    scrubMatch.generation.eraDescriptor}
                </p>
              </div>
              <div className="genos-elevated min-w-0 p-3">
                <span className="block text-xs font-bold uppercase tracking-wider" style={{ color: eraTextColor(scrubMatch.generation) }}>
                  Culture &amp; Music
                </span>
                <p className="mt-1 break-words font-medium" style={{ color: 'var(--text-primary)' }}>
                  {scrubMatch.generation.music || scrubMatch.generation.communicationMedium}
                  {scrubMatch.generation.slangLexicon?.[0]?.term
                    ? ` · Slang: "${scrubMatch.generation.slangLexicon[0].term}"`
                    : ''}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. ALL 11 GENERATION CARDS */}
      <section aria-labelledby="cards-heading" className="min-w-0 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 space-y-1">
            <h2 id="cards-heading" className="font-display text-2xl font-bold sm:text-3xl">
              Explore All 11 Generations
            </h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Each card covers years, defining events, technology, music &amp; slang, and core values.
            </p>
          </div>

          <div className="relative w-full min-w-0 sm:w-72">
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
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by era category">
          {[
            { id: 'all', label: `All 11 (${generations.length})` },
            { id: 'mostly_historical', label: 'Mostly historical (1883–1927)' },
            { id: 'living', label: 'Living generations (1928–2024)' },
            { id: 'projected', label: 'Projected (2025–2069)' },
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

        {(epochFilter === 'all' || epochFilter === 'projected') && (
          <aside
            aria-label="Important note on speculative predictions up to 2069"
            className="genos-elevated flex items-start gap-3 border-dashed p-4 text-base"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <AlertTriangle size={20} className="mt-1 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                Note on Future Predictions (2025–2069)
              </p>
              <p className="text-sm sm:text-base break-words" style={{ color: 'var(--text-muted)' }}>
                Generation Beta births started in 2025. Later Beta decades, Generation Gamma (2040–2054), and Generation Delta (2055–2069) are clearly labeled <strong>Projected · Speculative</strong>—educated forecasts based on demographic trend research, not recorded history.
              </p>
            </div>
          </aside>
        )}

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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleGenerations.map((gen) => {
              const epoch = getEpochInfo(gen);
              const EpochIcon = epoch.icon;
              const isSelected = selectedEraSlug === gen.slug;

              return (
                <article
                  key={gen.slug}
                  id={`gen-${gen.slug}`}
                  className={`genos-surface scroll-mt-24 flex min-w-0 w-full flex-col justify-between p-5 sm:p-7 ${
                    gen.isSpeculative ? 'border-2 border-dashed' : 'border'
                  }`}
                  style={{
                    borderTopWidth: '6px',
                    borderTopStyle: 'solid',
                    borderTopColor: gen.badgeColor,
                    boxShadow: isSelected ? `0 0 0 2px ${gen.badgeColor}` : undefined,
                  }}
                >
                  <div className="min-w-0 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <EraAvatar slug={gen.slug} color={gen.badgeColor} size="md" />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-sm font-bold text-white"
                              style={{ backgroundColor: gen.badgeColor }}
                            >
                              <EpochIcon size={13} aria-hidden="true" />
                              <span>{epoch.badgeText}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-sm font-bold" style={{ color: eraTextColor(gen) }}>
                              <Calendar size={14} aria-hidden="true" />
                              <span>{gen.startYear}–{gen.endYear}</span>
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-bold sm:text-2xl break-words">
                            {gen.name}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleShare({ key: gen.slug, gen })}
                        aria-label={`Share ${gen.name}`}
                        className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg border px-3 py-1.5 text-sm font-bold"
                        style={{
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {copiedKey === gen.slug ? (
                          <Check size={15} aria-hidden="true" />
                        ) : (
                          <Share2 size={15} aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <p className="text-base leading-relaxed break-words" style={{ color: 'var(--text-primary)' }}>
                      {gen.tagline}
                    </p>

                    <div className="min-w-0 space-y-4">
                      <div>
                        <h4 className="text-base font-bold" style={{ color: eraTextColor(gen) }}>
                          Defining Events
                        </h4>
                        <ul className="mt-1.5 space-y-1.5 text-base leading-snug" style={{ color: 'var(--text-muted)' }}>
                          {(gen.historicalMilestones || []).slice(0, 3).map((m) => (
                            <li key={m.year} className="flex gap-2.5">
                              <span className="shrink-0 font-bold" style={{ color: eraTextColor(gen) }}>
                                {m.year}:
                              </span>
                              <span className="min-w-0 flex-1 break-words">{m.event}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="min-w-0">
                          <h4 className="flex items-center gap-1.5 text-base font-bold" style={{ color: eraTextColor(gen) }}>
                            <Cpu size={15} aria-hidden="true" />
                            <span>Tech &amp; Channels</span>
                          </h4>
                          <p className="mt-1 text-base leading-snug break-words" style={{ color: 'var(--text-muted)' }}>
                            {(gen.techArtifacts || []).slice(0, 4).join(' · ')}
                          </p>
                          <p className="mt-1 text-sm leading-snug break-words" style={{ color: 'var(--text-muted)' }}>
                            {gen.communicationMedium}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <h4 className="flex items-center gap-1.5 text-base font-bold" style={{ color: eraTextColor(gen) }}>
                            <Heart size={15} aria-hidden="true" />
                            <span>Values</span>
                          </h4>
                          <p className="mt-1 text-base leading-snug break-words" style={{ color: 'var(--text-muted)' }}>
                            {(gen.coreValues || []).slice(0, 4).join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="genos-elevated p-3.5 space-y-2">
                        <h4 className="flex items-center gap-1.5 text-base font-bold" style={{ color: eraTextColor(gen) }}>
                          <Music size={15} aria-hidden="true" />
                          <span>Music &amp; Slang</span>
                        </h4>
                        <p className="text-base leading-snug break-words" style={{ color: 'var(--text-primary)' }}>
                          <strong>Music:</strong> {gen.music}
                        </p>
                        <p className="text-base leading-snug break-words" style={{ color: 'var(--text-muted)' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>Slang:</strong>{' '}
                          {(gen.slangLexicon || []).map((s) => `“${s.term}”`).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t pt-4 space-y-2" style={{ borderColor: 'var(--border-color)' }}>
                    <p className="text-sm font-medium break-words" style={{ color: 'var(--text-muted)' }}>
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
                        <p className="text-sm sm:text-base break-words">{gen.boundaryNote}</p>
                        <ul className="space-y-1 text-sm sm:text-base">
                          {(gen.slangLexicon || []).map((s) => (
                            <li key={s.term} className="break-words">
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

      {/* 4. ABOUT, CITED SOURCES & CONTESTED BOUNDARIES NOTE */}
      <section
        id="about"
        aria-labelledby="sources-heading"
        className="genos-surface scroll-mt-24 p-5 sm:p-8 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen size={20} style={{ color: 'var(--accent)' }} className="shrink-0" aria-hidden="true" />
            <h2 id="sources-heading" className="font-display text-2xl font-bold break-words">
              About &amp; Sources: Why Year Boundaries Differ
            </h2>
          </div>

          <a
            href="https://github.com/MeetAj369/GenOS/issues/new?title=Suggest+a+correction+for+GenOS"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-bold hover:underline"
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
          Researchers often disagree by 1 to 3 years because generational habits shift gradually with world events and technology. For example, <strong>Pew Research Center</strong> places Gen Z at <strong>1997–2012</strong>, while <strong>McCrindle</strong> places Gen Z at <strong>1995–2009</strong> and Gen Alpha at <strong>2010–2024</strong>. People born on an edge year are often called “cuspers.”
        </p>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm sm:text-base">
          <li className="genos-elevated min-w-0 p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>Pew Research Center</strong>
            <p className="text-sm break-words" style={{ color: 'var(--text-muted)' }}>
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
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </li>

          <li className="genos-elevated min-w-0 p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>McCrindle Research</strong>
            <p className="text-sm break-words" style={{ color: 'var(--text-muted)' }}>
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
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </li>

          <li className="genos-elevated min-w-0 p-4 space-y-1">
            <strong style={{ color: 'var(--text-primary)' }}>U.S. Census Bureau &amp; Historical Archives</strong>
            <p className="text-sm break-words" style={{ color: 'var(--text-muted)' }}>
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
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>

      {/* 5. INTERACTIVE LAB (Balanced 6-card Bento grid) */}
      <section aria-labelledby="tools-heading" className="min-w-0 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Interactive Lab
            </span>
            <h2 id="tools-heading" className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Explore Beyond the Timeline
            </h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Test your generational mindset, compare viewpoints across eras, adapt messages, or model horizons up to 2069.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              id: 'dna',
              icon: Dna,
              badge: '5 Quick Steps',
              accent: '#6366f1',
              title: '20-Second Quiz',
              desc: 'See whether your daily habits match your birth cohort or lean toward another era.',
              cta: 'Open 20-Second Quiz',
            },
            {
              id: 'council',
              icon: MessagesSquare,
              badge: 'Multi-Era View',
              accent: '#136f67',
              title: 'Roundtable',
              desc: 'Compare how different generations view career risk, family, and modern technology.',
              cta: 'Open Roundtable',
            },
            {
              id: 'translator',
              icon: ArrowLeftRight,
              badge: '11 Era Voices',
              accent: '#b84a00',
              title: 'Tone Shift',
              desc: 'Adapt one message across eras—from a 1940s letter to a crisp Gen Z note.',
              cta: 'Open Tone Shift',
            },
            {
              id: 'stress',
              icon: ShieldAlert,
              badge: 'Audience Fit',
              accent: '#1d5fa3',
              title: 'Message Check',
              desc: 'Spot wording in job posts or announcements that might alienate other age groups.',
              cta: 'Open Message Check',
            },
            {
              id: 'future',
              icon: Rocket,
              badge: '2025–2069',
              accent: '#be185d',
              title: 'Future 2069',
              desc: 'Explore speculative scenarios for Beta (2025–2039), Gamma, and Delta cohorts.',
              cta: 'Open Future 2069',
            },
            {
              id: 'restart',
              icon: Landmark,
              badge: '1883 → 2069',
              accent: '#7e22ce',
              title: 'Restart Historical Tour',
              desc: 'Jump cleanly back to 1883 Lost Generation and travel step-by-step across all 11 eras.',
              cta: 'Start from 1883',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <SpotlightCard
                key={tool.id}
                accentColor={tool.accent}
                onClick={() =>
                  tool.id === 'restart'
                    ? selectTimelineGen('lost')
                    : onNavigate(tool.id)
                }
                className="p-5"
              >
                <div className="flex h-full min-w-0 flex-col justify-between gap-4">
                  <div className="min-w-0 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: tool.accent }}
                      >
                        <Icon size={18} aria-hidden="true" />
                      </div>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold break-words">{tool.title}</h3>
                    <p className="text-sm sm:text-base leading-snug break-words" style={{ color: 'var(--text-muted)' }}>
                      {tool.desc}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-bold"
                    style={{ color: colorMode === 'dark' ? 'var(--accent)' : tool.accent }}
                  >
                    <span>{tool.cta}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
