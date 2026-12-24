'use client'

import { useState } from 'react'
import { categories, type ArticleSummary, type Category, type ProjectSummary } from '@/lib/content-types'
import { ArticleCard, ProjectCard } from './sections'

export function ProjectBrowser({ projects, limit }: { projects: ProjectSummary[]; limit?: number }) {
  const [category, setCategory] = useState<Category | 'all'>('all')
  const available = (Object.keys(categories) as Category[]).filter((key) => projects.some((project) => project.category === key))
  const visible = projects.filter((project) => category === 'all' || project.category === category).slice(0, limit)
  if (!projects.length) return <p className="mono portfolio-status">Case studies are on the way.</p>
  return (
    <>
      {available.length > 1 && (
        <div className="filter-row" role="group" aria-label="Filter projects">
          {(['all', ...available] as const).map((key) => (
            <button key={key} type="button" aria-pressed={category === key} className={`button ${category === key ? 'button-primary' : 'button-outline'}`} onClick={() => setCategory(key)}>
              {key === 'all' ? 'All' : categories[key]}
            </button>
          ))}
        </div>
      )}
      <div className="portfolio-grid">{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
    </>
  )
}

const PAGE_SIZE = 6

export function ArticleBrowser({ articles }: { articles: ArticleSummary[] }) {
  const [page, setPage] = useState(1)
  const pages = Math.ceil(articles.length / PAGE_SIZE)
  if (!articles.length) return <p className="mono portfolio-status">The first articles are on the way.</p>
  return (
    <>
      <div className="blog-grid">{articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((article) => <ArticleCard key={article.id} article={article} />)}</div>
      {pages > 1 && (
        <nav className="pagination" aria-label="Article pages">
          <button type="button" className="button button-outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="mono" aria-live="polite">Page {page} of {pages}</span>
          <button type="button" className="button button-outline" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      )}
    </>
  )
}
