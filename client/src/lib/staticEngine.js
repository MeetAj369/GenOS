import { GENERATIONS_SEED } from '../data/generationsSeed.js';
import { DNA_QUESTIONS } from '../data/dnaQuestions.js';

const STORAGE_KEYS = {
  debates: 'genos_static_debates_v1',
  dna: 'genos_static_dna_v1',
  stress: 'genos_static_stress_v1',
  scenarios: 'genos_static_scenarios_v1',
  user: 'genos_static_user_v1',
};

const DIMENSIONS = [
  'digitalNative',
  'institutionalTrust',
  'collectivism',
  'aiReadiness',
  'mediaVelocity',
  'autonomyDrive',
];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

const INITIAL_DEBATES = [
  {
    _id: 'seed-debate-1',
    topic: 'Should an early-career builder choose a stable institution or join a small AI startup?',
    category: 'Career & Risk',
    participants: ['greatest', 'genx', 'genz', 'beta'],
    responses: [
      {
        generationSlug: 'greatest',
        generationName: 'Greatest Generation',
        rank: 2,
        badgeColor: '#e87722',
        years: '1901–1927',
        stance: 'Earn mastery & safety first',
        argument:
          'When you have seen breadlines, you do not gamble lightly with steady pay. Join an organization that endures, learn a real craft shoulder-to-shoulder, and build a reserve before taking risks.',
        eraQuote: 'Steady hands build the foundation before the roof goes up.',
        keyPriority: 'Long-term stability & craftsmanship',
      },
      {
        generationSlug: 'genx',
        generationName: 'Generation X',
        rank: 5,
        badgeColor: '#2aa298',
        years: '1965–1980',
        stance: 'Trust skills, not logos',
        argument:
          'Big institutions lay people off on a Tuesday anyway. Pick whichever place gives you real ownership, zero micromanagement, and portable skills—then keep your resume sharp.',
        eraQuote: 'No company loves you back; own your skillset.',
        keyPriority: 'Autonomy & skill portability',
      },
      {
        generationSlug: 'genz',
        generationName: 'Generation Z',
        rank: 7,
        badgeColor: '#6f67c4',
        years: '1997–2012',
        stance: 'High-learning startup wins',
        argument:
          'At 22, playing it too safe is actually the riskiest move. A small AI team lets you ship real features in week one, learn directly from founders, and build visible proof online.',
        eraQuote: 'Optimize for learning velocity, not a shiny badge.',
        keyPriority: 'Speed, transparency & upside',
      },
      {
        generationSlug: 'beta',
        generationName: 'Generation Beta',
        rank: 9,
        badgeColor: '#d93870',
        years: '2025–2039',
        stance: 'Orchestrate your own pod',
        argument:
          'The line between a 3-person startup and a legacy institution has already blurred. Choose the path where humans retain ethical judgment and domain taste over automated pipelines.',
        eraQuote: 'Scale comes from taste and trust, not headcount.',
        keyPriority: 'Human judgment & AI leverage',
      },
    ],
    synthesis: {
      consensus: 'All four eras agree that blindly trusting an employer’s promise without building personal skill equity is fragile.',
      clashPoints: 'Greatest Gen prioritizes institutional safety nets, while Gen Z and Gen Beta treat rapid autonomy and iteration speed as the true safety net.',
      bridgeRecommendation: 'Spend 12–18 months mastering foundational execution, or join a lean startup with clear mentorship and 6 months of personal runway.',
    },
    aiMode: 'static-era-engine',
    upvotes: 24,
    authorName: 'GenOS Editorial',
  },
];

const INITIAL_DNA = [
  {
    _id: 'seed-dna-1',
    displayName: 'Maya (Zillennial Cusp)',
    birthYear: 1996,
    chronologicalSlug: 'millennials',
    chronologicalName: 'Millennials (Gen Y)',
    dominantBehavioralSlug: 'genz',
    dominantBehavioralName: 'Generation Z',
    cuspStatus: 'cusper',
    eraDriftYears: 5,
    archetypeTitle: 'High-Velocity Bridge Builder',
    aiSummary: 'Born on the 1996 Pew/McCrindle boundary, Maya blends Millennial mission focus with Gen Z speed.',
    dnaBreakdown: [
      { generationSlug: 'genz', name: 'Generation Z', shortName: 'Gen Z', percentage: 41, color: '#6f67c4' },
      { generationSlug: 'millennials', name: 'Millennials (Gen Y)', shortName: 'Millennials', percentage: 36, color: '#3b82c4' },
      { generationSlug: 'alpha', name: 'Generation Alpha', shortName: 'Gen Alpha', percentage: 13, color: '#9c52b5' },
      { generationSlug: 'genx', name: 'Generation X', shortName: 'Gen X', percentage: 10, color: '#2aa298' },
    ],
    behavioralScores: { digitalNative: 91, institutionalTrust: 37, collectivism: 65, aiReadiness: 88, mediaVelocity: 89, autonomyDrive: 81 },
  },
];

