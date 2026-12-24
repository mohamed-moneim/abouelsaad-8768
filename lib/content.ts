import 'server-only'
import { cache } from 'react'
import { hasDatabase, query } from './db'
import type { Article, ArticleSummary, ContactMessage, Project, ProjectSummary } from './content-types'

const iso = (column: string) => `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ${column}`
const shared = `id, title, slug, image_url, published, ${iso('published_at')}, ${iso('updated_at')}`
const articleFields = `${shared}, excerpt`
const projectFields = `${shared}, description, category, url, client, project_role, tech_stack`

// Public queries: published items only. Without a database (e.g. a fresh clone) the site still renders.
export const getPublishedArticles = cache(async () =>
  hasDatabase ? query<ArticleSummary>(`SELECT ${articleFields} FROM articles WHERE published ORDER BY articles.published_at DESC NULLS LAST`) : [])
export const getPublishedProjects = cache(async () =>
  hasDatabase ? query<ProjectSummary>(`SELECT ${projectFields} FROM portfolio_projects WHERE published ORDER BY portfolio_projects.published_at DESC NULLS LAST`) : [])
export const getPublishedArticle = cache(async (slug: string) =>
  hasDatabase ? (await query<Article>(`SELECT ${articleFields}, content FROM articles WHERE slug = $1 AND published`, [slug]))[0] : undefined)
export const getPublishedProject = cache(async (slug: string) =>
  hasDatabase ? (await query<Project>(`SELECT ${projectFields}, content FROM portfolio_projects WHERE slug = $1 AND published`, [slug]))[0] : undefined)

// Admin queries: include drafts. Callers must check the session first.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (value: string) => uuid.test(value)
export const getAllArticles = () => query<ArticleSummary>(`SELECT ${articleFields} FROM articles ORDER BY articles.updated_at DESC`)
export const getAllProjects = () => query<ProjectSummary>(`SELECT ${projectFields} FROM portfolio_projects ORDER BY portfolio_projects.updated_at DESC`)
export const getArticleById = async (id: string) =>
  isUuid(id) ? (await query<Article>(`SELECT ${articleFields}, content FROM articles WHERE id = $1`, [id]))[0] : undefined
export const getProjectById = async (id: string) =>
  isUuid(id) ? (await query<Project>(`SELECT ${projectFields}, content FROM portfolio_projects WHERE id = $1`, [id]))[0] : undefined
export const getMessages = () =>
  query<ContactMessage>(`SELECT id, name, email, message, status, ${iso('created_at')} FROM contact_messages ORDER BY contact_messages.created_at DESC LIMIT 200`)
