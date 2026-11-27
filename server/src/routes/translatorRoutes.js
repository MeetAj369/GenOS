import express from 'express';
import { z } from 'zod';
import { Generation } from '../models/Generation.js';
import { translateAcrossEras } from '../services/aiEngine.js';

const router = express.Router();

const TranslateSchema = z.object({
  message: z.string().min(4).max(1200),
  sourceSlug: z.string().optional(),
  targetSlugs: z.array(z.string()).min(1).max(6),
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = TranslateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Provide a message (4–1200 chars) and 1–6 target generations.' });
    }
    const { message, sourceSlug, targetSlugs } = parsed.data;
    const targets = await Generation.find({ slug: { $in: targetSlugs } })
      .sort({ rank: 1 })
      .select('-embedding');

    if (targets.length === 0) {
      return res.status(400).json({ error: 'No matching target generations found.' });
    }

    const result = await translateAcrossEras(message, sourceSlug, targets);
    return res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
