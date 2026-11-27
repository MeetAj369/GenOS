import express from 'express';
import { Generation } from '../models/Generation.js';
import { computeLocalEmbedding, cosineSimilarity } from '../services/vectorService.js';
import { analyzeBirthYearCusp } from '../services/dnaScoring.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const generations = await Generation.find().sort({ rank: 1 }).select('-embedding');
    res.json({ generations });
  } catch (err) {
    next(err);
  }
});

router.get('/lookup', async (req, res, next) => {
  try {
    const year = Number(req.query.year);
    if (!Number.isInteger(year) || year < 1883 || year > 2069) {
      return res.status(400).json({ error: 'Please provide a valid birth year between 1883 and 2069.' });
    }
    const generations = await Generation.find().sort({ rank: 1 }).select('-embedding');
    const analysis = analyzeBirthYearCusp(year, generations);
    const currentYear = 2026;
    const ageRelation =
      year <= currentYear
        ? `Age ${currentYear - year} in ${currentYear}`
        : `Born ${year - currentYear} years from ${currentYear}`;

    return res.json({
      birthYear: year,
      ageRelation,
      generation: analysis.primary,
      cuspStatus: analysis.cuspStatus,
      cuspNeighbors: analysis.cuspNeighbors,
      divergenceNote: analysis.divergenceNote,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      const all = await Generation.find().sort({ rank: 1 }).select('-embedding');
      return res.json({ query: '', results: all.map((g) => ({ generation: g, similarity: 1 })) });
    }

    const queryVec = computeLocalEmbedding(q);
    const generations = await Generation.find().sort({ rank: 1 });
    const qLower = q.toLowerCase();

    const scored = generations.map((gen) => {
      const vecSim = cosineSimilarity(queryVec, gen.embedding || []);
      const plainCorpus = [
        gen.name,
        gen.tagline,
        gen.eraDescriptor,
        ...gen.coreValues,
        ...gen.techArtifacts,
        ...gen.slangLexicon.map((s) => `${s.term} ${s.meaning}`),
      ]
        .join(' ')
        .toLowerCase();

      const keywordBoost = qLower
        .split(/\s+/)
        .filter((w) => w.length > 2 && plainCorpus.includes(w)).length * 0.14;

      const obj = gen.toObject();
      delete obj.embedding;

      return {
        generation: obj,
        similarity: Number(Math.min(0.99, vecSim + keywordBoost).toFixed(3)),
      };
    });

    scored.sort((a, b) => b.similarity - a.similarity);
    return res.json({ query: q, results: scored });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const gen = await Generation.findOne({ slug: req.params.slug }).select('-embedding');
    if (!gen) return res.status(404).json({ error: 'Generation not found' });
    return res.json({ generation: gen });
  } catch (err) {
    next(err);
  }
});

export default router;
