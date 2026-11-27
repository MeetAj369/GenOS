import express from 'express';
import { z } from 'zod';
import { Debate } from '../models/Debate.js';
import { Generation } from '../models/Generation.js';
import { generateCouncilDebate } from '../services/aiEngine.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const DebateInputSchema = z.object({
  topic: z.string().min(5).max(300),
  category: z.string().max(60).optional(),
  participants: z.array(z.string()).min(2).max(6),
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const debates = await Debate.find({ isPublic: true }).sort({ createdAt: -1 }).limit(limit);
    res.json({ debates });
  } catch (err) {
    next(err);
  }
});

/**
 * Real Server-Sent Events (SSE) stream for Council of 11 debates.
 * Streams each generation persona incrementally, followed by moderator synthesis and MongoDB record ID.
 */
router.post('/stream', optionalAuth, async (req, res) => {
  const parsed = DebateInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Provide a debate topic (min 5 chars) and 2–6 generation participants.' });
  }

  const { topic, category, participants } = parsed.data;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event, payload) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const generations = await Generation.find({ slug: { $in: participants } })
      .sort({ rank: 1 })
      .select('-embedding');

    if (generations.length < 2) {
      sendEvent('error', { error: 'At least 2 valid generations must be selected.' });
      return res.end();
    }

    sendEvent('meta', {
      topic,
      participants: generations.map((g) => ({ slug: g.slug, name: g.name, badgeColor: g.badgeColor })),
    });

    const result = await generateCouncilDebate(topic, generations);

    // Stream each persona card with subtle pacing so the UI renders live multi-agent deliberation
    for (const item of result.responses) {
      await new Promise((r) => setTimeout(r, 220));
      sendEvent('persona', item);
    }

    await new Promise((r) => setTimeout(r, 180));
    sendEvent('synthesis', { synthesis: result.synthesis, aiMode: result.aiMode });

    const saved = await Debate.create({
      topic,
      category: category || 'Cross-Era Debate',
      participants: generations.map((g) => g.slug),
      responses: result.responses,
      synthesis: result.synthesis,
      aiMode: result.aiMode,
      userId: req.user?.id || null,
      authorName: req.user?.name || 'Guest Explorer',
      isPublic: true,
    });

    sendEvent('done', { debate: saved });
    res.end();
  } catch (err) {
    sendEvent('error', { error: err.message || 'Debate stream error' });
    res.end();
  }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = DebateInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid debate payload' });
    }
    const { topic, category, participants } = parsed.data;
    const generations = await Generation.find({ slug: { $in: participants } })
      .sort({ rank: 1 })
      .select('-embedding');

    if (generations.length < 2) {
      return res.status(400).json({ error: 'Select at least 2 valid generations.' });
    }

    const result = await generateCouncilDebate(topic, generations);
    const debate = await Debate.create({
      topic,
      category: category || 'Cross-Era Debate',
      participants: generations.map((g) => g.slug),
      responses: result.responses,
      synthesis: result.synthesis,
      aiMode: result.aiMode,
      userId: req.user?.id || null,
      authorName: req.user?.name || 'Guest Explorer',
      isPublic: true,
    });

    return res.status(201).json({ debate });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/upvote', async (req, res, next) => {
  try {
    const debate = await Debate.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!debate) return res.status(404).json({ error: 'Debate not found' });
    return res.json({ debate });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const debate = await Debate.findById(req.params.id);
    if (!debate) return res.status(404).json({ error: 'Debate not found' });
    if (debate.userId && debate.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this debate' });
    }
    await debate.deleteOne();
    return res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
