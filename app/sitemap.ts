import type { MetadataRoute } from 'next'
import { getPublishedArticles, getPublishedProjects } from '@/lib/content'
import { site } from '@/lib/site'

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, projects] = await Promise.all([getPublishedArticles(), getPublishedProjects()])
  return [
    ...['', '/services', '/about', '/portfolio', '/blog', '/contact'].map((path) => ({ url: site.url + path })),
    ...articles.map((item) => ({ url: `${site.url}/blog/${item.slug}`, lastModified: item.updated_at })),
    ...projects.map((item) => ({ url: `${site.url}/portfolio/${item.slug}`, lastModified: item.updated_at })),
  ]
}
