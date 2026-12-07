import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { initPostgres, getPgPool, closePostgres } from '../db/pgClient.js';

let memoryServer = null;
let dbState = {
  engine: 'none',
  mode: 'disconnected',
  dbName: 'genos',
  connected: false,
  note: '',
};

export function hasPostgresConfig() {
  return Boolean(
    process.env.DATABASE_URL?.trim() ||
      (process.env.PGPASSWORD?.trim() && (process.env.PGHOST?.trim() || process.env.PGUSER?.trim()))
  );
}

export function isPostgresActive() {
  return dbState.engine === 'postgresql' && Boolean(getPgPool());
}

/**
 * Connects GenOS to PostgreSQL (preferred when DATABASE_URL or PG* vars exist),
 * or falls back cleanly to MONGODB_URI / embedded MongoMemoryServer for zero-config demos.
 */
export async function connectDB() {
  if (hasPostgresConfig()) {
    try {
      const { dbName } = await initPostgres();
      dbState = {
        engine: 'postgresql',
        mode: 'postgresql',
        dbName,
        connected: true,
        note: `Connected to PostgreSQL database "${dbName}"`,
      };
      console.log(`[GenOS DB] Connected to PostgreSQL: ${dbName}`);
      return dbState;
    } catch (err) {
      if (process.env.REQUIRE_POSTGRES === 'true') {
        throw new Error(`PostgreSQL connection failed: ${err.message}`);
      }
      console.warn(
        `[GenOS DB] PostgreSQL connection failed (${err.message}). Falling back to local store...`
      );
    }
  }

  const configuredUri = process.env.MONGODB_URI?.trim();
  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 6000,
      });
      dbState = {
        engine: 'mongodb',
        mode: configuredUri.includes('mongodb+srv') ? 'atlas' : 'local',
        dbName: mongoose.connection.name || 'genos',
        connected: true,
        note: 'Connected via MONGODB_URI',
      };
      console.log(`[GenOS DB] Connected to MongoDB (${dbState.mode}): ${dbState.dbName}`);
      return dbState;
    } catch (err) {
      console.warn(`[GenOS DB] Failed to connect MONGODB_URI (${err.message}). Falling back to memory DB...`);
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'genos' },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  dbState = {
    engine: 'mongodb',
    mode: 'memory',
    dbName: 'genos',
    connected: true,
    note: 'Running temporary local storage (configure DATABASE_URL in server/.env for persistent PostgreSQL)',
  };
  console.log(`[GenOS DB] Booted embedded demo database at ${memUri}`);
  return dbState;
}

export function getDbStatus() {
  return {
    ...dbState,
    readyState: isPostgresActive() ? 1 : mongoose.connection.readyState,
  };
}

export async function disconnectDB() {
  if (isPostgresActive()) {
    await closePostgres();
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  dbState = {
    engine: 'none',
    mode: 'disconnected',
    dbName: 'genos',
    connected: false,
    note: '',
  };
}
