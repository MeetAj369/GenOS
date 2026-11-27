import express from 'express';
import { z } from 'zod';
import { Generation } from '../models/Generation.js';
import { StressTest } from '../models/StressTest.js';
import { stressTestCopy } from '../services/aiEngine.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

const StressInputSchema = z.object({
  title: z.string().max(80).optional(),
  category: z.enum(['job_posting', 'marketing', 'policy', 'ui_copy', 'general']).default('general'),
  inputText: z.string().min(12).max(2500),
  targetGenerations: z.array(z.string()).min(2).max(6),
});

router.get('/', optionalAuth, async (_req, res, next) => {
  try {
    const reports = await StressTest.find().sort({ createdAt: -1 }).limit(15);
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.post('/analyze', optionalAuth, async (req, res, next) => {
  try {
    const parsed = StressInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Provide copy (min 12 chars) and 2–6 target generations.' });
    }

    const { title, category, inputText, targetGenerations } = parsed.data;
    const gens = await Generation.find({ slug: { $in: targetGenerations } })
      .sort({ rank: 1 })
      .select('-embedding');

    if (gens.length < 2) {
      return res.status(400).json({ error: 'At least 2 valid generations are required.' });
    }

    const analysis = await stressTestCopy({ inputText, category, targetGenerations: gens });
    const saved = await StressTest.create({
      title: title?.trim() || `${category.replace('_', ' ').toUpperCase()} Audit`,
      category,
      inputText,
      targetGenerations: gens.map((g) => g.slug),
      overallHarmonyScore: analysis.overallHarmonyScore,
      cohortScores: analysis.cohortScores,
      unifiedRewrite: analysis.unifiedRewrite,
      aiMode: analysis.aiMode,
      userId: req.user?.id || null,
    });

    return res.status(201).json({ report: saved });
  } catch (err) {
    next(err);
  }
});

export default router;
