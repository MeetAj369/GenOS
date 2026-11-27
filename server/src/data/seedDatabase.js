import { Generation } from '../models/Generation.js';
import { Debate } from '../models/Debate.js';
import { DnaProfile } from '../models/DnaProfile.js';
import { StressTest } from '../models/StressTest.js';
import { ScenarioForecast } from '../models/ScenarioForecast.js';
import { GENERATIONS_SEED } from './generationsSeed.js';
import { computeLocalEmbedding } from '../services/vectorService.js';

export async function seedDatabaseIfEmpty() {
  const genCount = await Generation.countDocuments();
  if (genCount === 0) {
    const docs = GENERATIONS_SEED.map((gen) => {
      const corpus = [
        gen.name,
        gen.tagline,
        gen.eraDescriptor,
        gen.communicationMedium,
        gen.workEthic,
        ...gen.coreValues,
        ...gen.techArtifacts,
        ...gen.historicalMilestones.map((m) => `${m.year} ${m.event}`),
        ...gen.slangLexicon.map((s) => `${s.term} ${s.meaning}`),
      ].join(' ');
      return {
        ...gen,
        embedding: computeLocalEmbedding(corpus),
      };
    });
    await Generation.insertMany(docs);
    console.log(`[GenOS Seed] Inserted ${docs.length} generations (Lost -> Delta)`);
  }

  const debateCount = await Debate.countDocuments();
  if (debateCount === 0) {
    await Debate.insertMany([
      {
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
        aiMode: 'era-engine',
        upvotes: 24,
        authorName: 'GenOS Editorial',
      },
      {
        topic: 'Is remote and async work helping creativity or eroding mentorship?',
        category: 'Workplace Culture',
        participants: ['boomers', 'millennials', 'alpha'],
        responses: [
          {
            generationSlug: 'boomers',
            generationName: 'Baby Boomers',
            rank: 4,
            badgeColor: '#69a737',
            years: '1946–1964',
            stance: 'In-room presence matters',
            argument:
              'Half of my biggest breakthroughs happened walking down a hallway after a tense meeting. Young talent misses unwritten wisdom when everyone hides behind mute buttons.',
            eraQuote: 'Trust is forged across a table, not a calendar invite.',
            keyPriority: 'Apprenticeship & rapport',
          },
          {
            generationSlug: 'millennials',
            generationName: 'Millennials (Gen Y)',
            rank: 6,
            badgeColor: '#3b82c4',
            years: '1981–1996',
            stance: 'Hybrid with intentional rituals',
            argument:
              'Commuting two hours just to sit on Zoom calls makes zero sense. Keep deep work async and flexible, then invest in high-energy quarterly offsites and structured 1:1 coaching.',
            eraQuote: 'Presence isn’t physical proximity—it’s deliberate alignment.',
            keyPriority: 'Flexibility & structured feedback',
          },
          {
            generationSlug: 'alpha',
            generationName: 'Generation Alpha',
            rank: 8,
            badgeColor: '#9c52b5',
            years: '2013–2024',
            stance: 'Spatial co-creation is home',
            argument:
              'Growing up collaborating inside live 3D worlds and shared canvases proved you can feel completely present miles apart—bad remote work is just boring 2D tooling.',
            eraQuote: 'Fix the collaboration space, don’t force the commute.',
            keyPriority: 'Interactive presence & flow',
          },
        ],
        synthesis: {
          consensus: 'Passive isolation hurts everyone; deliberate mentorship requires dedicated energy regardless of office walls.',
          clashPoints: 'Boomers equate physical proximity with trust, while Millennials and Alphas separate output & connection from commuting.',
          bridgeRecommendation: 'Adopt async documentation for routine status, paired with live collaborative pairing sessions twice a week.',
        },
        aiMode: 'era-engine',
        upvotes: 17,
        authorName: 'GenOS Editorial',
      },
    ]);
  }

  const dnaCount = await DnaProfile.countDocuments();
  if (dnaCount === 0) {
    await DnaProfile.insertMany([
      {
        displayName: 'Maya (Zillennial Cusp)',
        birthYear: 1996,
        chronologicalSlug: 'millennials',
        chronologicalName: 'Millennials (Gen Y)',
        dominantBehavioralSlug: 'genz',
        dominantBehavioralName: 'Generation Z',
        cuspStatus: 'cusper',
        cuspNeighbors: ['Millennials (Gen Y)', 'Generation Z'],
        eraDriftYears: 5,
        archetypeTitle: 'High-Velocity Bridge Builder',
        aiSummary: 'Born right on the 1996 Pew/McCrindle boundary, Maya blends Millennial mission focus with Gen Z speed and AI fluency.',
        dnaBreakdown: [
          { generationSlug: 'genz', name: 'Generation Z', shortName: 'Gen Z', percentage: 41, color: '#6f67c4' },
          { generationSlug: 'millennials', name: 'Millennials (Gen Y)', shortName: 'Millennials', percentage: 36, color: '#3b82c4' },
          { generationSlug: 'alpha', name: 'Generation Alpha', shortName: 'Gen Alpha', percentage: 13, color: '#9c52b5' },
          { generationSlug: 'genx', name: 'Generation X', shortName: 'Gen X', percentage: 10, color: '#2aa298' },
        ],
        behavioralScores: {
          digitalNative: 91,
          institutionalTrust: 37,
          collectivism: 65,
          aiReadiness: 88,
          mediaVelocity: 89,
          autonomyDrive: 81,
        },
      },
      {
        displayName: 'Arjun (Builder Core)',
        birthYear: 1978,
        chronologicalSlug: 'genx',
        chronologicalName: 'Generation X',
        dominantBehavioralSlug: 'genx',
        dominantBehavioralName: 'Generation X',
        cuspStatus: 'core',
        cuspNeighbors: ['Generation X', 'Millennials (Gen Y)'],
        eraDriftYears: 3,
        archetypeTitle: 'Pragmatic Systems Architect',
        aiSummary: 'Anchored in Gen X independence and healthy skepticism, while adopting modern AI leverage faster than typical peers.',
        dnaBreakdown: [
          { generationSlug: 'genx', name: 'Generation X', shortName: 'Gen X', percentage: 46, color: '#2aa298' },
          { generationSlug: 'millennials', name: 'Millennials (Gen Y)', shortName: 'Millennials', percentage: 29, color: '#3b82c4' },
          { generationSlug: 'boomers', name: 'Baby Boomers', shortName: 'Boomers', percentage: 14, color: '#69a737' },
          { generationSlug: 'genz', name: 'Generation Z', shortName: 'Gen Z', percentage: 11, color: '#6f67c4' },
        ],
        behavioralScores: {
          digitalNative: 68,
          institutionalTrust: 39,
          collectivism: 48,
          aiReadiness: 72,
          mediaVelocity: 60,
          autonomyDrive: 88,
        },
      },
      {
        displayName: 'Elena (Civic Anchor)',
        birthYear: 1958,
        chronologicalSlug: 'boomers',
        chronologicalName: 'Baby Boomers',
        dominantBehavioralSlug: 'boomers',
        dominantBehavioralName: 'Baby Boomers',
        cuspStatus: 'core',
        cuspNeighbors: ['Baby Boomers'],
        eraDriftYears: -2,
        archetypeTitle: 'Mentorship-Driven Steward',
        aiSummary: 'Strong alignment with Boomer relationship-first leadership paired with Silent Gen institutional care.',
        dnaBreakdown: [
          { generationSlug: 'boomers', name: 'Baby Boomers', shortName: 'Boomers', percentage: 48, color: '#69a737' },
          { generationSlug: 'silent', name: 'Silent Generation', shortName: 'Silent Gen', percentage: 28, color: '#e5a922' },
          { generationSlug: 'genx', name: 'Generation X', shortName: 'Gen X', percentage: 16, color: '#2aa298' },
          { generationSlug: 'millennials', name: 'Millennials (Gen Y)', shortName: 'Millennials', percentage: 8, color: '#3b82c4' },
        ],
        behavioralScores: {
          digitalNative: 32,
          institutionalTrust: 68,
          collectivism: 66,
          aiReadiness: 40,
          mediaVelocity: 35,
          autonomyDrive: 62,
        },
      },
      {
        displayName: 'Leo (Gen Z Forward)',
        birthYear: 2004,
        chronologicalSlug: 'genz',
        chronologicalName: 'Generation Z',
        dominantBehavioralSlug: 'alpha',
        dominantBehavioralName: 'Generation Alpha',
        cuspStatus: 'core',
        cuspNeighbors: ['Generation Z'],
        eraDriftYears: 9,
        archetypeTitle: 'AI-Native Creative Catalyst',
        aiSummary: 'Chronologically Gen Z, yet behaves +9 years forward into Gen Alpha/Beta multimodal co-creation habits.',
        dnaBreakdown: [
          { generationSlug: 'alpha', name: 'Generation Alpha', shortName: 'Gen Alpha', percentage: 38, color: '#9c52b5' },
          { generationSlug: 'genz', name: 'Generation Z', shortName: 'Gen Z', percentage: 35, color: '#6f67c4' },
          { generationSlug: 'beta', name: 'Generation Beta', shortName: 'Gen Beta', percentage: 17, color: '#d93870' },
          { generationSlug: 'millennials', name: 'Millennials (Gen Y)', shortName: 'Millennials', percentage: 10, color: '#3b82c4' },
        ],
        behavioralScores: {
          digitalNative: 98,
          institutionalTrust: 34,
          collectivism: 69,
          aiReadiness: 97,
          mediaVelocity: 96,
          autonomyDrive: 83,
        },
      },
    ]);
  }

  const stressCount = await StressTest.countDocuments();
  if (stressCount === 0) {
    await StressTest.create({
      title: 'Sample: Senior Full-Stack Role Pitch',
      category: 'job_posting',
      inputText:
        'We are a fast-paced family looking for a rockstar 10x ninja developer to hustle hard, crush deadlines in-office 5 days a week, and wear many hats! Competitive salary based on experience.',
      targetGenerations: ['boomers', 'genx', 'millennials', 'genz'],
      overallHarmonyScore: 44,
      cohortScores: [
        {
          generationSlug: 'boomers',
          name: 'Baby Boomers',
          color: '#69a737',
          resonanceScore: 58,
          sentiment: 'Mixed',
          frictionFlags: ['"Ninja / rockstar" feels informal for senior leadership roles'],
          resonanceDrivers: ['Appreciates 5-day in-office collaboration and versatile ownership'],
          suggestedEdit: 'Replace "rockstar 10x ninja" with "Lead Architect" and highlight long-term mentoring impact.',
        },
        {
          generationSlug: 'genx',
          name: 'Generation X',
          color: '#2aa298',
          resonanceScore: 39,
          sentiment: 'Friction Alert',
          frictionFlags: ['"We are a family" + "hustle hard" signals unpaid overtime & blurred boundaries', 'Mandatory 5-day office overlooks proven autonomy'],
          resonanceDrivers: ['Wearing many hats appeals if backed by real decision autonomy'],
          suggestedEdit: 'State clear deliverables, flexible hybrid autonomy, and remove "family" tropes.',
        },
        {
          generationSlug: 'millennials',
          name: 'Millennials (Gen Y)',
          color: '#3b82c4',
          resonanceScore: 42,
          sentiment: 'Friction Alert',
          frictionFlags: ['No mission/purpose stated', 'Missing salary range transparency'],
          resonanceDrivers: ['Cross-functional impact potential'],
          suggestedEdit: 'Lead with product mission, career growth path, and explicit compensation band.',
        },
        {
          generationSlug: 'genz',
          name: 'Generation Z',
          color: '#6f67c4',
          resonanceScore: 36,
          sentiment: 'Friction Alert',
          frictionFlags: ['"Fast-paced family + hustle" reads as burnout red flag', '"Competitive salary" without numbers hurts trust'],
          resonanceDrivers: ['High-ownership pace if expectations are honest'],
          suggestedEdit: 'Publish exact salary range, hybrid schedule, and concrete tech stack upfront.',
        },
      ],
      unifiedRewrite:
        'Lead Full-Stack Engineer ($140k–$170k + equity · Hybrid 2–3 days/wk). Join a focused 18-person engineering team building sustainable energy analytics. We value high autonomy, sustainable 40-hour pacing, transparent growth paths, and direct impact over corporate hype.',
      aiMode: 'era-engine',
    });
  }

  const forecastCount = await ScenarioForecast.countDocuments();
  if (forecastCount === 0) {
    await ScenarioForecast.create({
      targetGeneration: 'beta',
      targetName: 'Generation Beta',
      yearWindow: '2025–2039',
      sliders: { aiAutonomy: 82, spatialComputing: 65, longevityWorkweek: 55, climateUrbanShift: 70 },
      title: 'Ambient AI Childhood & Co-Steward Classrooms',
      headline: 'By 2036, 11-year-old Gen Beta students treat personalized AI tutors as ordinary as calculators—while verified human craftsmanship surges in value.',
      educationOutlook: 'Static memorization fades; project studios blend multimodal AI tutors with hands-on maker labs, ethics debates, and outdoor ecological fieldwork.',
      careerLandscape: 'Entry-level grunt work shrinks, turning teenagers early into systems orchestrators, human-care specialists, robotics maintainers, and provenance auditors.',
      socialNorms: 'Strong social prestige shifts toward "unprompted" human art, live acoustic gatherings, and verified physical-world friendships.',
      dailyInterface: 'Zero-clutter voice-and-glance ambient interfaces replace endless notification feeds; privacy shields become basic household utilities.',
      riskWatchouts: ['Over-reliance on synthetic companionship in early childhood', 'Unequal access to high-tier verification & tutoring compute'],
      emergingRoles: ['AI Ethics & Provenance Auditor', 'Bioregional Microgrid Steward', 'Human-Robot Workflow Choreographer'],
      aiMode: 'era-engine',
      upvotes: 19,
      authorName: 'GenOS Lab',
    });
  }
}
