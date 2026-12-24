'use server'

import { createHash, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createSession, destroySession } from '@/lib/auth'
import { getPool, query } from '@/lib/db'
import { underLimit } from '@/lib/rate-limit'

export type AuthState = { error?: string }
const TOO_MANY = 'Too many attempts. Wait 15 minutes and try again.'
// Compared when the email is unknown, so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

export async function login(_state: AuthState, form: FormData): Promise<AuthState> {
  if (!(await underLimit('login', 10, 15))) return { error: TOO_MANY }
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const password = String(form.get('password') ?? '')
  const [user] = await query<{ id: string; password_hash: string }>("SELECT id, password_hash FROM admin_users WHERE email = $1 AND role IN ('admin', 'editor')", [email])
  const valid = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH)
  if (!user || !valid) return { error: 'That email and password do not match.' }
  await createSession(user.id)
  redirect('/admin')
}

export async function logout() {
  await destroySession()
  redirect('/admin/login')
}

const setupInput = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(12, 'Use at least 12 characters').refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password'),
})
const digest = (value: string) => createHash('sha256').update(value).digest()

/** Creates the first admin only. Needs the ADMIN_SETUP_TOKEN set by the site owner in Vercel. */
export async function setup(_state: AuthState, form: FormData): Promise<AuthState> {
  const expected = process.env.ADMIN_SETUP_TOKEN
  if (!expected || expected.length < 16) return { error: 'Set ADMIN_SETUP_TOKEN to at least 16 characters in Vercel, then redeploy.' }
  if (!(await underLimit('setup', 10, 15))) return { error: TOO_MANY }
  if (!timingSafeEqual(digest(String(form.get('token') ?? '')), digest(expected))) return { error: 'That setup code is not correct.' }
  const parsed = setupInput.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12)
  const client = await getPool().connect()
  let userId: string | undefined
  try {
    await client.query('BEGIN')
    await client.query('LOCK TABLE admin_users IN EXCLUSIVE MODE') // two requests can't both be "first"
    const result = await client.query<{ id: string }>(
      `INSERT INTO admin_users (name, email, password_hash, role)
       SELECT $1, $2, $3, 'admin' WHERE NOT EXISTS (SELECT 1 FROM admin_users) RETURNING id`,
      [parsed.data.name, parsed.data.email.toLowerCase(), passwordHash],
    )
    await client.query('COMMIT')
    userId = result.rows[0]?.id
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  if (!userId) return { error: 'An admin already exists. Sign in instead.' }
  await createSession(userId)
  redirect('/admin')
}
