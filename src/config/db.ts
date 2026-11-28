import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import type { PoolClient } from 'pg';
import { env } from './env.ts';


// type for pool or client
export type DbExecutor = Pool | PoolClient


const isLocalDb = env.DATABASE_URL.includes('localhost') ||
    env.DATABASE_URL.includes('127.0.0.1') ||
    env.DATABASE_URL.includes('sslmode=disable')


export const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: isLocalDb ? false : { rejectUnauthorized: false }
})

// handle db errors
pool.on('error', (err: Error) => {
    console.error('PostgreSQL client error:', err.message)
})

// run queries inside transaction
export const withTransaction = async <T>(
    callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
    const client = await pool.connect()
    try {
        await client.query('BEGIN');
        const result = await callback(client)

        await client.query('COMMIT');
        return result

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
}

// create tables from schema.sql
export const initDB = async (): Promise<void> => {
    const schemaPath = fileURLToPath(
        new URL('../../schema.sql', import.meta.url)
    );

    const sql = await readFile(schemaPath, 'utf8');
    await pool.query(sql);
}