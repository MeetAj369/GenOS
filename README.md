# GenOS — Generational Intelligence & Chrono-Cultural OS

> **ChronoShift + CuspLab** unified into a full-stack **MERN + MongoDB + AI** web platform exploring **11 human generations across 186 years (1883–2069)** — from the *Lost Generation* through *Generation Delta*.

## Key Features
1. **ChronoShift Dynamic Era UI Engine**: Switch the entire application's CSS design tokens, typography, card geometry, and textures across **11 distinct eras** (1890s broadsheet paper, 1989 CRT terminal, 2023 neo-kinetic dark, 2065 holographic HUD, etc.).
2. **Chrono-Explorer & Pew vs. McCrindle Cusp Lookup**: Instant birth-year classifier (`1883–2069`), boundary/cusp overlap detection, and semantic vector search across historical milestones, tech artifacts, and era slang.
3. **Council of 11 (Streaming SSE AI Debate Arena)**: Convene 2–6 generations in real time over Server-Sent Events (SSE), grounded in MongoDB generation profiles, plus an AI Moderator Consensus & Bridge synthesis and community upvotes.
4. **Cross-Era Message Translator**: Transform modern messages, pitches, or emails into era-native formats (1918 Telegraph, 1943 Airmail, 1997 Zero-Fluff Email, 2024 Discord Ping, 2062 Shared Node) with cultural swap explanations.
5. **CuspLab Behavioral DNA Profiler & Global Analytics**: 8-scenario assessment scoring a 6D behavioral vector (`digitalNative`, `institutionalTrust`, `collectivism`, `aiReadiness`, `mediaVelocity`, `autonomyDrive`), SVG Radar Chart comparison, Era Drift calculation, and live MongoDB `$facet` aggregation analytics.
6. **Message & Policy Stress-Tester**: Audit job descriptions, marketing copy, or workplace policies against selected generations to catch friction flags and generate a unified rewrite.
7. **2025–2069 Future Scenario Lab (Beta, Gamma, Delta)**: Interactive macro-slider simulator forecasting education, careers, social norms, and human interfaces for 2025–2069 cohorts.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Custom SVG Radar Charts, CSS Custom Properties Theme Engine
- **Backend**: Node.js, Express, Zod validation, JWT + bcryptjs authentication, SSE Streaming, Helmet & Rate Limiting
- **Database**: MongoDB & Mongoose (`Generation`, `Debate`, `DnaProfile`, `StressTest`, `ScenarioForecast`, `User`) + zero-config `mongodb-memory-server` fallback when `MONGODB_URI` is not set
- **AI Layer**: Hybrid Dual-Mode Engine — supports **Gemini API** or **OpenAI-compatible APIs** with structured JSON validation + automatic fallback to the local RAG & vector/lexical **GenOS Smart Era Engine**

## Quick Start
```bash
# 1. Install dependencies (root, server, client)
npm run install:all

# 2. Optional: copy .env.example to .env and add MONGODB_URI / GEMINI_API_KEY / OPENAI_API_KEY
# (Works out-of-the-box without external keys using in-memory MongoDB + Smart Era Engine!)

# 3. Run full-stack dev server (Express API on :5000 + Vite React on :5173)
npm run dev
```

## Production Build
```bash
npm run build
npm start
```
