import { ProjectBrowser } from '@/components/site/lists'
import { SectionTitle } from '@/components/site/sections'
import { getPublishedProjects } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const revalidate = 300
export const metadata = pageMetadata({ title: 'Portfolio', description: 'Case studies of web apps, mobile apps and personal projects by Mohamed Abouelsaad.', path: '/portfolio' })

export default async function PortfolioPage() {
  return <section className="section-wrap portfolio page-section"><SectionTitle as="h1" title="Portfolio" /><p className="mono intro">Web apps, mobile apps and projects of my own.</p><ProjectBrowser projects={await getPublishedProjects()} /></section>
}
