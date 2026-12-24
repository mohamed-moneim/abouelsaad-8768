import 'server-only'
import { Pool, type QueryResultRow } from 'pg'

const globalForPool = globalThis as unknown as { sitePool?: Pool }

export const hasDatabase = Boolean(process.env.DATABASE_URL)

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')
  if (!globalForPool.sitePool) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5000 })
    // Neon closes idle connections when it scales to zero; without a listener that would crash the process.
    pool.on('error', (error) => console.error('[db] idle connection error', error.message))
    globalForPool.sitePool = pool
  }
  return globalForPool.sitePool
}

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []) {
  return (await getPool().query<T>(text, values)).rows
}
