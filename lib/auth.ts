import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { query } from './db'

const COOKIE = 'admin_session'
const DAYS = 7
export type AdminUser = { id: string; name: string; email: string; role: string }

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url')
  await query('DELETE FROM admin_sessions WHERE expires_at < now()')
  await query('INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))', [hash(token), userId, DAYS])
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DAYS * 86400,
  })
}

export async function destroySession() {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (token) await query('DELETE FROM admin_sessions WHERE token_hash = $1', [hash(token)])
  store.delete(COOKIE)
}

export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  const [user] = await query<AdminUser>(
    `SELECT u.id, u.name, u.email, u.role FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND u.role IN ('admin', 'editor')`,
    [hash(token)],
  )
  return user ?? null
})

/** Call at the top of every admin page and every admin action. */
export async function requireAdmin() {
  const user = await getAdmin()
  if (!user) redirect('/admin/login')
  return user
}

export async function adminExists() {
  const [row] = await query<{ found: boolean }>('SELECT EXISTS (SELECT 1 FROM admin_users) AS found')
  return row.found
}
