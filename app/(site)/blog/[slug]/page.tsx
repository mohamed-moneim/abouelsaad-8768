import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArticleView } from '@/components/site/detail'
import { getPublishedArticle, getPublishedArticles } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export const revalidate = 300
type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await getPublishedArticles()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getPublishedArticle((await params).slug)
  if (!article) return { title: 'Article not found' }
  return pageMetadata({ title: article.title, description: article.excerpt, path: `/blog/${article.slug}`, image: article.image_url, publishedTime: article.published_at ?? undefined })
}

export default async function ArticlePage({ params }: Props) {
  const article = await getPublishedArticle((await params).slug)
  if (!article) notFound()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    mainEntityOfPage: `${site.url}/blog/${article.slug}`,
    image: article.image_url ? new URL(article.image_url, site.url).href : undefined,
    author: { '@type': 'Person', name: site.name, url: site.url },
  }
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} /><ArticleView article={article} /></>
}
