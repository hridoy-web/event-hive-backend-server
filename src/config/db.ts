import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import type { PoolClient } from 'pg';
import { env } from './env.ts';

// Type for pool or transaction client
export type DbExecutor = Pool | PoolClient;

const dbHost = new URL(env.DATABASE_URL).hostname;
const isLocalDb =
  dbHost === 'localhost' ||
  dbHost === '127.0.0.1' ||
  env.DATABASE_URL.includes('sslmode=disable');

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  statement_timeout: 10_000,
  ssl: isLocalDb ? false : { rejectUnauthorized: true },
});

// Log unexpected pool client errors
pool.on('error', (err: Error) => {
  console.error('PostgreSQL client error:', err.message);
});

// Execute queries within atomic transaction
export const withTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();
  let rollbackFailed = false;

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      rollbackFailed = true;
    }
    throw error;
  } finally {
    client.release(rollbackFailed);
  }
};

// Initialize database tables from schema.sql
export const initDB = async (): Promise<void> => {
  const sql = await readFile(new URL('../../schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
};