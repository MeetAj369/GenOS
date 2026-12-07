import express from 'express';
import { z } from 'zod';
import { DNA_QUESTIONS } from '../data/dnaQuestions.js';
import { generationsRepo, dnaRepo } from '../db/repository.js';
import { computeBehavioralDna } from '../services/dnaScoring.js';
import { generateDnaNarrative } from '../services/aiEngine.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const AnalyzeDnaSchema = z.object({
  displayName: z.string().max(60).optional(),
  birthYear: z.coerce.number().int().min(1883).max(2069),
  answers: z.record(z.string()),
});

router.get('/questions', (_req, res) => {
  res.json({ questions: DNA_QUESTIONS });
});

router.post('/analyze', optionalAuth, async (req, res, next) => {
  try {
    const parsed = AnalyzeDnaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide a valid birth year (1883–2069) and scenario answers.' });
    }

    const { displayName, birthYear, answers } = parsed.data;
    const generations = await generationsRepo.findAllSorted();
    const scored = computeBehavioralDna(birthYear, answers, generations);
    const narrative = await generateDnaNarrative(scored);

    const saved = await dnaRepo.create({
      displayName: displayName?.trim() || req.user?.name || 'Guest Explorer',
      birthYear,
      chronologicalSlug: scored.chronologicalSlug,
      chronologicalName: scored.chronologicalName,
      dominantBehavioralSlug: scored.dominantBehavioralSlug,
      dominantBehavioralName: scored.dominantBehavioralName,
      cuspStatus: scored.cuspStatus,
      cuspNeighbors: scored.cuspNeighbors,
      eraDriftYears: scored.eraDriftYears,
      archetypeTitle: scored.archetypeTitle,
      aiSummary: narrative.aiSummary,
      dnaBreakdown: scored.dnaBreakdown,
      behavioralScores: scored.behavioralScores,
      answers,
      userId: req.user?.id || null,
    });

    return res.status(201).json({
      profile: saved,
      fullSpectrum: scored.fullSpectrum,
      divergenceNote: scored.divergenceNote,
      aiMode: narrative.aiMode,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * MongoDB Aggregation Pipeline ($facet) powering CuspLab Global Insights.
 */
router.get('/analytics', async (_req, res, next) => {
  try {
    const stats = await dnaRepo.getAnalytics();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const profiles = await dnaRepo.findByUser(req.user.id, 20);
    res.json({ profiles });
  } catch (err) {
    next(err);
  }
});

export default router;
