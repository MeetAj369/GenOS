import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;
let dbState = {
  mode: 'disconnected',
  dbName: 'genos',
  connected: false,
  note: '',
};

/**
 * Connects Mongoose to either the user-supplied MONGODB_URI (Atlas / local mongod)
 * or an automatically provisioned in-memory MongoDB server for zero-config demos.
 */
export async function connectDB() {
  const configuredUri = process.env.MONGODB_URI?.trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 6000,
      });
      dbState = {
        mode: configuredUri.includes('mongodb+srv') ? 'atlas' : 'local',
        dbName: mongoose.connection.name || 'genos',
        connected: true,
        note: 'Connected via MONGODB_URI',
      };
      console.log(`[GenOS DB] Connected to MongoDB (${dbState.mode}): ${dbState.dbName}`);
      return dbState;
    } catch (err) {
      console.warn(`[GenOS DB] Failed to connect to MONGODB_URI (${err.message}). Falling back to in-memory MongoDB...`);
    }
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'genos' },
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  dbState = {
    mode: 'memory',
    dbName: 'genos',
    connected: true,
    note: 'Running real MongoDB engine via mongodb-memory-server (set MONGODB_URI in .env for persistent Atlas/local storage)',
  };
  console.log(`[GenOS DB] Booted in-memory MongoDB server at ${memUri}`);
  return dbState;
}

export function getDbStatus() {
  return {
    ...dbState,
    readyState: mongoose.connection.readyState,
  };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
