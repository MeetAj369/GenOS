import crypto from 'node:crypto';
import { isPostgresActive } from '../config/db.js';
import { getPgPool } from './pgClient.js';
import { User } from '../models/User.js';
import { Generation } from '../models/Generation.js';
import { Debate } from '../models/Debate.js';
import { DnaProfile } from '../models/DnaProfile.js';
import { StressTest } from '../models/StressTest.js';
import { ScenarioForecast } from '../models/ScenarioForecast.js';

function mapUserRow(r) {
  if (!r) return null;
  return {
    _id: r.id,
    id: r.id,
    name: r.name,
    email: r.email,
    passwordHash: r.password_hash,
    birthYear: r.birth_year,
    preferredEraSlug: r.preferred_era_slug,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapGenerationRow(r, includeEmbedding = false) {
  if (!r) return null;
  const obj = {
    _id: r.slug,
    slug: r.slug,
    rank: r.rank,
    name: r.name,
    shortName: r.short_name,
    startYear: r.start_year,
    endYear: r.end_year,
    pewRange: r.pew_range,
    mccrindleRange: r.mccrindle_range,
    boundaryNote: r.boundary_note,
    tagline: r.tagline,
    eraDescriptor: r.era_descriptor,
    isSpeculative: r.is_speculative,
    badgeColor: r.badge_color,
    accentColor: r.accent_color,
    darkAccent: r.dark_accent,
    communicationMedium: r.communication_medium,
    music: r.music,
    coreValues: r.core_values || [],
    historicalMilestones: r.historical_milestones || [],
    techArtifacts: r.tech_artifacts || [],
    slangLexicon: r.slang_lexicon || [],
    workEthic: r.work_ethic,
    trustTriggers: r.trust_triggers || [],
    frictionPoints: r.friction_points || [],
    personaVoice: r.persona_voice,
    behavioralVector: r.behavioral_vector || {},
    uiTheme: r.ui_theme || {},
    createdAt: r.created_at,
  };
  if (includeEmbedding) obj.embedding = r.embedding || [];
  return obj;
}

function mapDebateRow(r) {
  if (!r) return null;
  return {
    _id: r.id,
    id: r.id,
    topic: r.topic,
    category: r.category,
    participants: r.participants || [],
    responses: r.responses || [],
    synthesis: r.synthesis || {},
    aiMode: r.ai_mode,
    upvotes: r.upvotes,
    userId: r.user_id,
    authorName: r.author_name,
    isPublic: r.is_public,
    createdAt: r.created_at,
  };
}

function mapDnaProfileRow(r) {
  if (!r) return null;
  return {
    _id: r.id,
    id: r.id,
    displayName: r.display_name,
    birthYear: r.birth_year,
    chronologicalSlug: r.chronological_slug,
    chronologicalName: r.chronological_name,
    dominantBehavioralSlug: r.dominant_behavioral_slug,
    dominantBehavioralName: r.dominant_behavioral_name,
    cuspStatus: r.cusp_status,
    cuspNeighbors: r.cusp_neighbors || [],
    eraDriftYears: r.era_drift_years,
    archetypeTitle: r.archetype_title,
    aiSummary: r.ai_summary,
    dnaBreakdown: r.dna_breakdown || [],
    behavioralScores: r.behavioral_scores || {},
    answers: r.answers || {},
    userId: r.user_id,
    createdAt: r.created_at,
  };
}

function mapStressTestRow(r) {
  if (!r) return null;
  return {
    _id: r.id,
    id: r.id,
    title: r.title,
    category: r.category,
    inputText: r.input_text,
    targetGenerations: r.target_generations || [],
    overallHarmonyScore: r.overall_harmony_score,
    cohortScores: r.cohort_scores || [],
    unifiedRewrite: r.unified_rewrite,
    aiMode: r.ai_mode,
    userId: r.user_id,
    createdAt: r.created_at,
  };
}

function mapScenarioRow(r) {
  if (!r) return null;
  return {
    _id: r.id,
    id: r.id,
    targetGeneration: r.target_generation,
    targetName: r.target_name,
    yearWindow: r.year_window,
    sliders: r.sliders || {},
    title: r.title,
    headline: r.headline,
    educationOutlook: r.education_outlook,
    careerLandscape: r.career_landscape,
    socialNorms: r.social_norms,
    dailyInterface: r.daily_interface,
    riskWatchouts: r.risk_watchouts || [],
    emergingRoles: r.emerging_roles || [],
    aiMode: r.ai_mode,
    upvotes: r.upvotes,
    userId: r.user_id,
    authorName: r.author_name,
    createdAt: r.created_at,
  };
}

export const usersRepo = {
  async findByEmail(email) {
    const clean = String(email).toLowerCase();
    if (!isPostgresActive()) return User.findOne({ email: clean });
    const { rows } = await getPgPool().query('SELECT * FROM users WHERE email = $1 LIMIT 1', [clean]);
    return mapUserRow(rows[0]);
  },

  async findById(id) {
    if (!isPostgresActive()) return User.findById(id).select('-passwordHash');
    const { rows } = await getPgPool().query('SELECT * FROM users WHERE id = $1 LIMIT 1', [String(id)]);
    const mapped = mapUserRow(rows[0]);
    if (mapped) delete mapped.passwordHash;
    return mapped;
  },

  async create({ name, email, passwordHash, birthYear = 1998 }) {
    const cleanEmail = String(email).toLowerCase();
    if (!isPostgresActive()) {
      return User.create({ name, email: cleanEmail, passwordHash, birthYear });
    }
    const id = crypto.randomUUID();
    const { rows } = await getPgPool().query(
      `INSERT INTO users (id, name, email, password_hash, birth_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, name, cleanEmail, passwordHash, birthYear]
    );
    return mapUserRow(rows[0]);
  },

  async updatePreferences(id, { preferredEraSlug, birthYear }) {
    if (!isPostgresActive()) {
      const update = {};
      if (typeof preferredEraSlug === 'string') update.preferredEraSlug = preferredEraSlug;
      if (birthYear) update.birthYear = Number(birthYear);
      return User.findByIdAndUpdate(id, update, { new: true }).select('-passwordHash');
    }
    const sets = ['updated_at = NOW()'];
    const vals = [];
    if (typeof preferredEraSlug === 'string') {
      vals.push(preferredEraSlug);
      sets.push(`preferred_era_slug = $${vals.length}`);
    }
    if (birthYear && Number(birthYear) >= 1883 && Number(birthYear) <= 2069) {
      vals.push(Number(birthYear));
      sets.push(`birth_year = $${vals.length}`);
    }
    vals.push(String(id));
    const { rows } = await getPgPool().query(
      `UPDATE users SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`,
      vals
    );
    const mapped = mapUserRow(rows[0]);
    if (mapped) delete mapped.passwordHash;
    return mapped;
  },
};

export const generationsRepo = {
  async count() {
    if (!isPostgresActive()) return Generation.countDocuments();
    const { rows } = await getPgPool().query('SELECT COUNT(*)::int AS cnt FROM generations');
    return rows[0].cnt;
  },

  async insertMany(docs) {
    if (!isPostgresActive()) return Generation.insertMany(docs);
    const pool = getPgPool();
    for (const g of docs) {
      await pool.query(
        `INSERT INTO generations (
          slug, rank, name, short_name, start_year, end_year, pew_range, mccrindle_range,
          boundary_note, tagline, era_descriptor, is_speculative, badge_color, accent_color,
          dark_accent, communication_medium, music, core_values, historical_milestones,
          tech_artifacts, slang_lexicon, work_ethic, trust_triggers, friction_points,
          persona_voice, behavioral_vector, ui_theme, embedding
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18::jsonb, $19::jsonb,
          $20::jsonb, $21::jsonb, $22, $23::jsonb, $24::jsonb,
          $25, $26::jsonb, $27::jsonb, $28::jsonb
        ) ON CONFLICT (slug) DO NOTHING`,
        [
          g.slug, g.rank, g.name, g.shortName, g.startYear, g.endYear, g.pewRange || '', g.mccrindleRange || '',
          g.boundaryNote || '', g.tagline || '', g.eraDescriptor || '', Boolean(g.isSpeculative), g.badgeColor, g.accentColor,
          g.darkAccent, g.communicationMedium || '', g.music || '', JSON.stringify(g.coreValues || []), JSON.stringify(g.historicalMilestones || []),
          JSON.stringify(g.techArtifacts || []), JSON.stringify(g.slangLexicon || []), g.workEthic || '', JSON.stringify(g.trustTriggers || []), JSON.stringify(g.frictionPoints || []),
          g.personaVoice || '', JSON.stringify(g.behavioralVector || {}), JSON.stringify(g.uiTheme || {}), JSON.stringify(g.embedding || []),
        ]
      );
    }
    return docs;
  },

  async findAllSorted({ slugs = null, includeEmbedding = false } = {}) {
    if (!isPostgresActive()) {
      const filter = Array.isArray(slugs) ? { slug: { $in: slugs } } : {};
      const q = Generation.find(filter).sort({ rank: 1 });
      if (!includeEmbedding) q.select('-embedding');
      const docs = await q;
      return includeEmbedding ? docs.map((d) => d.toObject()) : docs;
    }
    const pool = getPgPool();
    if (Array.isArray(slugs)) {
      const { rows } = await pool.query(
        'SELECT * FROM generations WHERE slug = ANY($1::text[]) ORDER BY rank ASC',
        [slugs]
      );
      return rows.map((r) => mapGenerationRow(r, includeEmbedding));
    }
    const { rows } = await pool.query('SELECT * FROM generations ORDER BY rank ASC');
    return rows.map((r) => mapGenerationRow(r, includeEmbedding));
  },

  async findBySlug(slug) {
    if (!isPostgresActive()) return Generation.findOne({ slug }).select('-embedding');
    const { rows } = await getPgPool().query('SELECT * FROM generations WHERE slug = $1 LIMIT 1', [slug]);
    return mapGenerationRow(rows[0], false);
  },
};

export const debatesRepo = {
  async count() {
    if (!isPostgresActive()) return Debate.countDocuments();
    const { rows } = await getPgPool().query('SELECT COUNT(*)::int AS cnt FROM debates');
    return rows[0].cnt;
  },

  async insertMany(docs) {
    if (!isPostgresActive()) return Debate.insertMany(docs);
    for (const d of docs) await debatesRepo.create(d);
    return docs;
  },

  async findPublic(limit = 20) {
    if (!isPostgresActive()) {
      return Debate.find({ isPublic: true }).sort({ createdAt: -1 }).limit(limit);
    }
    const { rows } = await getPgPool().query(
      'SELECT * FROM debates WHERE is_public = TRUE ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    return rows.map(mapDebateRow);
  },

  async create(d) {
    if (!isPostgresActive()) return Debate.create(d);
    const id = d.id || crypto.randomUUID();
    const { rows } = await getPgPool().query(
      `INSERT INTO debates (
        id, topic, category, participants, responses, synthesis, ai_mode, upvotes, user_id, author_name, is_public
      ) VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        id,
        d.topic,
        d.category || 'Cross-Era Debate',
        JSON.stringify(d.participants || []),
        JSON.stringify(d.responses || []),
        JSON.stringify(d.synthesis || {}),
        d.aiMode || 'era-engine',
        d.upvotes || 0,
        d.userId ? String(d.userId) : null,
        d.authorName || 'Guest Explorer',
        d.isPublic !== false,
      ]
    );
    return mapDebateRow(rows[0]);
  },

  async upvoteById(id) {
    if (!isPostgresActive()) {
      return Debate.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true });
    }
    const { rows } = await getPgPool().query(
      'UPDATE debates SET upvotes = upvotes + 1 WHERE id = $1 RETURNING *',
      [String(id)]
    );
    return mapDebateRow(rows[0]);
  },

  async findById(id) {
    if (!isPostgresActive()) return Debate.findById(id);
    const { rows } = await getPgPool().query('SELECT * FROM debates WHERE id = $1 LIMIT 1', [String(id)]);
    return mapDebateRow(rows[0]);
  },

  async deleteById(id) {
    if (!isPostgresActive()) {
      const doc = await Debate.findById(id);
      if (doc) await doc.deleteOne();
      return Boolean(doc);
    }
    const res = await getPgPool().query('DELETE FROM debates WHERE id = $1', [String(id)]);
    return res.rowCount > 0;
  },
};

