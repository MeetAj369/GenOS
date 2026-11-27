import express from 'express';
import { z } from 'zod';
import { Generation } from '../models/Generation.js';
import { ScenarioForecast } from '../models/ScenarioForecast.js';
import { generateFutureScenario } from '../services/aiEngine.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

const ScenarioInputSchema = z.object({
  targetGeneration: z.enum(['beta', 'gamma', 'delta']),
  sliders: z.object({
    aiAutonomy: z.coerce.number().min(0).max(100),
    spatialComputing: z.coerce.number().min(0).max(100),
    longevityWorkweek: z.coerce.number().min(0).max(100),
    climateUrbanShift: z.coerce.number().min(0).max(100),
  }),
});

router.get('/', async (_req, res, next) => {
  try {
    const scenarios = await ScenarioForecast.find().sort({ createdAt: -1 }).limit(20);
    res.json({ scenarios });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', optionalAuth, async (req, res, next) => {
  try {
    const parsed = ScenarioInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid scenario parameters.' });
    }
    const { targetGeneration, sliders } = parsed.data;
    const gen = await Generation.findOne({ slug: targetGeneration }).select('-embedding');
    if (!gen) return res.status(404).json({ error: 'Target future generation not found.' });

    const generated = await generateFutureScenario(gen, sliders);
    const saved = await ScenarioForecast.create({
      ...generated,
      userId: req.user?.id || null,
      authorName: req.user?.name || 'Futurist Guest',
    });

    return res.status(201).json({ scenario: saved });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/upvote', async (req, res, next) => {
  try {
    const scenario = await ScenarioForecast.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });
    return res.json({ scenario });
  } catch (err) {
    next(err);
  }
});

export default router;
