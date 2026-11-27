/**
 * 8 scenario-based behavioral assessment questions for the CuspLab DNA Profiler.
 * Each option applies normalized target tendencies across our 6 behavioral dimensions:
 * digitalNative, institutionalTrust, collectivism, aiReadiness, mediaVelocity, autonomyDrive
 */
export const DNA_QUESTIONS = [
  {
    id: 'q1_problem_solving',
    prompt: 'You hit an unfamiliar technical or bureaucratic problem at 11 PM. What is your first instinct?',
    subtitle: 'Measures digital fluency vs. manual/institutional self-reliance',
    options: [
      {
        id: 'a',
        label: 'Call a trusted expert, read the official manual, or ask someone experienced tomorrow morning.',
        tag: 'Structured & Human-First',
        vector: { digitalNative: 25, institutionalTrust: 82, collectivism: 72, aiReadiness: 22, mediaVelocity: 25, autonomyDrive: 48 },
      },
      {
        id: 'b',
        label: 'Open 12 browser tabs, dig through forums/docs, and MacGyver a fix solo.',
        tag: 'Resourceful DIY',
        vector: { digitalNative: 72, institutionalTrust: 38, collectivism: 42, aiReadiness: 60, mediaVelocity: 58, autonomyDrive: 90 },
      },
      {
        id: 'c',
        label: 'Watch a 45-second visual walkthrough or drop the question in a Discord/community chat.',
        tag: 'Social High-Velocity',
        vector: { digitalNative: 94, institutionalTrust: 35, collectivism: 68, aiReadiness: 82, mediaVelocity: 94, autonomyDrive: 76 },
      },
      {
        id: 'd',
        label: 'Spin up an AI agent with context, verify its reasoning step-by-step, and automate the fix.',
        tag: 'AI-Native Orchestrator',
        vector: { digitalNative: 100, institutionalTrust: 48, collectivism: 65, aiReadiness: 100, mediaVelocity: 88, autonomyDrive: 84 },
      },
    ],
  },
  {
    id: 'q2_work_culture',
    prompt: 'Which team culture helps you produce your absolute best work?',
    subtitle: 'Measures autonomy drive vs. collective structure',
    options: [
      {
        id: 'a',
        label: 'Clear hierarchy, lifelong stability, predictable rituals, and visible respect for loyalty.',
        tag: 'Civic Stewardship',
        vector: { digitalNative: 20, institutionalTrust: 86, collectivism: 84, aiReadiness: 28, mediaVelocity: 24, autonomyDrive: 38 },
      },
      {
        id: 'b',
        label: 'Give me clear goals and zero micromanagement—judge me purely on what I ship.',
        tag: 'Radical Autonomy',
        vector: { digitalNative: 66, institutionalTrust: 32, collectivism: 38, aiReadiness: 68, mediaVelocity: 55, autonomyDrive: 94 },
      },
      {
        id: 'c',
        label: 'Mission-driven async collaboration with transparent feedback and real societal purpose.',
        tag: 'Purpose-Led Async',
        vector: { digitalNative: 84, institutionalTrust: 46, collectivism: 72, aiReadiness: 80, mediaVelocity: 76, autonomyDrive: 74 },
      },
      {
        id: 'd',
        label: 'Fluid, multi-generational project pods enhanced by AI co-pilots and short deep-focus sprints.',
        tag: 'Adaptive Symbiosis',
        vector: { digitalNative: 98, institutionalTrust: 58, collectivism: 84, aiReadiness: 98, mediaVelocity: 86, autonomyDrive: 80 },
      },
    ],
  },
  {
    id: 'q3_news_trust',
    prompt: 'A dramatic global headline breaks. How do you decide if it is actually true?',
    subtitle: 'Measures institutional trust & verification style',
    options: [
      {
        id: 'a',
        label: 'Wait for established newspapers of record, official briefings, and reputable journalists.',
        tag: 'Institutional Anchor',
        vector: { digitalNative: 28, institutionalTrust: 85, collectivism: 70, aiReadiness: 30, mediaVelocity: 28, autonomyDrive: 45 },
      },
      {
        id: 'b',
        label: 'Cross-check three competing outlets, look at primary numbers, and stay skeptical of everyone.',
        tag: 'Skeptical Analyst',
        vector: { digitalNative: 65, institutionalTrust: 34, collectivism: 44, aiReadiness: 64, mediaVelocity: 54, autonomyDrive: 86 },
      },
      {
        id: 'c',
        label: 'Check independent creators, live eyewitness clips, and community fact-check threads.',
        tag: 'Peer-Verified Pulse',
        vector: { digitalNative: 92, institutionalTrust: 28, collectivism: 66, aiReadiness: 82, mediaVelocity: 94, autonomyDrive: 78 },
      },
      {
        id: 'd',
        label: 'Inspect cryptographic provenance, primary sensor/dataset feeds, and multi-model synthesis.',
        tag: 'Provenance-First',
        vector: { digitalNative: 100, institutionalTrust: 52, collectivism: 78, aiReadiness: 99, mediaVelocity: 86, autonomyDrive: 82 },
      },
    ],
  },
  {
    id: 'q4_communication',
    prompt: 'How do you prefer people deliver important updates to you?',
    subtitle: 'Measures media velocity & communication format',
    options: [
      {
        id: 'a',
        label: 'A thoughtful phone call or structured written memo with proper context.',
        tag: 'High-Context Classic',
        vector: { digitalNative: 28, institutionalTrust: 74, collectivism: 66, aiReadiness: 32, mediaVelocity: 24, autonomyDrive: 52 },
      },
      {
        id: 'b',
        label: 'Three bullet points in an email or Slack message—skip the small talk.',
        tag: 'Zero-Fluff Direct',
        vector: { digitalNative: 68, institutionalTrust: 42, collectivism: 45, aiReadiness: 66, mediaVelocity: 60, autonomyDrive: 86 },
      },
      {
        id: 'c',
        label: 'A fast Loom video, voice note, or crisp visual thread I can consume at 1.5x speed.',
        tag: 'Multimedia Rapid',
        vector: { digitalNative: 92, institutionalTrust: 40, collectivism: 64, aiReadiness: 86, mediaVelocity: 95, autonomyDrive: 78 },
      },
      {
        id: 'd',
        label: 'An ambient AI briefing distilled to my current focus mode with interactive drill-downs.',
        tag: 'Intent-Driven Ambient',
        vector: { digitalNative: 100, institutionalTrust: 54, collectivism: 74, aiReadiness: 100, mediaVelocity: 90, autonomyDrive: 82 },
      },
    ],
  },
  {
    id: 'q5_ai_reaction',
    prompt: 'An AI assistant completes a creative draft for you in 4 seconds—and it is surprisingly good. Your gut reaction?',
    subtitle: 'Measures AI readiness & authorship values',
    options: [
      {
        id: 'a',
        label: 'Uneasy—true value comes from human sweat, craft, and earned experience.',
        tag: 'Human-Craft Purist',
        vector: { digitalNative: 24, institutionalTrust: 68, collectivism: 66, aiReadiness: 16, mediaVelocity: 26, autonomyDrive: 62 },
      },
      {
        id: 'b',
        label: 'Useful starting skeleton, though I will rewrite 70% of it so it matches my own voice.',
        tag: 'Pragmatic Editor',
        vector: { digitalNative: 70, institutionalTrust: 44, collectivism: 50, aiReadiness: 72, mediaVelocity: 62, autonomyDrive: 84 },
      },
      {
        id: 'c',
        label: 'Awesome leverage—iterate rapidly with prompts, remix visuals, and ship 3x faster.',
        tag: 'High-Velocity Co-Creator',
        vector: { digitalNative: 94, institutionalTrust: 38, collectivism: 62, aiReadiness: 94, mediaVelocity: 92, autonomyDrive: 82 },
      },
      {
        id: 'd',
        label: 'Expected baseline—my real job is system taste, ethics auditing, and human resonance.',
        tag: 'Post-AI Steward',
        vector: { digitalNative: 100, institutionalTrust: 56, collectivism: 82, aiReadiness: 100, mediaVelocity: 86, autonomyDrive: 82 },
      },
    ],
  },
  {
    id: 'q6_financial_view',
    prompt: 'What does "financial security" look like to you over the next 20 years?',
    subtitle: 'Measures risk appetite, collectivism, & horizon',
    options: [
      {
        id: 'a',
        label: 'Zero debt, owning tangible assets, steady savings, and protecting family stability.',
        tag: 'Steadfast Saver',
        vector: { digitalNative: 22, institutionalTrust: 78, collectivism: 80, aiReadiness: 26, mediaVelocity: 24, autonomyDrive: 48 },
      },
      {
        id: 'b',
        label: 'Index funds, transferable skills, and never depending entirely on one employer.',
        tag: 'Independent Hedger',
        vector: { digitalNative: 66, institutionalTrust: 40, collectivism: 44, aiReadiness: 68, mediaVelocity: 56, autonomyDrive: 88 },
      },
      {
        id: 'c',
        label: 'Multiple income streams, creator/equity upside, and geographic freedom.',
        tag: 'Portfolio Nomad',
        vector: { digitalNative: 90, institutionalTrust: 32, collectivism: 56, aiReadiness: 88, mediaVelocity: 88, autonomyDrive: 88 },
      },
      {
        id: 'd',
        label: 'Shared community resilience, clean-tech cooperatives, and lifelong adaptability.',
        tag: 'Long-Horizon Co-Steward',
        vector: { digitalNative: 96, institutionalTrust: 62, collectivism: 90, aiReadiness: 96, mediaVelocity: 80, autonomyDrive: 76 },
      },
    ],
  },
  {
    id: 'q7_social_change',
    prompt: 'How do you think meaningful societal change actually happens?',
    subtitle: 'Measures civic duty vs. decentralized movement mindset',
    options: [
      {
        id: 'a',
        label: 'Through neighborhood service, voting, strong families, and enduring civic institutions.',
        tag: 'Civic Builder',
        vector: { digitalNative: 24, institutionalTrust: 84, collectivism: 88, aiReadiness: 28, mediaVelocity: 26, autonomyDrive: 42 },
      },
      {
        id: 'b',
        label: 'Quietly building better tools and businesses while tuning out ideological noise.',
        tag: 'Builder Pragmatist',
        vector: { digitalNative: 72, institutionalTrust: 36, collectivism: 44, aiReadiness: 76, mediaVelocity: 58, autonomyDrive: 88 },
      },
      {
        id: 'c',
        label: 'Viral collective awareness, grassroots boycotts, and holding leaders publicly accountable.',
        tag: 'Networked Activist',
        vector: { digitalNative: 94, institutionalTrust: 28, collectivism: 76, aiReadiness: 86, mediaVelocity: 94, autonomyDrive: 78 },
      },
      {
        id: 'd',
        label: 'Combining planetary data-twins, cross-generational policy, and open science.',
        tag: 'Deep-Time Systems',
        vector: { digitalNative: 98, institutionalTrust: 64, collectivism: 90, aiReadiness: 99, mediaVelocity: 82, autonomyDrive: 78 },
      },
    ],
  },
  {
    id: 'q8_nostalgia_future',
    prompt: 'If you had a one-way weekend pass on a time machine, where would you spend it?',
    subtitle: 'Measures temporal curiosity & cultural affinity',
    options: [
      {
        id: 'a',
        label: '1920s–1950s: Paris salons, golden-age radio broadcasts, and bustling mid-century towns.',
        tag: 'Classic Heritage',
        vector: { digitalNative: 18, institutionalTrust: 74, collectivism: 78, aiReadiness: 22, mediaVelocity: 22, autonomyDrive: 52 },
      },
      {
        id: 'b',
        label: '1975–1995: Analog arcades, vinyl shops, early BBS forums, and pre-smartphone summers.',
        tag: 'Analog Sweet Spot',
        vector: { digitalNative: 58, institutionalTrust: 42, collectivism: 52, aiReadiness: 56, mediaVelocity: 54, autonomyDrive: 84 },
      },
      {
        id: 'c',
        label: '2012–2026: Peak creator energy, hackathons, global remix culture, and live AI breakthroughs.',
        tag: 'Hyper-Present Pulse',
        vector: { digitalNative: 95, institutionalTrust: 38, collectivism: 66, aiReadiness: 92, mediaVelocity: 94, autonomyDrive: 80 },
      },
      {
        id: 'd',
        label: '2055–2069: Restored biosphere cities, holographic collaboration, and orbital research hubs.',
        tag: 'Delta Horizon',
        vector: { digitalNative: 100, institutionalTrust: 64, collectivism: 88, aiReadiness: 100, mediaVelocity: 86, autonomyDrive: 82 },
      },
    ],
  },
];
