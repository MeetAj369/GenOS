import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './data/seedDatabase.js';
import authRoutes from './routes/authRoutes.js';
import generationRoutes from './routes/generationRoutes.js';
import debateRoutes from './routes/debateRoutes.js';
import translatorRoutes from './routes/translatorRoutes.js';
import dnaRoutes from './routes/dnaRoutes.js';
import stressTestRoutes from './routes/stressTestRoutes.js';
import scenarioRoutes from './routes/scenarioRoutes.js';
import systemRoutes from './routes/systemRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/generations', generationRoutes);
app.use('/api/debates', debateRoutes);
app.use('/api/translate', translatorRoutes);
app.use('/api/dna', dnaRoutes);
app.use('/api/stress-tests', stressTestRoutes);
app.use('/api/scenarios', scenarioRoutes);
app.use('/api/system', systemRoutes);

// Serve production Vite bundle when present
const distDir = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[GenOS Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

async function startServer() {
  await connectDB();
  await seedDatabaseIfEmpty();

  app.listen(PORT, () => {
    console.log(`[GenOS Server] Listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[GenOS Fatal]', err);
  process.exit(1);
});