const INITIAL_STRESS = [
  {
    _id: 'seed-stress-1',
    title: 'Sample: Senior Full-Stack Role Pitch',
    category: 'job_posting',
    inputText: 'We are a fast-paced family looking for a rockstar 10x ninja developer to hustle hard, crush deadlines in-office 5 days a week, and wear many hats! Competitive salary based on experience.',
    targetGenerations: ['boomers', 'genx', 'millennials', 'genz'],
    overallHarmonyScore: 44,
    cohortScores: [
      { generationSlug: 'boomers', name: 'Baby Boomers', color: '#69a737', resonanceScore: 58, sentiment: 'Mixed', frictionFlags: ['"Ninja / rockstar" feels informal for senior leadership roles'], resonanceDrivers: ['Appreciates 5-day collaboration'], suggestedEdit: 'Use "Lead Architect" and highlight mentoring impact.' },
      { generationSlug: 'genx', name: 'Generation X', color: '#2aa298', resonanceScore: 39, sentiment: 'Friction Alert', frictionFlags: ['"Family + hustle hard" signals blurred boundaries'], resonanceDrivers: ['High autonomy appeals if real'], suggestedEdit: 'State clear deliverables and hybrid autonomy.' },
      { generationSlug: 'millennials', name: 'Millennials (Gen Y)', color: '#3b82c4', resonanceScore: 42, sentiment: 'Friction Alert', frictionFlags: ['Missing mission & salary transparency'], resonanceDrivers: ['Cross-functional impact'], suggestedEdit: 'Lead with mission and explicit pay range.' },
      { generationSlug: 'genz', name: 'Generation Z', color: '#6f67c4', resonanceScore: 36, sentiment: 'Friction Alert', frictionFlags: ['"Competitive salary" without numbers hurts trust'], resonanceDrivers: ['Fast execution pace'], suggestedEdit: 'Publish exact salary range and tech stack upfront.' },
    ],
    unifiedRewrite: 'Lead Full-Stack Engineer ($140k–$170k + equity · Hybrid 2–3 days/wk). Join a focused engineering team building sustainable energy analytics with high autonomy, transparent growth, and measurable outcomes.',
  },
];

const INITIAL_SCENARIOS = [
  {
    _id: 'seed-scen-1',
    targetGeneration: 'beta',
    targetName: 'Generation Beta',
    yearWindow: '2025–2039',
    sliders: { aiAutonomy: 82, spatialComputing: 65, longevityWorkweek: 55, climateUrbanShift: 70 },
    title: 'Ambient AI Childhood & Co-Steward Classrooms',
    headline: 'By 2036, 11-year-old Gen Beta students treat personalized AI tutors as ordinary as calculators—while verified human craftsmanship surges in value.',
    educationOutlook: 'Project studios blend multimodal AI tutors with hands-on maker labs, ethics debates, and outdoor fieldwork.',
    careerLandscape: 'Entry-level grunt work shrinks, turning youth early into systems orchestrators, robotics maintainers, and provenance auditors.',
    socialNorms: 'Social prestige shifts toward unprompted human art, live acoustic gatherings, and verified friendships.',
    dailyInterface: 'Zero-clutter voice-and-glance ambient interfaces replace endless notification feeds.',
    riskWatchouts: ['Over-reliance on synthetic companionship', 'Unequal access to verified tutoring compute'],
    emergingRoles: ['AI Provenance Auditor', 'Bioregional Microgrid Steward', 'Human-Robot Choreographer'],
    upvotes: 19,
  },
];

