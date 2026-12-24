'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { deleteContent, saveContent, type ContentKind } from '@/app/admin/(panel)/actions'
import { categories, type Article, type Project } from '@/lib/content-types'
import { RichTextEditor } from './rich-text-editor'
import { uploadImage } from './upload'

const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100).replace(/-+$/, '')

export function ContentForm({ kind, item }: { kind: ContentKind; item?: Article | Project }) {
  const router = useRouter()
  const isProject = kind === 'project'
  const project = isProject ? (item as Project | undefined) : undefined
  const listPath = isProject ? '/admin/portfolio' : '/admin/articles'
  const publicPath = isProject ? '/portfolio' : '/blog'

  const [values, setValues] = useState({
    title: item?.title ?? '',
    slug: item?.slug ?? '',
    summary: (isProject ? project?.description : (item as Article | undefined)?.excerpt) ?? '',
    image_url: item?.image_url ?? '',
    category: project?.category ?? 'web',
    url: project?.url ?? '',
    client: project?.client ?? '',
    project_role: project?.project_role ?? '',
    tech_stack: project?.tech_stack.join(', ') ?? '',
  })
  const body = useRef(item?.content ?? '')
  const slugTouched = useRef(Boolean(item))
  const revision = useRef(0)
  const [dirty, setDirty] = useState(false)
  const [published, setPublished] = useState(item?.published ?? false)
  const [savedSlug, setSavedSlug] = useState(item?.slug ?? '')
  const [uploads, setUploads] = useState(0)
  const [message, setMessage] = useState<{ ok: boolean; text: string; field?: string } | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const changed = () => { revision.current += 1; setDirty(true) }
  const setBusy = (busy: boolean) => setUploads((count) => count + (busy ? 1 : -1))
  function set(name: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [name]: value, ...(name === 'title' && !slugTouched.current ? { slug: slugify(value) } : {}) }))
    changed()
  }

  function save(publish: boolean) {
    const { summary, category, url, client, project_role, tech_stack, ...shared } = values
    const form = new FormData()
    const fields = isProject ? { ...shared, description: summary, category, url, client, project_role, tech_stack } : { ...shared, excerpt: summary }
    for (const [name, value] of Object.entries(fields)) form.set(name, value)
    form.set('content', body.current)
    const savedRevision = revision.current
    setMessage(null)
    startTransition(async () => {
      const result = await saveContent(kind, item?.id ?? null, publish, form).catch(() => ({ ok: false as const, error: 'Could not reach the server. Your text is still here, so please try again.', field: undefined }))
      if (!result.ok) return setMessage({ ok: false, text: result.error, field: result.field })
      if (revision.current === savedRevision) setDirty(false)
      setPublished(result.published)
      setSavedSlug(result.slug)
      setMessage({ ok: true, text: publish ? 'Published. Your site is up to date.' : published ? 'Saved as a draft and removed from your site.' : 'Draft saved.' })
      if (!item) router.replace(`${listPath}/${result.id}`)
    })
  }

  async function uploadCover(file?: File) {
    if (!file) return
    setBusy(true)
    setMessage(null)
    try { set('image_url', await uploadImage(file)) } catch (cause) { setMessage({ ok: false, text: cause instanceof Error ? cause.message : 'The image could not be uploaded.', field: 'image_url' }) } finally { setBusy(false) }
  }

  const invalid = (...names: string[]) => (message?.field && names.includes(message.field) ? true : undefined)
  const disabled = pending || uploads > 0

  return (
    <form className="adm-edit" onSubmit={(event) => { event.preventDefault(); save(published) }}>
      <div className="adm-title">
        <div><Link href={listPath} onClick={(event) => { if (dirty && !window.confirm('Leave without saving your changes?')) event.preventDefault() }}>← {isProject ? 'All case studies' : 'All articles'}</Link><h1>{item ? 'Edit' : 'New'} {isProject ? 'case study' : 'article'}</h1></div>
        <span className={`adm-badge ${published ? 'is-live' : ''}`}>{published ? 'Published' : 'Draft'}</span>
      </div>

      <div className="adm-columns">
        <div className="adm-stack">
          <label className="adm-field"><span>Title</span><input dir="auto" value={values.title} aria-invalid={invalid('title')} onChange={(event) => set('title', event.target.value)} /></label>
          <label className="adm-field"><span>Short summary</span><textarea dir="auto" rows={3} maxLength={400} value={values.summary} aria-invalid={invalid('excerpt', 'description')} onChange={(event) => set('summary', event.target.value)} /><small>Shown on cards and in search results.</small></label>
          <div className="adm-field"><span id="body-label">Body</span><RichTextEditor initial={item?.content ?? ''} labelledBy="body-label" onBusy={setBusy} onChange={(html) => { body.current = html; changed() }} /></div>
        </div>

        <aside className="adm-stack">
          <label className="adm-field"><span>Page address</span><input dir="ltr" value={values.slug} aria-invalid={invalid('slug')} onChange={(event) => { slugTouched.current = true; set('slug', event.target.value) }} /><small dir="ltr">{publicPath}/{values.slug || '...'}</small></label>
          <div className="adm-field">
            <span>Cover image</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {values.image_url && <img className="adm-cover" src={values.image_url} alt="Current cover" />}
            <div className="adm-row">
              <label className="adm-btn">{values.image_url ? 'Replace image' : 'Upload image'}<input className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { void uploadCover(event.target.files?.[0]); event.target.value = '' }} /></label>
              {values.image_url && <button type="button" className="adm-btn" onClick={() => set('image_url', '')}>Remove</button>}
            </div>
            <input type="text" aria-label="Or paste an image link" placeholder="Or paste an https:// image link" value={values.image_url.startsWith('/media/') ? '' : values.image_url} aria-invalid={invalid('image_url')} onChange={(event) => set('image_url', event.target.value)} />
          </div>
          {isProject && (
            <>
              <label className="adm-field"><span>Type</span><select value={values.category} onChange={(event) => set('category', event.target.value)}>{Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label className="adm-field"><span>Client <em>optional</em></span><input dir="auto" value={values.client} onChange={(event) => set('client', event.target.value)} /></label>
              <label className="adm-field"><span>Your role <em>optional</em></span><input dir="auto" value={values.project_role} onChange={(event) => set('project_role', event.target.value)} /></label>
              <label className="adm-field"><span>Technologies <em>optional</em></span><input value={values.tech_stack} placeholder="Next.js, Flutter, PostgreSQL" onChange={(event) => set('tech_stack', event.target.value)} /><small>Separate with commas.</small></label>
              <label className="adm-field"><span>Project link <em>optional</em></span><input type="text" inputMode="url" placeholder="https://" value={values.url} aria-invalid={invalid('url')} onChange={(event) => set('url', event.target.value)} /></label>
            </>
          )}
        </aside>
      </div>

      <div className="adm-savebar">
        <div aria-live="polite" className={message ? (message.ok ? 'adm-ok' : 'adm-error') : ''}>{uploads > 0 ? 'Uploading image...' : message?.text ?? (dirty ? 'You have unsaved changes.' : '')}</div>
        {item && <button type="button" className="adm-btn adm-btn-danger" disabled={disabled} onClick={() => { if (window.confirm(`Delete "${values.title}" permanently? This cannot be undone.`)) { setDirty(false); startTransition(() => deleteContent(kind, item.id)) } }}>Delete</button>}
        {item && (published ? <Link className="adm-btn" href={`${publicPath}/${savedSlug}`} target="_blank">View</Link> : <Link className="adm-btn" href={`${listPath}/${item.id}/preview`} target="_blank">Preview</Link>)}
        <button type="button" className="adm-btn" disabled={disabled} onClick={() => save(false)}>{published ? 'Unpublish' : 'Save draft'}</button>
        <button type="button" className="adm-btn adm-btn-primary" disabled={disabled} onClick={() => save(true)}>{pending ? 'Saving...' : published ? 'Save changes' : 'Publish'}</button>
      </div>
    </form>
  )
}
