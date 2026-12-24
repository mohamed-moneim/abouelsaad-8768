'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { isUuid } from '@/lib/content'
import { query } from '@/lib/db'
import { isEmptyBody, sanitizeBody } from '@/lib/sanitize'

export type ContentKind = 'article' | 'project'
export type SaveResult = { ok: true; id: string; slug: string; published: boolean } | { ok: false; error: string; field?: string }

const optional = (max: number) => z.string().trim().max(max).transform((value) => value || null)
const httpsUrl = (message: string) => z.string().trim().max(2000).refine((value) => !value || (/^https?:\/\//i.test(value) && URL.canParse(value)), message).transform((value) => value || null)
const base = {
  title: z.string().trim().min(2, 'Enter a title').max(200, 'Keep the title under 200 characters'),
  slug: z.string().trim().max(120, 'Keep the page address under 120 characters').regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small English letters, numbers and hyphens for the page address'),
  image_url: z.string().trim().max(2000).refine((value) => !value || /^\/media\/[0-9a-f-]{36}$/i.test(value) || (/^https:\/\//i.test(value) && URL.canParse(value)), 'Upload a cover image or paste a link that starts with https://').transform((value) => value || null),
  content: z.string().max(500_000, 'This page is too long to save').transform(sanitizeBody),
}
const articleInput = z.object({ ...base, excerpt: z.string().trim().min(2, 'Write a short summary').max(400, 'Keep the summary under 400 characters') })
const projectInput = z.object({
  ...base,
  description: z.string().trim().min(2, 'Write a short summary').max(400, 'Keep the summary under 400 characters'),
  category: z.enum(['web', 'mobile', 'self'], 'Choose a type'),
  url: httpsUrl('Project link must start with http:// or https://'),
  client: optional(120),
  project_role: optional(120),
  tech_stack: z.string().max(1000).transform((value) => [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))].slice(0, 20)),
})

// Table and column names come only from this fixed list, never from the request.
const tables = { article: { name: 'articles', owner: 'author_id' }, project: { name: 'portfolio_projects', owner: 'owner_id' } } as const

export async function saveContent(kind: ContentKind, id: string | null, publish: boolean, form: FormData): Promise<SaveResult> {
  const user = await requireAdmin()
  const table = Object.hasOwn(tables, kind) ? tables[kind] : undefined
  if (!table || (id !== null && !isUuid(id))) return { ok: false, error: 'This item could not be found.' }

  const parsed = (kind === 'article' ? articleInput : projectInput).safeParse(Object.fromEntries(form))
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message, field: String(parsed.error.issues[0].path[0]) }
  if (publish && isEmptyBody(parsed.data.content)) return { ok: false, error: 'Write some body text before publishing.', field: 'content' }

  const columns = Object.keys(parsed.data)
  const values: unknown[] = Object.values(parsed.data)
  const published = Boolean(publish)
  try {
    let rows: { id: string; slug: string }[]
    if (id) {
      const sets = columns.map((column, index) => `${column} = $${index + 1}`)
      const flag = `$${columns.length + 1}::boolean`
      rows = await query(
        `UPDATE ${table.name} SET ${sets.join(', ')}, published = ${flag}, published_at = CASE WHEN ${flag} THEN COALESCE(published_at, now()) ELSE published_at END, updated_at = now()
         WHERE id = $${columns.length + 2} RETURNING id, slug`,
        [...values, published, id],
      )
    } else {
      const all = [...columns, 'published', 'published_at', table.owner]
      rows = await query(
        `INSERT INTO ${table.name} (${all.join(', ')}) VALUES (${all.map((_, index) => `$${index + 1}`).join(', ')}) RETURNING id, slug`,
        [...values, published, published ? new Date() : null, user.id],
      )
    }
    if (!rows[0]) return { ok: false, error: 'This item was deleted in the meantime.' }
    revalidatePath('/', 'layout')
    return { ok: true, id: rows[0].id, slug: rows[0].slug, published }
  } catch (error) {
    if ((error as { code?: string }).code === '23505') return { ok: false, error: 'Another item already uses this page address.', field: 'slug' }
    console.error('[admin] save failed', error)
    return { ok: false, error: 'Could not save. Your text is still here, so please try again.' }
  }
}

export async function deleteContent(kind: ContentKind, id: string) {
  await requireAdmin()
  const table = Object.hasOwn(tables, kind) ? tables[kind] : undefined
  if (!table || !isUuid(id)) return
  await query(`DELETE FROM ${table.name} WHERE id = $1`, [id])
  revalidatePath('/', 'layout')
  redirect(kind === 'article' ? '/admin/articles' : '/admin/portfolio')
}

export async function setMessageStatus(id: string, status: 'new' | 'read') {
  await requireAdmin()
  if (!isUuid(id)) return
  await query('UPDATE contact_messages SET status = $1 WHERE id = $2', [status === 'read' ? 'read' : 'new', id])
  revalidatePath('/admin/messages')
}
