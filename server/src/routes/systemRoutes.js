import express from 'express';
import { getDbStatus } from '../config/db.js';
import { getAiStatus } from '../services/aiEngine.js';
import { Generation } from '../models/Generation.js';
import { Debate } from '../models/Debate.js';
import { DnaProfile } from '../models/DnaProfile.js';
import { StressTest } from '../models/StressTest.js';
import { ScenarioForecast } from '../models/ScenarioForecast.js';

const router = express.Router();

router.get('/status', async (_req, res, next) => {
  try {
    const [generations, debates, dnaProfiles, stressTests, scenarios] = await Promise.all([
      Generation.countDocuments(),
      Debate.countDocuments(),
      DnaProfile.countDocuments(),
      StressTest.countDocuments(),
      ScenarioForecast.countDocuments(),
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
