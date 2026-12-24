import 'server-only'
import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { query } from './db'

/** Counts attempts per visitor in Postgres, so the limit holds across serverless instances. */
export async function underLimit(action: string, max: number, windowMinutes: number) {
  const requestHeaders = await headers()
  const ip = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const key = `${action}:${createHash('sha256').update(ip).digest('hex').slice(0, 32)}`
  const [row] = await query<{ count: number }>(
    `INSERT INTO rate_limits (key, count, reset_at) VALUES ($1, 1, now() + make_interval(mins => $2))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.count + 1 END,
       reset_at = CASE WHEN rate_limits.reset_at < now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
     RETURNING count`,
    [key, windowMinutes],
  )
  return row.count <= max
}
