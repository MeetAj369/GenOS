import { DNA_QUESTIONS } from '../data/dnaQuestions.js';

const DIMENSIONS = [
  'digitalNative',
  'institutionalTrust',
  'collectivism',
  'aiReadiness',
  'mediaVelocity',
  'autonomyDrive',
];

/**
 * Evaluates cusp status using both Pew Research Center & McCrindle boundary zones.
 */
export function analyzeBirthYearCusp(birthYear, generations) {
  const sorted = [...generations].sort((a, b) => a.rank - b.rank);
  const primary =
    sorted.find((g) => birthYear >= g.startYear && birthYear <= g.endYear) ||
    (birthYear < 1883 ? sorted[0] : sorted[sorted.length - 1]);

  // Any year within 2 years of an era start/end OR where Pew & McCrindle diverge counts as cusp
  const neighbors = new Set([primary.name]);
  const isEdge =
    Math.abs(birthYear - primary.startYear) <= 2 ||
    Math.abs(birthYear - primary.endYear) <= 2;

  const idx = sorted.findIndex((g) => g.slug === primary.slug);
  if (birthYear - primary.startYear <= 2 && idx > 0) {
    neighbors.add(sorted[idx - 1].name);
  }
  if (primary.endYear - birthYear <= 2 && idx < sorted.length - 1) {
    neighbors.add(sorted[idx + 1].name);
  }

  // Notable Pew vs McCrindle divergence bands: 1925-1927, 1980, 1995-1996, 2010-2012
  const divergenceYear =
    (birthYear >= 1925 && birthYear <= 1927) ||
    birthYear === 1980 ||
    (birthYear >= 1995 && birthYear <= 1996) ||
    (birthYear >= 2010 && birthYear <= 2012);

  if (divergenceYear && idx > 0 && idx < sorted.length - 1) {
    if (birthYear >= 2010 && birthYear <= 2012) neighbors.add('Generation Alpha');
    if (birthYear >= 1995 && birthYear <= 1996) neighbors.add('Generation Z');
    if (birthYear === 1980) neighbors.add('Millennials (Gen Y)');
    if (birthYear >= 1925 && birthYear <= 1927) neighbors.add('Silent Generation');
  }

  const cuspStatus = isEdge || divergenceYear ? 'cusper' : 'core';

  return {
    primary,
    cuspStatus,
    cuspNeighbors: Array.from(neighbors),
    divergenceNote: divergenceYear
      ? `Birth year ${birthYear} sits directly in a Pew vs. McCrindle classification overlap!`
      : isEdge
      ? `Birth year ${birthYear} falls within 2 years of a generational transition boundary.`
      : `Birth year ${birthYear} sits squarely inside the ${primary.name} core cohort.`,
  };
}

/**
 * Computes a user's 6D behavioral vector and softmax-like similarity distribution across all 11 generations.
 */
export function computeBehavioralDna(birthYear, answersMap, generations) {
  const totals = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));
  let answeredCount = 0;

  for (const question of DNA_QUESTIONS) {
    const selectedId = answersMap?.[question.id];
    const opt = question.options.find((o) => o.id === selectedId) || question.options[1];
    for (const dim of DIMENSIONS) {
      totals[dim] += opt.vector[dim];
    }
    answeredCount += 1;
  }

  const behavioralScores = Object.fromEntries(
    DIMENSIONS.map((d) => [d, Math.round(totals[d] / Math.max(answeredCount, 1))])
  );

  // Compute inverse-distance affinity scores against all 11 generations
  const scored = generations.map((gen) => {
    const vec = gen.behavioralVector || {};
    let sqDist = 0;
    for (const dim of DIMENSIONS) {
      const diff = (behavioralScores[dim] ?? 50) - (vec[dim] ?? 50);
      sqDist += diff * diff;
    }
    const rmse = Math.sqrt(sqDist / DIMENSIONS.length);
    // Exponential kernel converts trait proximity into sharp relative affinity weights
    const rawAffinity = Math.exp(-rmse / 15.5);
    return { gen, rawAffinity, rmse };
  });

  const sumAffinity = scored.reduce((s, item) => s + item.rawAffinity, 0) || 1;
  const sortedBreakdown = scored
    .map((item) => ({
      generationSlug: item.gen.slug,
      name: item.gen.name,
      shortName: item.gen.shortName,
      percentage: Math.round((item.rawAffinity / sumAffinity) * 100),
      color: item.gen.badgeColor,
      midYear: Math.round((item.gen.startYear + item.gen.endYear) / 2),
    }))
    .sort((a, b) => b.percentage - a.percentage);

  // Keep top 4 for crisp chart display while normalizing top 4 or keeping full sum accurate
  const top4 = sortedBreakdown.slice(0, 4);
  const topSum = top4.reduce((acc, g) => acc + g.percentage, 0) || 1;
  const normalizedTop4 = top4.map((item, index) => ({
    ...item,
    percentage:
      index === top4.length - 1
        ? 100 - top4.slice(0, -1).reduce((s, x) => s + Math.round((x.percentage / topSum) * 100), 0)
        : Math.round((item.percentage / topSum) * 100),
  }));

  const cuspInfo = analyzeBirthYearCusp(birthYear, generations);
  const dominant = sortedBreakdown[0];
  const primaryMid = Math.round((cuspInfo.primary.startYear + cuspInfo.primary.endYear) / 2);
  const eraDriftYears = dominant.midYear - primaryMid;

  const archetypeTitle = pickArchetypeTitle(behavioralScores, cuspInfo.cuspStatus);

  return {
    birthYear,
    chronologicalSlug: cuspInfo.primary.slug,
    chronologicalName: cuspInfo.primary.name,
    dominantBehavioralSlug: dominant.generationSlug,
    dominantBehavioralName: dominant.name,
    cuspStatus: cuspInfo.cuspStatus,
    cuspNeighbors: cuspInfo.cuspNeighbors,
    eraDriftYears,
    archetypeTitle,
    behavioralScores,
    dnaBreakdown: normalizedTop4,
    fullSpectrum: sortedBreakdown,
    divergenceNote: cuspInfo.divergenceNote,
  };
}

function pickArchetypeTitle(scores, cuspStatus) {
  if (scores.aiReadiness >= 88 && scores.collectivism >= 72) return 'Future-Forward Systems Co-Steward';
  if (scores.aiReadiness >= 85 && scores.mediaVelocity >= 82) return 'High-Velocity AI Catalyst';
  if (scores.autonomyDrive >= 80 && scores.institutionalTrust <= 45) return 'Pragmatic Independent Architect';
  if (scores.institutionalTrust >= 72 && scores.collectivism >= 72) return 'Civic & Community Anchor';
  if (cuspStatus === 'cusper') return 'Cross-Era Cultural Translator';
  return 'Adaptive Multi-Era Synthesizer';
}
