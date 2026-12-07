import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool, Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pgPool = null;

function sanitizeDbName(raw) {
  const clean = String(raw || 'genos').trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(clean)) {
    throw new Error('Invalid PostgreSQL database name; use only letters, digits, underscores, or hyphens.');
  }
  return clean;
}

export function buildPgConfig() {
  const rawUrl = process.env.DATABASE_URL?.trim();
  const useSsl =
    process.env.PGSSL === 'true' ||
    (rawUrl && (rawUrl.includes('sslmode=require') || rawUrl.includes('neon.tech') || rawUrl.includes('supabase.co')));

  if (rawUrl) {
    const parsed = new URL(rawUrl);
    const dbName = sanitizeDbName((parsed.pathname || '/genos').replace(/^\//, '') || 'genos');
    return {
      connectionString: rawUrl,
      dbName,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      parsed,
    };
  }

  const host = process.env.PGHOST?.trim() || '127.0.0.1';
  const port = Number(process.env.PGPORT || 5432);
  const user = process.env.PGUSER?.trim() || 'postgres';
  const password = process.env.PGPASSWORD ?? '';
  const dbName = sanitizeDbName(process.env.PGDATABASE || 'genos');

  return {
    host,
    port,
    user,
    password,
    database: dbName,
    dbName,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  };
}

function getMaintenanceConfig(cfg) {
  if (cfg.connectionString && cfg.parsed) {
    const u = new URL(cfg.connectionString);
    u.pathname = '/postgres';
    return { connectionString: u.toString(), ssl: cfg.ssl };
  }
  return {
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: 'postgres',
    ssl: cfg.ssl,
  };
}

export async function initPostgres() {
  const cfg = buildPgConfig();
  const poolConfig = cfg.connectionString
    ? { connectionString: cfg.connectionString, ssl: cfg.ssl, max: 12, connectionTimeoutMillis: 6000 }
    : {
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        database: cfg.database,
        ssl: cfg.ssl,
        max: 12,
        connectionTimeoutMillis: 6000,
      };

  const testPool = new Pool(poolConfig);

  try {
    await testPool.query('SELECT 1');
    pgPool = testPool;
  } catch (err) {
    // 3D000: target database does not exist yet — create it automatically on PostgreSQL server
    if (err?.code === '3D000') {
      await testPool.end().catch(() => {});
      const adminClient = new Client(getMaintenanceConfig(cfg));
      await adminClient.connect();
      try {
        const existsRes = await adminClient.query(
          'SELECT 1 FROM pg_database WHERE datname = $1',
          [cfg.dbName]
        );
        if (existsRes.rowCount === 0) {
          await adminClient.query(`CREATE DATABASE "${cfg.dbName}"`);
          console.log(`[GenOS PostgreSQL] Created database "${cfg.dbName}"`);
        }
      } finally {
        await adminClient.end();
      }
      pgPool = new Pool(poolConfig);
      await pgPool.query('SELECT 1');
    } else {
      await testPool.end().catch(() => {});
      throw err;
    }
  }

  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await pgPool.query(schemaSql);

  return { pool: pgPool, dbName: cfg.dbName };
}

export function getPgPool() {
  return pgPool;
}

export async function closePostgres() {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}