export const dnaRepo = {
  async count() {
    if (!isPostgresActive()) return DnaProfile.countDocuments();
    const { rows } = await getPgPool().query('SELECT COUNT(*)::int AS cnt FROM dna_profiles');
    return rows[0].cnt;
  },

  async insertMany(docs) {
    if (!isPostgresActive()) return DnaProfile.insertMany(docs);
    for (const p of docs) await dnaRepo.create(p);
    return docs;
  },

  async create(p) {
    if (!isPostgresActive()) return DnaProfile.create(p);
    const id = p.id || crypto.randomUUID();
    const { rows } = await getPgPool().query(
      `INSERT INTO dna_profiles (
        id, display_name, birth_year, chronological_slug, chronological_name,
        dominant_behavioral_slug, dominant_behavioral_name, cusp_status, cusp_neighbors,
        era_drift_years, archetype_title, ai_summary, dna_breakdown, behavioral_scores,
        answers, user_id
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9::jsonb,
        $10, $11, $12, $13::jsonb, $14::jsonb,
        $15::jsonb, $16
      ) RETURNING *`,
      [
        id,
        p.displayName || 'Guest Explorer',
        p.birthYear,
        p.chronologicalSlug,
        p.chronologicalName,
        p.dominantBehavioralSlug,
        p.dominantBehavioralName,
        p.cuspStatus || 'core',
        JSON.stringify(p.cuspNeighbors || []),
        p.eraDriftYears || 0,
        p.archetypeTitle || '',
        p.aiSummary || '',
        JSON.stringify(p.dnaBreakdown || []),
        JSON.stringify(p.behavioralScores || {}),
        JSON.stringify(p.answers || {}),
        p.userId ? String(p.userId) : null,
      ]
    );
    return mapDnaProfileRow(rows[0]);
  },

  async findByUser(userId, limit = 20) {
    if (!isPostgresActive()) {
      return DnaProfile.find({ userId }).sort({ createdAt: -1 }).limit(limit);
    }
    const { rows } = await getPgPool().query(
      'SELECT * FROM dna_profiles WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [String(userId), limit]
    );
    return rows.map(mapDnaProfileRow);
  },

  async getAnalytics() {
    if (!isPostgresActive()) {
      const [stats] = await DnaProfile.aggregate([
        {
          $facet: {
            summary: [
              {
                $group: {
                  _id: null,
                  totalProfiles: { $sum: 1 },
                  avgDriftYears: { $avg: '$eraDriftYears' },
                  avgAiReadiness: { $avg: '$behavioralScores.aiReadiness' },
                  avgAutonomy: { $avg: '$behavioralScores.autonomyDrive' },
                  avgDigitalNative: { $avg: '$behavioralScores.digitalNative' },
                  avgInstitutionalTrust: { $avg: '$behavioralScores.institutionalTrust' },
                },
              },
            ],
            cuspBreakdown: [{ $group: { _id: '$cuspStatus', count: { $sum: 1 } } }],
            byChronological: [
              {
                $group: {
                  _id: '$chronologicalName',
                  count: { $sum: 1 },
                  avgAi: { $avg: '$behavioralScores.aiReadiness' },
                },
              },
              { $sort: { count: -1 } },
            ],
            byDominantBehavioral: [
              { $group: { _id: '$dominantBehavioralName', count: { $sum: 1 } } },
              { $sort: { count: -1 } },
            ],
            recentProfiles: [
              { $sort: { createdAt: -1 } },
              { $limit: 8 },
              {
                $project: {
                  displayName: 1,
                  birthYear: 1,
                  chronologicalName: 1,
                  dominantBehavioralName: 1,
                  cuspStatus: 1,
                  eraDriftYears: 1,
                  archetypeTitle: 1,
                  dnaBreakdown: 1,
                  createdAt: 1,
                },
              },
            ],
          },
        },
      ]);
      return {
        summary: stats?.summary?.[0] || { totalProfiles: 0, avgDriftYears: 0 },
        cuspBreakdown: stats?.cuspBreakdown || [],
        byChronological: stats?.byChronological || [],
        byDominantBehavioral: stats?.byDominantBehavioral || [],
        recentProfiles: stats?.recentProfiles || [],
      };
    }

    const pool = getPgPool();
    const [sumRes, cuspRes, chronoRes, domRes, recentRes] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*)::int AS "totalProfiles",
          COALESCE(AVG(era_drift_years)::float, 0) AS "avgDriftYears",
          COALESCE(AVG((behavioral_scores->>'aiReadiness')::numeric)::float, 0) AS "avgAiReadiness",
          COALESCE(AVG((behavioral_scores->>'autonomyDrive')::numeric)::float, 0) AS "avgAutonomy",
          COALESCE(AVG((behavioral_scores->>'digitalNative')::numeric)::float, 0) AS "avgDigitalNative",
          COALESCE(AVG((behavioral_scores->>'institutionalTrust')::numeric)::float, 0) AS "avgInstitutionalTrust"
        FROM dna_profiles
      `),
      pool.query(`SELECT cusp_status AS _id, COUNT(*)::int AS count FROM dna_profiles GROUP BY cusp_status`),
      pool.query(`
        SELECT
          chronological_name AS _id,
          COUNT(*)::int AS count,
          COALESCE(AVG((behavioral_scores->>'aiReadiness')::numeric)::float, 0) AS "avgAi"
        FROM dna_profiles
        GROUP BY chronological_name
        ORDER BY count DESC
      `),
      pool.query(`
        SELECT dominant_behavioral_name AS _id, COUNT(*)::int AS count
        FROM dna_profiles
        GROUP BY dominant_behavioral_name
        ORDER BY count DESC
      `),
      pool.query('SELECT * FROM dna_profiles ORDER BY created_at DESC LIMIT 8'),
    ]);

    return {
      summary: sumRes.rows[0] || { totalProfiles: 0, avgDriftYears: 0 },
      cuspBreakdown: cuspRes.rows,
      byChronological: chronoRes.rows,
      byDominantBehavioral: domRes.rows,
      recentProfiles: recentRes.rows.map(mapDnaProfileRow),
    };
  },
};

export const stressRepo = {
  async count() {
    if (!isPostgresActive()) return StressTest.countDocuments();
    const { rows } = await getPgPool().query('SELECT COUNT(*)::int AS cnt FROM stress_tests');
    return rows[0].cnt;
  },

  async findRecent(limit = 15) {
    if (!isPostgresActive()) {
      return StressTest.find().sort({ createdAt: -1 }).limit(limit);
    }
    const { rows } = await getPgPool().query(
      'SELECT * FROM stress_tests ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    return rows.map(mapStressTestRow);
  },

  async create(s) {
    if (!isPostgresActive()) return StressTest.create(s);
    const id = s.id || crypto.randomUUID();
    const { rows } = await getPgPool().query(
      `INSERT INTO stress_tests (
        id, title, category, input_text, target_generations, overall_harmony_score,
        cohort_scores, unified_rewrite, ai_mode, user_id
      ) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8, $9, $10)
      RETURNING *`,
      [
        id,
        s.title || 'Message Check',
        s.category || 'general',
        s.inputText,
        JSON.stringify(s.targetGenerations || []),
        s.overallHarmonyScore || 0,
        JSON.stringify(s.cohortScores || []),
        s.unifiedRewrite || '',
        s.aiMode || 'era-engine',
        s.userId ? String(s.userId) : null,
      ]
    );
    return mapStressTestRow(rows[0]);
  },
};

export const scenariosRepo = {
  async count() {
    if (!isPostgresActive()) return ScenarioForecast.countDocuments();
    const { rows } = await getPgPool().query('SELECT COUNT(*)::int AS cnt FROM scenario_forecasts');
    return rows[0].cnt;
  },

  async findRecent(limit = 20) {
    if (!isPostgresActive()) {
      return ScenarioForecast.find().sort({ createdAt: -1 }).limit(limit);
    }
    const { rows } = await getPgPool().query(
      'SELECT * FROM scenario_forecasts ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    return rows.map(mapScenarioRow);
  },

  async create(s) {
    if (!isPostgresActive()) return ScenarioForecast.create(s);
    const id = s.id || crypto.randomUUID();
    const { rows } = await getPgPool().query(
      `INSERT INTO scenario_forecasts (
        id, target_generation, target_name, year_window, sliders, title, headline,
        education_outlook, career_landscape, social_norms, daily_interface,
        risk_watchouts, emerging_roles, ai_mode, upvotes, user_id, author_name
      ) VALUES (
        $1, $2, $3, $4, $5::jsonb, $6, $7,
        $8, $9, $10, $11,
        $12::jsonb, $13::jsonb, $14, $15, $16, $17
      ) RETURNING *`,
      [
        id,
        s.targetGeneration,
        s.targetName || '',
        s.yearWindow || '',
        JSON.stringify(s.sliders || {}),
        s.title,
        s.headline || '',
        s.educationOutlook || '',
        s.careerLandscape || '',
        s.socialNorms || '',
        s.dailyInterface || '',
        JSON.stringify(s.riskWatchouts || []),
        JSON.stringify(s.emergingRoles || []),
        s.aiMode || 'era-engine',
        s.upvotes || 0,
        s.userId ? String(s.userId) : null,
        s.authorName || 'Futurist Guest',
      ]
    );
    return mapScenarioRow(rows[0]);
  },

  async upvoteById(id) {
    if (!isPostgresActive()) {
      return ScenarioForecast.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true });
    }
    const { rows } = await getPgPool().query(
      'UPDATE scenario_forecasts SET upvotes = upvotes + 1 WHERE id = $1 RETURNING *',
      [String(id)]
    );
    return mapScenarioRow(rows[0]);
  },
};
