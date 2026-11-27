import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

const RegisterSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  birthYear: z.coerce.number().int().min(1883).max(2069).optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', async (req, res, next) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    }
    const { name, email, password, birthYear } = parsed.data;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      birthYear: birthYear || 1998,
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        birthYear: user.birthYear,
        preferredEraSlug: user.preferredEraSlug,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid email and password are required' });
    }
    const { email, password } = parsed.data;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        birthYear: user.birthYear,
        preferredEraSlug: user.preferredEraSlug,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        birthYear: user.birthYear,
        preferredEraSlug: user.preferredEraSlug,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/preferences', requireAuth, async (req, res, next) => {
  try {
    const { preferredEraSlug, birthYear } = req.body;
    const update = {};
    if (typeof preferredEraSlug === 'string') update.preferredEraSlug = preferredEraSlug;
    if (birthYear && Number(birthYear) >= 1883 && Number(birthYear) <= 2069) {
      update.birthYear = Number(birthYear);
    }
    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('-passwordHash');
    return res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
