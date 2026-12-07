import express from 'express';
import { getDbStatus } from '../config/db.js';
import { getAiStatus } from '../services/aiEngine.js';
import {
  generationsRepo,
  debatesRepo,
  dnaRepo,
  stressRepo,
  scenariosRepo,
} from '../db/repository.js';

const router = express.Router();

router.get('/status', async (_req, res, next) => {
  try {
    const [generations, debates, dnaProfiles, stressTests, scenarios] = await Promise.all([
      generationsRepo.count(),
      debatesRepo.count(),
      dnaRepo.count(),
      stressRepo.count(),
      scenariosRepo.count(),
    ]);

    res.json({
      service: 'GenOS API',
      version: '1.0.0',
      database: getDbStatus(),
      ai: getAiStatus(),
      collections: {
        generations,
        debates,
        dnaProfiles,
        stressTests,
        scenarios,
      },
      uptimeSeconds: Math.round(process.uptime()),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
