export const categories = { web: 'Web Apps', mobile: 'Mobile Apps', self: 'Self Projects' } as const
export type Category = keyof typeof categories

type Base = {
  id: string
  title: string
  slug: string
  content: string
  image_url: string | null
  published: boolean
  published_at: string | null
  updated_at: string
}
export type Article = Base & { excerpt: string }
export type Project = Base & {
  description: string
  category: Category
  url: string | null
  client: string | null
  project_role: string | null
  tech_stack: string[]
}
export type ArticleSummary = Omit<Article, 'content'>
export type ProjectSummary = Omit<Project, 'content'>
export type ContactMessage = { id: string; name: string; email: string; message: string; status: string; created_at: string }

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Cairo' }).format(new Date(value))