function analyzeBirthYear(year) {
  const primary =
    GENERATIONS_SEED.find((g) => year >= g.startYear && year <= g.endYear) ||
    (year < 1883 ? GENERATIONS_SEED[0] : GENERATIONS_SEED[GENERATIONS_SEED.length - 1]);

  const idx = GENERATIONS_SEED.findIndex((g) => g.slug === primary.slug);
  const neighbors = new Set([primary.name]);
  const isEdge = Math.abs(year - primary.startYear) <= 2 || Math.abs(year - primary.endYear) <= 2;
  if (year - primary.startYear <= 2 && idx > 0) neighbors.add(GENERATIONS_SEED[idx - 1].name);
  if (primary.endYear - year <= 2 && idx < GENERATIONS_SEED.length - 1) neighbors.add(GENERATIONS_SEED[idx + 1].name);

  const div =
    (year >= 1925 && year <= 1927) ||
    year === 1980 ||
    (year >= 1995 && year <= 1996) ||
    (year >= 2010 && year <= 2012);

  return {
    birthYear: year,
    ageRelation: year <= 2026 ? `Age ${2026 - year} in 2026` : `Born ${year - 2026} years from 2026`,
    generation: primary,
    cuspStatus: isEdge || div ? 'cusper' : 'core',
    cuspNeighbors: Array.from(neighbors),
    divergenceNote: div
      ? `Birth year ${year} sits directly in a Pew Research vs. McCrindle classification overlap!`
      : isEdge
      ? `Birth year ${year} falls within 2 years of a generational transition boundary.`
      : `Birth year ${year} sits squarely inside the ${primary.name} core cohort.`,
  };
}

