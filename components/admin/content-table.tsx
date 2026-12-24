import Link from 'next/link'
import { formatDate } from '@/lib/content-types'

type Row = { id: string; title: string; slug: string; published: boolean; updated_at: string; note?: string }

export function ContentTable({ heading, addLabel, base, publicBase, rows, empty }: { heading: string; addLabel: string; base: string; publicBase: string; rows: Row[]; empty: string }) {
  return (
    <>
      <div className="adm-title"><h1>{heading}</h1><Link href={`${base}/new`} className="adm-btn adm-btn-primary">{addLabel}</Link></div>
      {rows.length === 0 ? <p className="adm-empty">{empty}</p> : (
        <ul className="adm-list">
          {rows.map((row) => (
            <li key={row.id}>
              <div><Link href={`${base}/${row.id}`} dir="auto">{row.title}</Link><small>{row.note ? `${row.note} · ` : ''}Updated {formatDate(row.updated_at)}</small></div>
              <span className={`adm-badge ${row.published ? 'is-live' : ''}`}>{row.published ? 'Published' : 'Draft'}</span>
              {row.published ? <Link href={`${publicBase}/${row.slug}`} target="_blank">View</Link> : <Link href={`${base}/${row.id}/preview`} target="_blank">Preview</Link>}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
