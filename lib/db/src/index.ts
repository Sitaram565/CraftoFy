import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import { loadWorkspaceEnv } from "./env";
import * as schema from "./schema";

const { Pool } = pg;

export type CraftofyDatabase = NodePgDatabase<typeof schema>;
export type DatabaseHealthStatus = "connected" | "not_configured" | "error";

let _pool: pg.Pool | null = null;
let _db: CraftofyDatabase | null = null;

function getConnectionString(): string | undefined {
  loadWorkspaceEnv();
  const value = process.env["DATABASE_URL"]?.trim();
  return value && value.length > 0 ? value : undefined;
}

/**
 * Returns true when `DATABASE_URL` is configured in the environment or root `.env`.
 */
export function isDatabaseConfigured(): boolean {
  return getConnectionString() !== undefined;
}

/**
 * Lazily initializes and returns the PostgreSQL connection pool, or `null` when
 * `DATABASE_URL` is not configured.
 */
export function getPool(): pg.Pool | null {
  const connectionString = getConnectionString();
  if (!connectionString) {
    return null;
  }

  if (!_pool) {
    _pool = new Pool({
      connectionString,
      connectionTimeoutMillis: 2500,
    });
    _pool.on("error", () => {
      // Prevent idle client errors from crashing frontend-only API startup.
    });
  }

  return _pool;
}

/**
 * Lazily initializes and returns the Drizzle ORM database instance, or `null`
 * when `DATABASE_URL` is not configured.
 */
export function getDb(): CraftofyDatabase | null {
  const pool = getPool();
  if (!pool) {
    return null;
  }

  if (!_db) {
    _db = drizzle(pool, { schema });
  }

  return _db;
}

/**
 * Returns the Drizzle database instance or throws when `DATABASE_URL` is missing.
 */
export function requireDb(): CraftofyDatabase {
  const database = getDb();
  if (!database) {
    throw new Error(
      "DATABASE_URL must be set to use database operations. Did you forget to provision PostgreSQL?",
    );
  }
  return database;
}

/**
 * Performs a lightweight readiness probe without leaking credentials.
 */
export async function checkDatabaseHealth(): Promise<DatabaseHealthStatus> {
  const pool = getPool();
  if (!pool) {
    return "not_configured";
  }

  try {
    await pool.query("SELECT 1");
    return "connected";
  } catch {
    return "error";
  }
}

/**
 * Cleanly closes the lazily initialized PostgreSQL pool if active.
 */
export async function closeDb(): Promise<void> {
  if (_pool) {
    const activePool = _pool;
    _pool = null;
    _db = null;
    await activePool.end();
  }
}

export { loadWorkspaceEnv } from "./env";
export * from "./schema";
