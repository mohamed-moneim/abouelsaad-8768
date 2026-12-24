import Link from 'next/link'
import { categories, formatDate, type Article, type Project } from '@/lib/content-types'
import { sanitizeBody } from '@/lib/sanitize'
import { Cover } from './sections'

const Body = ({ html }: { html: string }) => <div className="rich-text" dangerouslySetInnerHTML={{ __html: sanitizeBody(html) }} />
const coverSizes = '(max-width: 900px) 94vw, 900px'

export function ArticleView({ article }: { article: Article }) {
  return (
    <article className="article-page section-wrap">
      <Link href="/blog" className="article-back">← Back to blog</Link>
      <h1 dir="auto">{article.title}</h1>
      {article.published_at && <p className="muted mono"><time dateTime={article.published_at}>{formatDate(article.published_at)}</time></p>}
      {article.image_url && <Cover src={article.image_url} alt="" sizes={coverSizes} eager />}
      <Body html={article.content} />
    </article>
  )
}

export function ProjectView({ project }: { project: Project }) {
  const facts = [['Type', categories[project.category]], ['Client', project.client], ['My role', project.project_role]].filter((fact) => fact[1])
  return (
    <article className="article-page section-wrap">
      <Link href="/portfolio" className="article-back">← Back to portfolio</Link>
      <h1 dir="auto">{project.title}</h1>
      <p className="mono article-lead" dir="auto">{project.description}</p>
      <dl className="facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd dir="auto">{value}</dd></div>)}</dl>
      {project.tech_stack.length > 0 && <ul className="tags" aria-label="Technologies">{project.tech_stack.map((item) => <li key={item}>{item}</li>)}</ul>}
      {project.image_url && <Cover src={project.image_url} alt="" sizes={coverSizes} eager />}
      <Body html={project.content} />
      {project.url && <a className="button button-cyan" href={project.url} target="_blank" rel="noopener noreferrer">Visit project</a>}
    </article>
  )
}
