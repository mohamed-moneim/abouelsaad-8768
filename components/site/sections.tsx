import Image from 'next/image'
import Link from 'next/link'
import { categories, formatDate, type ArticleSummary, type ProjectSummary } from '@/lib/content-types'

export function SectionTitle({ title, as: Heading = 'h2' }: { title: string; as?: 'h1' | 'h2' }) {
  return <div className="section-heading"><Heading><span />{title}</Heading></div>
}

/** Uploaded covers go through Vercel's image optimizer; pasted links to other sites load directly. */
export function Cover({ src, alt, sizes, eager }: { src: string | null; alt: string; sizes: string; eager?: boolean }) {
  if (!src) return <div className="cover cover-empty"><Image src="/abouelsaad-logo.png" alt="" width={972} height={744} sizes="160px" /></div>
  return <div className="cover"><Image src={src} alt={alt} fill sizes={sizes} unoptimized={/^https?:/.test(src)} loading={eager ? 'eager' : 'lazy'} /></div>
}

const cardSizes = '(max-width: 600px) 92vw, (max-width: 1180px) 31vw, 372px'

export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <Link href={`/portfolio/${project.slug}`} className="article-card">
      <Cover src={project.image_url} alt="" sizes={cardSizes} />
      <div className="article-card-copy">
        <p className="muted mono">{categories[project.category]}{project.client ? ` · ${project.client}` : ''}</p>
        <h3 dir="auto">{project.title}</h3>
        <p className="mono article-excerpt" dir="auto">{project.description}</p>
        {project.tech_stack.length > 0 && <ul className="tags" aria-label="Technologies">{project.tech_stack.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>}
        <span className="article-link">View case study</span>
      </div>
    </Link>
  )
}

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link href={`/blog/${article.slug}`} className="article-card">
      <Cover src={article.image_url} alt="" sizes={cardSizes} />
      <div className="article-card-copy">
        {article.published_at && <p className="muted mono"><time dateTime={article.published_at}>{formatDate(article.published_at)}</time></p>}
        <h3 dir="auto">{article.title}</h3>
        <p className="mono article-excerpt" dir="auto">{article.excerpt}</p>
        <span className="article-link">Read article</span>
      </div>
    </Link>
  )
}

const services = [
  ['Web and UI Design', 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=85'],
  ['Web Apps Development', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85'],
  ['Mobile Development', 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=85'],
] as const

export function ServiceGrid() {
  return <div className="service-grid">{services.map(([label, src]) => <article key={label}><Cover src={src.replace(/&w=1200&q=85$/, '&w=800&q=75')} alt="" sizes={cardSizes} /><p className="mono">{label}</p></article>)}</div>
}
