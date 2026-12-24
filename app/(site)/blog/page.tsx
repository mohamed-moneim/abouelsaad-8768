import { ArticleBrowser } from '@/components/site/lists'
import { SectionTitle } from '@/components/site/sections'
import { getPublishedArticles } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const revalidate = 300
const description = 'Practical notes on engineering, product development, and the tools shaping modern software.'
export const metadata = pageMetadata({ title: 'Blog', description, path: '/blog' })

export default async function BlogPage() {
  return <section className="section-wrap blog page-section"><SectionTitle as="h1" title="Blog" /><p className="mono intro">{description}</p><ArticleBrowser articles={await getPublishedArticles()} /></section>
}