export async function handleStaticRequest(path, { method = 'GET', body } = {}) {
  const url = new URL(path, 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/api/generations') {
    return { generations: GENERATIONS_SEED };
  }

  if (pathname === '/api/generations/lookup') {
    const yr = Number(url.searchParams.get('year'));
    if (!Number.isInteger(yr) || yr < 1883 || yr > 2069) {
      throw new Error('Please provide a valid birth year between 1883 and 2069.');
    }
    return analyzeBirthYear(yr);
  }

  if (pathname === '/api/generations/search') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    if (!q) return { query: '', results: GENERATIONS_SEED.map((g) => ({ generation: g, similarity: 1 })) };
    const tokens = q.split(/\s+/).filter(Boolean);
    const results = GENERATIONS_SEED.map((g) => {
      const hay = [
        g.name,
        g.tagline,
        g.eraDescriptor,
        ...g.coreValues,
        ...g.techArtifacts,
        ...g.slangLexicon.map((s) => `${s.term} ${s.meaning}`),
      ]
        .join(' ')
        .toLowerCase();
      const hits = tokens.filter((t) => hay.includes(t)).length;
      return { generation: g, similarity: Number(Math.min(0.98, 0.22 + (hits / Math.max(tokens.length, 1)) * 0.72).toFixed(2)) };
    }).sort((a, b) => b.similarity - a.similarity);
    return { query: q, results };
  }

  if (pathname === '/api/system/status') {
    return {
      service: 'GenOS Standalone Client',
      version: '1.0.0',
      database: {
        mode: 'browser-vault',
        dbName: 'localStorage',
        connected: true,
        note: 'Running in GitHub Pages Standalone Mode (browser persistence). Connect a Render/Railway Express API via VITE_API_URL for cloud MongoDB Atlas.',
      },
      ai: {
        mode: 'era-engine',
        label: 'GenOS Client Smart Era Engine',
        live: false,
      },
      collections: {
        generations: GENERATIONS_SEED.length,
        debates: readStore(STORAGE_KEYS.debates, INITIAL_DEBATES).length,
        dnaProfiles: readStore(STORAGE_KEYS.dna, INITIAL_DNA).length,
        stressTests: readStore(STORAGE_KEYS.stress, INITIAL_STRESS).length,
        scenarios: readStore(STORAGE_KEYS.scenarios, INITIAL_SCENARIOS).length,
      },
    };
  }

  if (pathname === '/api/debates' && method === 'GET') {
    return { debates: readStore(STORAGE_KEYS.debates, INITIAL_DEBATES) };
  }

  if (pathname.startsWith('/api/debates/') && pathname.endsWith('/upvote') && method === 'POST') {
    const id = pathname.split('/')[3];
    const list = readStore(STORAGE_KEYS.debates, INITIAL_DEBATES).map((d) =>
      d._id === id ? { ...d, upvotes: (d.upvotes || 0) + 1 } : d
    );
    writeStore(STORAGE_KEYS.debates, list);
    return { debate: list.find((d) => d._id === id) };
  }

  if (pathname === '/api/translate' && method === 'POST') {
    const gens = GENERATIONS_SEED.filter((g) => body.targetSlugs.includes(g.slug));
    const msg = (body.message || '').trim();
    return {
      detectedTone: /urgent|asap/i.test(msg) ? 'Urgent / Direct' : 'Collaborative / Informative',
      translations: gens.map((g) => ({
        generationSlug: g.slug,
        name: g.name,
        badgeColor: g.badgeColor,
        years: `${g.startYear}–${g.endYear}`,
        mediumLabel: g.communicationMedium.split(',')[0],
        translatedText:
          g.rank <= 2
            ? `${msg.toUpperCase()} — KINDLY ADVISE. (${g.shortName})`
            : g.rank <= 5
            ? `Direct note: ${msg} — let’s keep it practical.`
            : g.rank <= 8
            ? `tldr (${g.shortName}): ${msg} — drop thoughts below!`
            : `[Verified ${g.shortName} Signal]: ${msg}`,
        adaptationNotes: `Formatted for ${g.communicationMedium.split(',')[0].toLowerCase()}.`,
        culturalSwap: `Aligned tone with ${g.trustTriggers[0].toLowerCase()}.`,
      })),
    };
  }

  if (pathname === '/api/dna/questions') {
    return { questions: DNA_QUESTIONS };
  }

  if (pathname === '/api/dna/analyze' && method === 'POST') {
    const birthYear = Number(body.birthYear);
    const totals = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));
    for (const q of DNA_QUESTIONS) {
      const opt = q.options.find((o) => o.id === body.answers?.[q.id]) || q.options[1];
      for (const d of DIMENSIONS) totals[d] += opt.vector[d];
    }
    const behavioralScores = Object.fromEntries(DIMENSIONS.map((d) => [d, Math.round(totals[d] / DNA_QUESTIONS.length)]));
    const scored = GENERATIONS_SEED.map((gen) => {
      let sq = 0;
      for (const d of DIMENSIONS) {
        const diff = behavioralScores[d] - gen.behavioralVector[d];
        sq += diff * diff;
      }
      return { gen, raw: Math.exp(-Math.sqrt(sq / DIMENSIONS.length) / 15.5) };
    });
    const sum = scored.reduce((s, x) => s + x.raw, 0) || 1;
    const sorted = scored
      .map((x) => ({
        generationSlug: x.gen.slug,
        name: x.gen.name,
        shortName: x.gen.shortName,
        percentage: Math.round((x.raw / sum) * 100),
        color: x.gen.badgeColor,
        midYear: Math.round((x.gen.startYear + x.gen.endYear) / 2),
      }))
      .sort((a, b) => b.percentage - a.percentage);

    const top4 = sorted.slice(0, 4);
    const topSum = top4.reduce((a, b) => a + b.percentage, 0) || 1;
    const dnaBreakdown = top4.map((item, idx) => ({
      ...item,
      percentage:
        idx === top4.length - 1
          ? 100 - top4.slice(0, -1).reduce((s, x) => s + Math.round((x.percentage / topSum) * 100), 0)
          : Math.round((item.percentage / topSum) * 100),
    }));

    const cusp = analyzeBirthYear(birthYear);
    const dom = sorted[0];
    const eraDriftYears = dom.midYear - Math.round((cusp.generation.startYear + cusp.generation.endYear) / 2);

    const profile = {
      _id: `dna-${Date.now()}`,
      displayName: body.displayName || 'Guest Explorer',
      birthYear,
      chronologicalSlug: cusp.generation.slug,
      chronologicalName: cusp.generation.name,
      dominantBehavioralSlug: dom.generationSlug,
      dominantBehavioralName: dom.name,
      cuspStatus: cusp.cuspStatus,
      eraDriftYears,
      archetypeTitle: behavioralScores.aiReadiness >= 85 ? 'High-Velocity AI Catalyst' : 'Cross-Era Cultural Synthesizer',
      aiSummary: `Chronologically ${cusp.generation.name} (${birthYear}), your behavioral DNA pulls toward ${dom.name} (${dnaBreakdown[0].percentage}%) with AI Readiness at ${behavioralScores.aiReadiness}/100.`,
      dnaBreakdown,
      behavioralScores,
    };
    const existing = readStore(STORAGE_KEYS.dna, INITIAL_DNA);
    writeStore(STORAGE_KEYS.dna, [profile, ...existing]);
    return { profile, divergenceNote: cusp.divergenceNote };
  }

  if (pathname === '/api/dna/analytics') {
    const list = readStore(STORAGE_KEYS.dna, INITIAL_DNA);
    const count = list.length || 1;
    const byDomMap = {};
    let driftSum = 0;
    let aiSum = 0;
    let autoSum = 0;
    for (const p of list) {
      byDomMap[p.dominantBehavioralName] = (byDomMap[p.dominantBehavioralName] || 0) + 1;
      driftSum += p.eraDriftYears || 0;
      aiSum += p.behavioralScores?.aiReadiness || 70;
      autoSum += p.behavioralScores?.autonomyDrive || 70;
    }
    return {
      summary: {
        totalProfiles: list.length,
        avgDriftYears: driftSum / count,
        avgAiReadiness: aiSum / count,
        avgAutonomy: autoSum / count,
      },
      byDominantBehavioral: Object.entries(byDomMap).map(([_id, c]) => ({ _id, count: c })),
      recentProfiles: list.slice(0, 8),
    };
  }

  if (pathname === '/api/stress-tests' && method === 'GET') {
    return { reports: readStore(STORAGE_KEYS.stress, INITIAL_STRESS) };
  }

  if (pathname === '/api/stress-tests/analyze' && method === 'POST') {
    const gens = GENERATIONS_SEED.filter((g) => body.targetGenerations.includes(g.slug));
    const lower = (body.inputText || '').toLowerCase();
    const hasJargon = /(rockstar|ninja|10x|family|hustle|synergy)/i.test(lower);
    const cohortScores = gens.map((g) => {
      const score = Math.max(28, Math.min(92, hasJargon ? 42 + g.rank * 3 : 74));
      return {
        generationSlug: g.slug,
        name: g.name,
        color: g.badgeColor,
        resonanceScore: score,
        sentiment: score >= 72 ? 'Strong Fit' : score >= 50 ? 'Mixed' : 'Friction Alert',
        frictionFlags: hasJargon ? ['Hype jargon ("rockstar", "family", "hustle") lowers authenticity'] : [`Verify alignment with ${g.trustTriggers[0].toLowerCase()}`],
        resonanceDrivers: [`Speaks to ${g.coreValues[0].toLowerCase()}`],
        suggestedEdit: `Lead with ${g.trustTriggers[0].toLowerCase()} for ${g.shortName}.`,
      };
    });
    const report = {
      _id: `stress-${Date.now()}`,
      title: body.title || 'Copy Audit',
      category: body.category || 'general',
      inputText: body.inputText,
      overallHarmonyScore: Math.round(cohortScores.reduce((s, c) => s + c.resonanceScore, 0) / cohortScores.length),
      cohortScores,
      unifiedRewrite: `${body.inputText.replace(/\b(rockstar|ninja|10x)\b/gi, 'specialist').replace(/\bwe are a family\b/gi, 'we are a collaborative team')}\n\n[GenOS Clarity Polish]: Transparent expectations, measurable outcomes, and respectful cross-era framing.`,
    };
    const list = readStore(STORAGE_KEYS.stress, INITIAL_STRESS);
    writeStore(STORAGE_KEYS.stress, [report, ...list]);
    return { report };
  }

  if (pathname === '/api/scenarios' && method === 'GET') {
    return { scenarios: readStore(STORAGE_KEYS.scenarios, INITIAL_SCENARIOS) };
  }

  if (pathname === '/api/scenarios/generate' && method === 'POST') {
    const gen = GENERATIONS_SEED.find((g) => g.slug === body.targetGeneration) || GENERATIONS_SEED[8];
    const { aiAutonomy, spatialComputing, longevityWorkweek, climateUrbanShift } = body.sliders;
    const scenario = {
      _id: `scen-${Date.now()}`,
      targetGeneration: gen.slug,
      targetName: gen.name,
      yearWindow: `${gen.startYear}–${gen.endYear}`,
      sliders: body.sliders,
      title: `${gen.name} Adaptive Horizon (${aiAutonomy}% AI)`,
      headline: `With AI autonomy at ${aiAutonomy}% and spatial computing at ${spatialComputing}%, ${gen.name} (${gen.startYear}–${gen.endYear}) turns ${gen.coreValues[0].toLowerCase()} into daily civic norm.`,
      educationOutlook: 'Personalized AI mentors adapt to every learner while schools emphasize live collaboration and real-world craft.',
      careerLandscape: `With ${longevityWorkweek}% workweek flexibility, multi-chapter 80-year careers normalize mid-career sabbaticals and systems stewardship.`,
      socialNorms: 'Verified human warmth and physical third places become the highest-trust cultural touchpoints.',
      dailyInterface: spatialComputing >= 60 ? 'Lightweight AR optics replace pocket rectangles.' : 'Calm voice-and-ambient summaries replace noisy feeds.',
      riskWatchouts: ['Synthetic companion over-reliance', climateUrbanShift >= 65 ? 'Rapid clean-grid urban transition strain' : 'Uneven regional infrastructure'],
      emergingRoles: ['Human Provenance Auditor', 'Bioregional Systems Lead', 'Spatial Commons Choreographer'],
      upvotes: 1,
    };
    const list = readStore(STORAGE_KEYS.scenarios, INITIAL_SCENARIOS);
    writeStore(STORAGE_KEYS.scenarios, [scenario, ...list]);
    return { scenario };
  }

  if (pathname.startsWith('/api/scenarios/') && pathname.endsWith('/upvote') && method === 'POST') {
    const id = pathname.split('/')[3];
    const list = readStore(STORAGE_KEYS.scenarios, INITIAL_SCENARIOS).map((s) =>
      s._id === id ? { ...s, upvotes: (s.upvotes || 0) + 1 } : s
    );
    writeStore(STORAGE_KEYS.scenarios, list);
    return { scenario: list.find((s) => s._id === id) };
  }

  if (pathname === '/api/auth/register' || pathname === '/api/auth/login') {
    const user = {
      id: 'local-user',
      name: body.name || body.email?.split('@')[0] || 'Explorer',
      email: body.email,
      birthYear: body.birthYear || 1998,
    };
    writeStore(STORAGE_KEYS.user, user);
    return { token: 'static-local-token', user };
  }

  if (pathname === '/api/auth/me') {
    const user = readStore(STORAGE_KEYS.user, null);
    if (!user) throw new Error('Not signed in');
    return { user };
  }

  return {};
}

