-- GenOS PostgreSQL Relational Schema
-- Normalized tables with JSONB cultural traits and parameter-safe indexing

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  birth_year INTEGER DEFAULT 1998 CHECK (birth_year >= 1883 AND birth_year <= 2069),
  preferred_era_slug VARCHAR(40) DEFAULT 'default',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS generations (
  slug VARCHAR(40) PRIMARY KEY,
  rank INTEGER NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  short_name VARCHAR(60) NOT NULL,
  start_year INTEGER NOT NULL,
  end_year INTEGER NOT NULL,
  pew_range TEXT NOT NULL DEFAULT '',
  mccrindle_range TEXT NOT NULL DEFAULT '',
  boundary_note TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  era_descriptor TEXT NOT NULL DEFAULT '',
  is_speculative BOOLEAN NOT NULL DEFAULT FALSE,
  badge_color VARCHAR(20) NOT NULL,
  accent_color VARCHAR(20) NOT NULL,
  dark_accent VARCHAR(20) NOT NULL,
  communication_medium TEXT NOT NULL DEFAULT '',
  music TEXT NOT NULL DEFAULT '',
  core_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  historical_milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_artifacts JSONB NOT NULL DEFAULT '[]'::jsonb,
  slang_lexicon JSONB NOT NULL DEFAULT '[]'::jsonb,
  work_ethic TEXT NOT NULL DEFAULT '',
  trust_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
  friction_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  persona_voice TEXT NOT NULL DEFAULT '',
  behavioral_vector JSONB NOT NULL DEFAULT '{}'::jsonb,
  ui_theme JSONB NOT NULL DEFAULT '{}'::jsonb,
  embedding JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS debates (
  id TEXT PRIMARY KEY,
  topic VARCHAR(300) NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'Cross-Era Debate',
  participants JSONB NOT NULL DEFAULT '[]'::jsonb,
  responses JSONB NOT NULL DEFAULT '[]'::jsonb,
  synthesis JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_mode VARCHAR(40) NOT NULL DEFAULT 'era-engine',
  upvotes INTEGER NOT NULL DEFAULT 0,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name VARCHAR(80) NOT NULL DEFAULT 'Guest Explorer',
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dna_profiles (
  id TEXT PRIMARY KEY,
  display_name VARCHAR(80) NOT NULL DEFAULT 'Guest Explorer',
  birth_year INTEGER NOT NULL CHECK (birth_year >= 1883 AND birth_year <= 2069),
  chronological_slug VARCHAR(40) NOT NULL,
  chronological_name VARCHAR(120) NOT NULL,
  dominant_behavioral_slug VARCHAR(40) NOT NULL,
  dominant_behavioral_name VARCHAR(120) NOT NULL,
  cusp_status VARCHAR(20) NOT NULL DEFAULT 'core',
  cusp_neighbors JSONB NOT NULL DEFAULT '[]'::jsonb,
  era_drift_years INTEGER NOT NULL DEFAULT 0,
  archetype_title VARCHAR(120) NOT NULL DEFAULT '',
  ai_summary TEXT NOT NULL DEFAULT '',
  dna_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  behavioral_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stress_tests (
  id TEXT PRIMARY KEY,
  title VARCHAR(100) NOT NULL DEFAULT 'Message Check',
  category VARCHAR(40) NOT NULL DEFAULT 'general',
  input_text TEXT NOT NULL,
  target_generations JSONB NOT NULL DEFAULT '[]'::jsonb,
  overall_harmony_score INTEGER NOT NULL DEFAULT 0,
  cohort_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
  unified_rewrite TEXT NOT NULL DEFAULT '',
  ai_mode VARCHAR(40) NOT NULL DEFAULT 'era-engine',
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scenario_forecasts (
  id TEXT PRIMARY KEY,
  target_generation VARCHAR(40) NOT NULL,
  target_name VARCHAR(120) NOT NULL DEFAULT '',
  year_window VARCHAR(40) NOT NULL DEFAULT '',
  sliders JSONB NOT NULL DEFAULT '{}'::jsonb,
  title VARCHAR(160) NOT NULL,
  headline TEXT NOT NULL DEFAULT '',
  education_outlook TEXT NOT NULL DEFAULT '',
  career_landscape TEXT NOT NULL DEFAULT '',
  social_norms TEXT NOT NULL DEFAULT '',
  daily_interface TEXT NOT NULL DEFAULT '',
  risk_watchouts JSONB NOT NULL DEFAULT '[]'::jsonb,
  emerging_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_mode VARCHAR(40) NOT NULL DEFAULT 'era-engine',
  upvotes INTEGER NOT NULL DEFAULT 0,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name VARCHAR(80) NOT NULL DEFAULT 'Futurist Guest',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generations_rank ON generations(rank);
CREATE INDEX IF NOT EXISTS idx_debates_public_created ON debates(is_public, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dna_profiles_created ON dna_profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dna_profiles_user ON dna_profiles(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stress_tests_created ON stress_tests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scenario_forecasts_created ON scenario_forecasts(created_at DESC);
