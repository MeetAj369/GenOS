import { z } from 'zod';

/**
 * Reports active AI engine mode without exposing raw secret values.
 */
export function getAiStatus() {
  const providerPref = (process.env.AI_PROVIDER || 'auto').toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  if (providerPref === 'gemini' && hasGemini) {
    return { mode: 'live-gemini', label: `Live Gemini (${process.env.GEMINI_MODEL || 'gemini-2.5-flash'})`, live: true };
  }
  if (providerPref === 'openai' && hasOpenAI) {
    return { mode: 'live-openai', label: `Live LLM (${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`, live: true };
  }
  if (providerPref === 'auto') {
    if (hasGemini) {
      return { mode: 'live-gemini', label: `Live Gemini (${process.env.GEMINI_MODEL || 'gemini-2.5-flash'})`, live: true };
    }
    if (hasOpenAI) {
      return { mode: 'live-openai', label: `Live LLM (${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`, live: true };
    }
  }
  return {
    mode: 'era-engine',
    label: 'GenOS Smart Era Engine (Local RAG + Lexical/Vector Synthesis)',
    live: false,
  };
}

/**
 * Calls Gemini or OpenAI-compatible JSON completion when configured.
 * Automatically falls back cleanly if unconfigured or unreachable.
 */
async function callLiveJsonLLM({ systemPrompt, userPrompt, schema }) {
  const status = getAiStatus();
  if (!status.live) return null;

  try {
    let rawText = '';

    if (status.mode === 'live-gemini') {
      const apiKey = process.env.GEMINI_API_KEY.trim();
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
        signal: AbortSignal.timeout(22000),
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (status.mode === 'live-openai') {
      const apiKey = process.env.OPENAI_API_KEY.trim();
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const baseUrl = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(22000),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.choices?.[0]?.message?.content || '';
    }

    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (schema) {
      return { data: schema.parse(parsed), mode: status.mode };
    }
    return { data: parsed, mode: status.mode };
  } catch (err) {
    console.warn(`[GenOS AI] Live LLM fallback triggered: ${err.message}`);
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* 1. COUNCIL OF 11 DEBATE GENERATOR                                          */
/* -------------------------------------------------------------------------- */
const DebateSchema = z.object({
  responses: z.array(
    z.object({
      generationSlug: z.string(),
      stance: z.string(),
      argument: z.string(),
      eraQuote: z.string(),
      keyPriority: z.string(),
    })
  ),
  synthesis: z.object({
    consensus: z.string(),
    clashPoints: z.string(),
    bridgeRecommendation: z.string(),
  }),
});

export async function generateCouncilDebate(topic, selectedGenerations) {
  const ragContext = selectedGenerations
    .map(
      (g) =>
        `[${g.slug}] ${g.name} (${g.startYear}-${g.endYear}): Tagline="${g.tagline}". Values=${g.coreValues.join(', ')}. WorkEthic="${g.workEthic}". Voice="${g.personaVoice}". Slang=${g.slangLexicon.map((s) => s.term).join(', ')}.`
    )
    .join('\n');

  const live = await callLiveJsonLLM({
    systemPrompt: `You are GenOS Council Moderator. Ground each generation strictly in its historical/projected context provided below. Clearly distinguish factual history (1883-2024) from speculative futures (2025-2069). Return strict JSON matching: { "responses": [{ "generationSlug", "stance" (4-7 words), "argument" (2-3 sharp sentences directly answering the user's topic in authentic voice), "eraQuote" (memorable 1-sentence aphorism), "keyPriority" (2-4 words) }], "synthesis": { "consensus", "clashPoints", "bridgeRecommendation" } }.`,
    userPrompt: `Topic: "${topic}"\n\nGenerations Context:\n${ragContext}`,
    schema: DebateSchema,
  });

  if (live) {
    const merged = live.data.responses.map((r) => {
      const meta = selectedGenerations.find((g) => g.slug === r.generationSlug) || selectedGenerations[0];
      return {
        generationSlug: meta.slug,
        generationName: meta.name,
        rank: meta.rank,
        badgeColor: meta.badgeColor,
        years: `${meta.startYear}–${meta.endYear}`,
        stance: r.stance,
        argument: r.argument,
        eraQuote: r.eraQuote,
        keyPriority: r.keyPriority,
      };
    });
    return { responses: merged, synthesis: live.data.synthesis, aiMode: live.mode };
  }

  // Deterministic RAG-grounded Smart Era Engine fallback
  const lower = topic.toLowerCase();
  const domain = detectTopicDomain(lower);

  const responses = selectedGenerations.map((g) => {
    const built = buildDeterministicPersonaArg(g, topic, domain);
    return {
      generationSlug: g.slug,
      generationName: g.name,
      rank: g.rank,
      badgeColor: g.badgeColor,
      years: `${g.startYear}–${g.endYear}`,
      ...built,
    };
  });

  const first = selectedGenerations[0];
  const last = selectedGenerations[selectedGenerations.length - 1];
  const synthesis = {
    consensus: `Across ${selectedGenerations.length} cohorts, everyone insists that "${summarizeShort(topic)}" must protect human agency and real-world trust rather than chasing hollow trends.`,
    clashPoints: `${first.shortName} (${first.startYear}–${first.endYear}) anchors on ${first.coreValues[0].toLowerCase()}, whereas ${last.shortName} (${last.startYear}–${last.endYear}) evaluates this through ${last.coreValues[0].toLowerCase()} and ${last.communicationMedium.split(',')[0].toLowerCase()}.`,
    bridgeRecommendation: `Pair ${first.shortName}'s emphasis on ${first.trustTriggers[0].toLowerCase()} with ${last.shortName}'s expectation for ${last.trustTriggers[0].toLowerCase()} so both eras feel respected.`,
  };

  return { responses, synthesis, aiMode: 'era-engine' };
}

function detectTopicDomain(lower) {
  if (/(ai|robot|tech|code|software|app|algorithm|automation|future)/.test(lower)) return 'tech';
  if (/(job|career|work|salary|startup|remote|office|boss|hustle|retire)/.test(lower)) return 'work';
  if (/(money|house|buy|rent|invest|wealth|economy|debt|save)/.test(lower)) return 'money';
  if (/(love|family|friend|marry|social|media|school|college|learn)/.test(lower)) return 'society';
  return 'general';
}

function summarizeShort(text) {
  return text.length > 68 ? `${text.slice(0, 65).trim()}...` : text;
}

function buildDeterministicPersonaArg(gen, topic, domain) {
  const milestone = gen.historicalMilestones?.[0];
  const artifact = gen.techArtifacts?.[0] || 'our era tools';
  const slang = gen.slangLexicon?.[0];

  const stancesBySlug = {
    lost: 'Endure through character & craft',
    greatest: 'Serve the common good first',
    silent: 'Build steadily, avoid rash noise',
    boomers: 'Invest face-to-face & play to win',
    genx: 'Skip the hype, trust self-reliance',
    millennials: 'Align mission with flexibility',
    genz: 'Demand radical transparency & speed',
    alpha: 'Make it interactive & remixable',
    beta: 'Keep human judgment above automation',
    gamma: 'Design for rapid spatial adaptation',
    delta: 'Audit on a multi-decade horizon',
  };

  const domainAngles = {
    tech: {
      early: `When ${artifact} was cutting-edge, we asked whether a tool made people more capable or merely busier. Regarding "${summarizeShort(topic)}", technology should serve ${gen.coreValues[0].toLowerCase()}, never replace human accountability.`,
      mid: `Having navigated the shift around ${milestone?.year || gen.startYear} (${milestone?.event || gen.eraDescriptor}), we know tools turn obsolete fast. Use this if it boosts real autonomy and skips bloated meetings.`,
      modern: `Look at how fast things moved after ${milestone?.year || gen.startYear}: anyone treating "${summarizeShort(topic)}" like a passing novelty is missing the shift. Just demand proof, ethical transparency, and zero fluff.`,
      future: `From our ${gen.startYear}–${gen.endYear} vantage point, seamless systems handle routine friction so humans focus on taste, stewardship, and ${gen.coreValues[0].toLowerCase()}.`,
    },
    work: {
      early: `In our era (${gen.startYear}–${gen.endYear}), ${gen.workEthic.toLowerCase()} On "${summarizeShort(topic)}", steady character and showing up for your team outlast every passing management fashion.`,
      mid: `${gen.workEthic} Before committing, verify whether leadership respects ${gen.trustTriggers[0].toLowerCase()} instead of hiding behind corporate slogans.`,
      modern: `Nobody wants burnout disguised as loyalty anymore. For "${summarizeShort(topic)}", prioritize ${gen.trustTriggers[0].toLowerCase()}, clear outcomes, and flexible growth.`,
      future: `In ${gen.startYear}–${gen.endYear}, static 40-year career ladders are historical museum pieces. Optimize for adaptive pods, ${gen.coreValues[0].toLowerCase()}, and verified human impact.`,
    },
    money: {
      early: `Living near ${milestone?.year || gen.startYear} taught us hard lessons about sudden hardship. Handle "${summarizeShort(topic)}" with prudence, tangible reserves, and zero reckless leverage.`,
      mid: `Markets shift overnight—just look at ${milestone?.year || gen.endYear}. Protect downside first, keep your skills liquid, and don't outsource financial common sense.`,
      modern: `Traditional rules broke after housing and tuition spiked. Approach "${summarizeShort(topic)}" by diversifying skills, valuing freedom, and refusing opaque fees.`,
      future: `Value in ${gen.startYear}–${gen.endYear} shifts toward resilient local infrastructure, verified reputation, and long-horizon ecological stability.`,
    },
    society: {
      early: `Community survived because neighbors showed up via ${gen.communicationMedium.split(',')[0].toLowerCase()}. Keep "${summarizeShort(topic)}" anchored in duty and genuine face-to-face kindness.`,
      mid: `Culture evolves with every medium—from ${artifact} onward. Balance ${gen.coreValues[0].toLowerCase()} with healthy boundaries so noise doesn't drown out real connection.`,
      modern: `Hyper-connected life makes authenticity rare. With "${summarizeShort(topic)}", protect mental space, speak plainly, and build real community over performative metrics.`,
      future: `When interfaces turn ambient and spatial, genuine unscripted human presence becomes our scarcest social treasure.`,
    },
    general: {
      early: `Shaped by ${gen.eraDescriptor.toLowerCase()}, we judge "${summarizeShort(topic)}" by ${gen.coreValues[0].toLowerCase()} and ${gen.coreValues[1]?.toLowerCase() || 'honor'}.`,
      mid: `With our preference for ${gen.trustTriggers[0].toLowerCase()}, our take is simple: strip out the theater, respect autonomy, and test what holds up in practice.`,
      modern: `Seen through ${gen.name} eyes, "${summarizeShort(topic)}" comes down to ${gen.coreValues[0].toLowerCase()} and authentic execution over empty polish.`,
      future: `Looking from ${gen.startYear}–${gen.endYear}, "${summarizeShort(topic)}" is a classic inflection test: align innovation with ${gen.coreValues[0].toLowerCase()}.`,
    },
  };

  const bucket = gen.rank <= 3 ? 'early' : gen.rank <= 5 ? 'mid' : gen.rank <= 8 ? 'modern' : 'future';
  const argument = domainAngles[domain][bucket];
  const eraQuote = slang
    ? `"${slang.term}" — ${slang.meaning}; keep ${gen.coreValues[0].toLowerCase()} at the center.`
    : `${gen.tagline}`;

  return {
    stance: stancesBySlug[gen.slug] || gen.coreValues[0],
    argument,
    eraQuote,
    keyPriority: gen.coreValues[0],
  };
}

/* -------------------------------------------------------------------------- */
/* 2. ERA TRANSLATOR                                                          */
/* -------------------------------------------------------------------------- */
const TranslationSchema = z.object({
  detectedTone: z.string(),
  translations: z.array(
    z.object({
      generationSlug: z.string(),
      mediumLabel: z.string(),
      translatedText: z.string(),
      adaptationNotes: z.string(),
      culturalSwap: z.string(),
    })
  ),
});

export async function translateAcrossEras(message, sourceSlug, targetGenerations) {
  const targetContext = targetGenerations
    .map(
      (g) =>
        `[${g.slug}] ${g.name} (${g.startYear}-${g.endYear}): Medium="${g.communicationMedium}". Slang=${g.slangLexicon.map((s) => `${s.term} (${s.meaning})`).join('; ')}. Voice="${g.personaVoice}".`
    )
    .join('\n');

  const live = await callLiveJsonLLM({
    systemPrompt: `You are GenOS Cross-Era Translator. Preserve the core factual meaning of the user's message while authentically adapting format, vocabulary, etiquette, and medium for each target generation. Return strict JSON: { "detectedTone": string, "translations": [{ "generationSlug", "mediumLabel" (e.g. "1920s Telegraph", "1990s Email", "2024 Discord DM", "2060 Holo-Brief"), "translatedText", "adaptationNotes", "culturalSwap" }] }.`,
    userPrompt: `Source perspective: ${sourceSlug || 'Auto'}\nOriginal message:\n"""\n${message}\n"""\n\nTargets:\n${targetContext}`,
    schema: TranslationSchema,
  });

  if (live) {
    const enriched = live.data.translations.map((t) => {
      const meta = targetGenerations.find((g) => g.slug === t.generationSlug) || targetGenerations[0];
      return { ...t, name: meta.name, badgeColor: meta.badgeColor, years: `${meta.startYear}–${meta.endYear}` };
    });
    return { detectedTone: live.data.detectedTone, translations: enriched, aiMode: live.mode };
  }

  // Deterministic adaptive era translator
  const cleanMsg = message.trim().replace(/\s+/g, ' ');
  const detectedTone = /urgent|asap|now|deadline/i.test(cleanMsg)
    ? 'Urgent / Action-Oriented'
    : /please|thank|appreciate|welcome/i.test(cleanMsg)
    ? 'Warm / Collaborative'
    : 'Informative / Direct';

  const translations = targetGenerations.map((g) => {
    const { mediumLabel, text, note, swap } = formatDeterministicTranslation(g, cleanMsg);
    return {
      generationSlug: g.slug,
      name: g.name,
      badgeColor: g.badgeColor,
      years: `${g.startYear}–${g.endYear}`,
      mediumLabel,
      translatedText: text,
      adaptationNotes: note,
      culturalSwap: swap,
    };
  });

  return { detectedTone, translations, aiMode: 'era-engine' };
}

function formatDeterministicTranslation(gen, msg) {
  const core = msg.replace(/\b(bro|lowkey|no cap|synergy|rockstar|circle back)\b/gi, (m) => {
    const map = {
      bro: 'friend',
      lowkey: 'quietly',
      'no cap': 'in earnest',
      synergy: 'shared effort',
      rockstar: 'dedicated specialist',
      'circle back': 'follow up',
    };
    return map[m.toLowerCase()] || m;
  });

  switch (gen.slug) {
    case 'lost':
      return {
        mediumLabel: '1918 Telegraph & Fountain-Pen Dispatch',
        text: `ESTEEMED COLLEAGUE — STOP — ${core.toUpperCase()} — KINDLY ADVISE AT EARLIEST CONVENIENCE — REGARDS.`,
        note: 'Condensed into crisp telegraph cadence with formal salutation and zero modern buzzwords.',
        swap: `Replaced casual phrasing with classic dispatch precision anchored in ${gen.coreValues[0].toLowerCase()}.`,
      };
    case 'greatest':
      return {
        mediumLabel: '1943 Airmail Memorandum',
        text: `Dear Friend,\n\nI am writing plainly on a matter of shared duty: ${core} Together, if every person pulls their weight, we shall see this through on the level.\n\nWith earnest regards.`,
        note: 'Added civic duty framing, warm formality, and collective resolve.',
        swap: `Anchored the request in "${gen.slangLexicon[2]?.term || 'on the level'}" trustworthiness.`,
      };
    case 'silent':
      return {
        mediumLabel: '1958 Formal Office Letter',
        text: `Good afternoon,\n\nFor your careful review: ${core} Please let me know your measured thoughts once you have had time to consider the details.\n\nRespectfully yours.`,
        note: 'Emphasizes politeness, patience, and orderly deliberation.',
        swap: 'Removed rushed tone to respect careful review and professional boundaries.',
      };
    case 'boomers':
      return {
        mediumLabel: '1988 Executive Memo / Phone Follow-Up',
        text: `Hi team — let’s connect directly on this. ${core} Let’s hop on a quick call this afternoon so we stay aligned and keep momentum strong!`,
        note: 'Combines relationship warmth with decisive action and direct phone rapport.',
        swap: 'Converted passive text into a direct verbal alignment invitation.',
      };
    case 'genx':
      return {
        mediumLabel: '1997 Zero-Fluff Email',
        text: `Quick heads-up:\n• ${core}\n\nNo extra meeting needed—just ping me if there’s a blocker. Thanks.`,
        note: 'Stripped preamble and pleasantries down to pure, autonomous execution.',
        swap: 'Replaced long framing with direct bullet clarity and meeting-free autonomy.',
      };
    case 'millennials':
      return {
        mediumLabel: '2016 Async Slack Update',
        text: `Hey team — quick context on why this matters: ${core} Totally open to async feedback in this thread so we can iterate together.`,
        note: 'Adds collaborative warmth, clear "why", and async psychological safety.',
        swap: 'Explicitly invited async input and purpose alignment.',
      };
    case 'genz':
      return {
        mediumLabel: '2024 Discord / Short-Form Ping',
        text: `tldr, locked in on this: ${core.charAt(0).toLowerCase() + core.slice(1)} — no cap, keeping it super transparent. drop thoughts in thread.`,
        note: 'Front-loads the TL;DR in lowercase conversational rhythm with direct peer transparency.',
        swap: 'Swapped formal openers for instant scannability and low-friction feedback.',
      };
    case 'alpha':
      return {
        mediumLabel: '2026 Interactive Squad Card',
        text: `[Mission Update] ${core} Pick your move, remix the flow, and let’s build (+100 clarity aura).`,
        note: 'Turns static prose into gamified micro-action with visual pacing.',
        swap: 'Reframed passive reading into an interactive micro-challenge.',
      };
    case 'beta':
      return {
        mediumLabel: '2034 Ambient Intent Brief',
        text: `[Verified Human Intent · Calm Priority]\nCore Signal: ${core}\nHuman Action Needed: Review alignment & confirm grounded sign-off when your focus cycle opens.`,
        note: 'Respects attention boundaries with provenance tagging and calm signal-to-noise ratio.',
        swap: 'Removed urgency traps in favor of verified intent and focus-cycle respect.',
      };
    case 'gamma':
      return {
        mediumLabel: '2048 Spatial Lens Summary',
        text: `[Frame-Shift Brief] ${core} [3D simulation pin attached · Bio-synced async review open across timezones].`,
        note: 'Compressed for glanceable AR eyewear and multi-timezone spatial collaboration.',
        swap: 'Adapted linear sentences into spatial frame-shift cues.',
      };
    case 'delta':
    default:
      return {
        mediumLabel: '2062 Deep-Time Shared Node',
        text: `[Co-Steward Alignment] ${core} Audited for multi-decade resilience and human dignity. Join the shared semantic space whenever ready.`,
        note: 'Frames immediate action inside long-horizon stewardship and serene clarity.',
        swap: 'Elevated transactional phrasing into deep-time shared stewardship.',
      };
  }
}

/* -------------------------------------------------------------------------- */
/* 3. MESSAGE & POLICY STRESS-TESTER                                          */
/* -------------------------------------------------------------------------- */
const StressTestSchema = z.object({
  overallHarmonyScore: z.number().min(0).max(100),
  cohortScores: z.array(
    z.object({
      generationSlug: z.string(),
      resonanceScore: z.number().min(0).max(100),
      sentiment: z.enum(['Strong Fit', 'Mixed', 'Friction Alert']),
      frictionFlags: z.array(z.string()),
      resonanceDrivers: z.array(z.string()),
      suggestedEdit: z.string(),
    })
  ),
  unifiedRewrite: z.string(),
});

export async function stressTestCopy({ inputText, category, targetGenerations }) {
  const ctx = targetGenerations
    .map(
      (g) =>
        `[${g.slug}] ${g.name}: TrustTriggers=${g.trustTriggers.join(', ')}. FrictionPoints=${g.frictionPoints.join(', ')}.`
    )
    .join('\n');

  const live = await callLiveJsonLLM({
    systemPrompt: `You are GenOS Audience Stress-Tester. Analyze the user's ${category} copy across the specified generations. Return strict JSON matching: { "overallHarmonyScore": 0-100, "cohortScores": [{ "generationSlug", "resonanceScore": 0-100, "sentiment": "Strong Fit"|"Mixed"|"Friction Alert", "frictionFlags": [strings], "resonanceDrivers": [strings], "suggestedEdit": string }], "unifiedRewrite": string }.`,
    userPrompt: `Category: ${category}\nCopy:\n"""\n${inputText}\n"""\n\nTarget Generations:\n${ctx}`,
    schema: StressTestSchema,
  });

  if (live) {
    const enriched = live.data.cohortScores.map((c) => {
      const meta = targetGenerations.find((g) => g.slug === c.generationSlug) || targetGenerations[0];
      return { ...c, name: meta.name, color: meta.badgeColor };
    });
    return {
      overallHarmonyScore: Math.round(live.data.overallHarmonyScore),
      cohortScores: enriched,
      unifiedRewrite: live.data.unifiedRewrite,
      aiMode: live.mode,
    };
  }

  // Deterministic lexical & cultural heuristic analyzer
  const lower = inputText.toLowerCase();
  const wordCount = inputText.trim().split(/\s+/).length;
  const hasSalaryNumbers = /\$\d+|salary|compensation band|range|\d+k/i.test(inputText);
  const hasHypeJargon = /(rockstar|ninja|10x|family|hustle|synergy|disrupt|crushing it|grind)/i.test(lower);
  const hasUrgencyTrap = /(mandatory|5 days in office|asap|immediate|must work weekends|no excuses)/i.test(lower);
  const hasPurpose = /(mission|impact|transparent|sustainable|community|flexible|hybrid|autonomy|provenance|respect)/i.test(lower);
  const hasLongWall = wordCount > 95;
  const hasCasualSlang = /(no cap|lit|slay|bro|vibes|aura|cooked|tldr)/i.test(lower);

  const cohortScores = targetGenerations.map((g) => {
    let score = 70;
    const frictionFlags = [];
    const resonanceDrivers = [];

    if (g.rank <= 4) {
      // Lost / Greatest / Silent / Boomers
      if (hasCasualSlang) {
        score -= 22;
        frictionFlags.push('Informal internet slang undermines credibility and clarity');
      } else {
        score += 6;
        resonanceDrivers.push('Tone avoids alienating slang and stays legible');
      }
      if (hasPurpose) {
        score += 8;
        resonanceDrivers.push(`Connects well with ${g.coreValues[0].toLowerCase()} & stability`);
      }
      if (hasHypeJargon) {
        score -= 12;
        frictionFlags.push('Exaggerated startup buzzwords feel gimmicky vs. proven track record');
      }
      if (category === 'job_posting' && /in-office|mentorship|team/i.test(lower)) {
        score += 7;
        resonanceDrivers.push('Clear collaboration & team accountability signals');
      }
    } else if (g.slug === 'genx') {
      if (hasHypeJargon) {
        score -= 24;
        frictionFlags.push('Corporate clichés ("family", "rockstar", "hustle") trigger immediate skepticism');
      }
      if (hasUrgencyTrap) {
        score -= 18;
        frictionFlags.push('Rigid mandates clash with Gen X autonomy and work-life boundaries');
      }
      if (wordCount <= 65) {
        score += 8;
        resonanceDrivers.push('Concise length respects time and gets straight to the point');
      } else if (hasLongWall) {
        score -= 8;
        frictionFlags.push('Overly wordy copy—trim padding and lead with concrete facts');
      }
      if (hasPurpose) {
        score += 8;
        resonanceDrivers.push('Values clear ownership and pragmatic expectations');
      }
    } else if (g.slug === 'millennials') {
      if (hasPurpose) {
        score += 14;
        resonanceDrivers.push('Strong mission/impact framing resonates with purpose-driven values');
      } else {
        score -= 14;
        frictionFlags.push('Missing clear "why" or societal/career impact narrative');
      }
      if (category === 'job_posting' && !hasSalaryNumbers) {
        score -= 15;
        frictionFlags.push('Missing compensation band reduces trust');
      }
      if (hasUrgencyTrap) {
        score -= 14;
        frictionFlags.push('Signals weak flexibility or burnout culture');
      }
    } else {
      // Gen Z / Alpha / Beta / Gamma / Delta
      if (hasHypeJargon) {
        score -= 22;
        frictionFlags.push('Outdated corporate cringe ("ninja", "we are a family") hurts authenticity');
      }
      if (category === 'job_posting' && !hasSalaryNumbers) {
        score -= 18;
        frictionFlags.push('Opaque pay ("competitive salary" without numbers) is a red flag');
      }
      if (hasLongWall) {
        score -= 12;
        frictionFlags.push('Dense block of text lacks instant 3-second scannability');
      }
      if (hasPurpose) {
        score += 12;
        resonanceDrivers.push('Transparent values & ethical clarity build fast peer trust');
      }
      if (hasCasualSlang && g.rank >= 7) {
        score += 5;
        resonanceDrivers.push('Conversational voice feels native rather than stiff');
      }
    }

    if (frictionFlags.length === 0) {
      frictionFlags.push(`Consider adding concrete proof tailored to ${g.trustTriggers[0].toLowerCase()}`);
    }
    if (resonanceDrivers.length === 0) {
      resonanceDrivers.push(`Core topic is intelligible; refine delivery around ${g.trustTriggers[0].toLowerCase()}`);
    }

    score = Math.max(18, Math.min(96, score));
    const sentiment = score >= 72 ? 'Strong Fit' : score >= 50 ? 'Mixed' : 'Friction Alert';

    return {
      generationSlug: g.slug,
      name: g.name,
      color: g.badgeColor,
      resonanceScore: score,
      sentiment,
      frictionFlags,
      resonanceDrivers,
      suggestedEdit: `Lead with ${g.trustTriggers[0].toLowerCase()} and replace vague claims with measurable facts for ${g.shortName}.`,
    };
  });

  const overallHarmonyScore = Math.round(
    cohortScores.reduce((acc, c) => acc + c.resonanceScore, 0) / Math.max(cohortScores.length, 1)
  );

  const sanitized = inputText
    .replace(/\b(rockstar|10x|ninja)\b/gi, 'high-impact specialist')
    .replace(/\bwe are a family\b/gi, 'we are a collaborative, respectful team')
    .replace(/\bhustle hard\b/gi, 'deliver meaningful outcomes sustainably')
    .replace(/\bcompetitive salary based on experience\b/gi, 'transparent compensation band ($X–$Y) matched to scope');

  const unifiedRewrite =
    category === 'job_posting'
      ? `${sanitized}\n\n[GenOS Cross-Era Alignment]: Clear scope & measurable goals (Gen X/Boomers), transparent pay & sustainable hybrid rhythm (Millennials/Gen Z), and high-craft mentorship across cohorts.`
      : `${sanitized}\n\n[GenOS Cross-Era Polish]: Direct plainspoken clarity upfront, zero hollow buzzwords, concrete proof points, and clear next steps adaptable across generations.`;

  return { overallHarmonyScore, cohortScores, unifiedRewrite, aiMode: 'era-engine' };
}

/* -------------------------------------------------------------------------- */
/* 4. 2025–2069 FUTURE SCENARIO LAB                                           */
/* -------------------------------------------------------------------------- */
const ScenarioSchema = z.object({
  title: z.string(),
  headline: z.string(),
  educationOutlook: z.string(),
  careerLandscape: z.string(),
  socialNorms: z.string(),
  dailyInterface: z.string(),
  riskWatchouts: z.array(z.string()),
  emergingRoles: z.array(z.string()),
});

export async function generateFutureScenario(generationDoc, sliders) {
  const { aiAutonomy, spatialComputing, longevityWorkweek, climateUrbanShift } = sliders;

  const live = await callLiveJsonLLM({
    systemPrompt: `You are GenOS Future Scenario Modeler. Generate a grounded, vivid 2025–2069 forecast for ${generationDoc.name} (${generationDoc.startYear}-${generationDoc.endYear}) based on 4 macro-sliders (0-100). Return strict JSON: { "title", "headline", "educationOutlook", "careerLandscape", "socialNorms", "dailyInterface", "riskWatchouts": [2-3 strings], "emergingRoles": [3 job titles] }.`,
    userPrompt: `Target Cohort: ${generationDoc.name} (${generationDoc.startYear}-${generationDoc.endYear})\nTagline: ${generationDoc.tagline}\nSliders (0-100): AI Autonomy=${aiAutonomy}, Spatial/AR Computing=${spatialComputing}, Longevity & Flexible Workweek=${longevityWorkweek}, Climate & Urban Shift=${climateUrbanShift}`,
    schema: ScenarioSchema,
  });

  if (live) {
    return {
      targetGeneration: generationDoc.slug,
      targetName: generationDoc.name,
      yearWindow: `${generationDoc.startYear}–${generationDoc.endYear}`,
      sliders,
      ...live.data,
      aiMode: live.mode,
    };
  }

  // Deterministic multi-variable scenario engine
  const highAi = aiAutonomy >= 65;
  const highSpatial = spatialComputing >= 65;
  const highLongevity = longevityWorkweek >= 65;
  const highClimate = climateUrbanShift >= 65;

  const titleBySlug = {
    beta: highAi ? 'Ambient AI Childhood & Verified Craft Renaissance' : 'Balanced Human-Taught & Hybrid AI Classrooms',
    gamma: highSpatial ? 'Zero-Screen Spatial Cities & Holographic Commons' : 'Resilient Hybrid Bio-Digital Metropolises',
    delta: highClimate ? 'Biosphere-Restored Hubs & Multi-Century Stewardship' : 'Post-Scarcity Clean Compute & Orbital Horizons',
  };

  return {
    targetGeneration: generationDoc.slug,
    targetName: generationDoc.name,
    yearWindow: `${generationDoc.startYear}–${generationDoc.endYear}`,
    sliders,
    title: titleBySlug[generationDoc.slug] || `${generationDoc.name} Adaptive Horizon`,
    headline: `With AI autonomy at ${aiAutonomy}% and spatial computing at ${spatialComputing}%, ${generationDoc.name} (${generationDoc.startYear}–${generationDoc.endYear}) treats ${highAi ? 'autonomous agents' : 'human-in-the-loop tools'} as everyday civic infrastructure.`,
    educationOutlook: highAi
      ? `One-size-fits-all lectures disappear; personalized AI mentors adapt daily curricula while schools double down on hands-on debate, physical craft, and emotional resilience.`
      : `Blended studios pair human master teachers with structured digital sandboxes, emphasizing foundational reasoning before automation.`,
    careerLandscape: highLongevity
      ? `With a ${longevityWorkweek}% longevity & flexible workweek shift, 80-year multi-chapter careers normalize 4-day sprints, mid-career learning sabbaticals, and cross-era mentorship pods.`
      : `Compact specialized teams focus on systems design, physical robotics upkeep, ethical auditing, and creative direction.`,
    socialNorms: highSpatial
      ? `Flat pocket screens fade in prestige; live unscripted physical gatherings and shared holographic co-presence carry the highest social warmth.`
      : `Intentional "analog-first" third places thrive alongside curated digital communities focused on verified real-world identity.`,
    dailyInterface: highSpatial
      ? `Lightweight optical lenses and subtle voice/gesture cues project context directly onto physical tools—eliminating notification clutter.`
      : `Calm ambient displays and conversational agents summarize logistics at natural break points without demanding constant attention.`,
    riskWatchouts: [
      highAi ? 'Synthetic isolation if AI companions substitute for messy human friendships' : 'Skill polarization between AI-fluent and underserved districts',
      highClimate ? 'Rapid urban heat/grid adaptation pressures on legacy coastal infrastructure' : 'Transition friction between legacy regulatory laws and emerging tech',
      'Preserving cognitive independence and transparent data provenance',
    ],
    emergingRoles: [
      highAi ? 'Human Provenance & AI Alignment Auditor' : 'Collaborative Workflow Architect',
      highClimate ? 'Bioregional Microgrid & Rewilding Strategist' : 'Circular Materials Systems Lead',
      highSpatial ? 'Spatial Commons & Mixed-Reality Choreographer' : 'Intergenerational Longevity Coach',
    ],
    aiMode: 'era-engine',
  };
}

/* -------------------------------------------------------------------------- */
/* 5. DNA NARRATIVE SUMMARY                                                   */
/* -------------------------------------------------------------------------- */
export async function generateDnaNarrative(dnaResult) {
  const live = await callLiveJsonLLM({
    systemPrompt: `Write a crisp, encouraging, insightful 2-sentence behavioral summary explaining why a person born in ${dnaResult.birthYear} (${dnaResult.chronologicalName}) exhibits this Generational DNA mix. Return strict JSON: { "aiSummary": string }.`,
    userPrompt: JSON.stringify({
      birthYear: dnaResult.birthYear,
      chronological: dnaResult.chronologicalName,
      dominantBehavioral: dnaResult.dominantBehavioralName,
      cuspStatus: dnaResult.cuspStatus,
      eraDriftYears: dnaResult.eraDriftYears,
      topBreakdown: dnaResult.dnaBreakdown,
      scores: dnaResult.behavioralScores,
    }),
    schema: z.object({ aiSummary: z.string() }),
  });

  if (live) {
    return { aiSummary: live.data.aiSummary, aiMode: live.mode };
  }

  const driftDir =
    dnaResult.eraDriftYears > 3
      ? `${dnaResult.eraDriftYears} years forward toward newer cohorts`
      : dnaResult.eraDriftYears < -3
      ? `${Math.abs(dnaResult.eraDriftYears)} years grounded in classic earlier cohorts`
      : 'closely anchored to your chronological era';

  const aiSummary = `Chronologically ${dnaResult.chronologicalName} (${dnaResult.birthYear}${dnaResult.cuspStatus === 'cusper' ? ' — Cusp Boundary' : ''}), your habits pull ${driftDir}, led by ${dnaResult.dominantBehavioralName} (${dnaResult.dnaBreakdown[0]?.percentage}%) with AI Readiness at ${dnaResult.behavioralScores.aiReadiness}/100 and Autonomy at ${dnaResult.behavioralScores.autonomyDrive}/100.`;

  return { aiSummary, aiMode: 'era-engine' };
}