export async function streamStaticDebate({ topic, category, participants, onEvent }) {
  const gens = GENERATIONS_SEED.filter((g) => participants.includes(g.slug));
  onEvent('meta', { topic, participants: gens });

  const responses = [];
  for (const g of gens) {
    await new Promise((r) => setTimeout(r, 240));
    const item = {
      generationSlug: g.slug,
      generationName: g.name,
      rank: g.rank,
      badgeColor: g.badgeColor,
      years: `${g.startYear}–${g.endYear}`,
      stance: g.coreValues[0],
      argument: `Viewed through ${g.name} (${g.startYear}–${g.endYear}) — shaped by ${g.eraDescriptor.toLowerCase()} — "${topic}" must honor ${g.trustTriggers[0].toLowerCase()} and ${g.coreValues[0].toLowerCase()}.`,
      eraQuote: g.slangLexicon[0] ? `"${g.slangLexicon[0].term}" — ${g.slangLexicon[0].meaning}.` : g.tagline,
      keyPriority: g.coreValues[0],
    };
    responses.push(item);
    onEvent('persona', item);
  }

  await new Promise((r) => setTimeout(r, 180));
  const synthesis = {
    consensus: `Across ${gens.length} cohorts, every generation insists on real human trust and durable outcomes over hype.`,
    clashPoints: `${gens[0].shortName} centers on ${gens[0].coreValues[0].toLowerCase()}, while ${gens[gens.length - 1].shortName} prioritizes ${gens[gens.length - 1].coreValues[0].toLowerCase()}.`,
    bridgeRecommendation: `Combine ${gens[0].shortName}'s ${gens[0].trustTriggers[0].toLowerCase()} with ${gens[gens.length - 1].shortName}'s ${gens[gens.length - 1].trustTriggers[0].toLowerCase()}.`,
  };
  onEvent('synthesis', { synthesis, aiMode: 'static-era-engine' });

  const saved = {
    _id: `debate-${Date.now()}`,
    topic,
    category: category || 'Cross-Era Council',
    participants,
    responses,
    synthesis,
    aiMode: 'static-era-engine',
    upvotes: 1,
    authorName: 'Explorer',
  };
  const list = readStore(STORAGE_KEYS.debates, INITIAL_DEBATES);
  writeStore(STORAGE_KEYS.debates, [saved, ...list]);
  onEvent('done', { debate: saved });
}
