import { notFound } from 'next/navigation'
import { ArticleView } from '@/components/site/detail'
import { requireAdmin } from '@/lib/auth'
import { getArticleById } from '@/lib/content'

export const metadata = { title: 'Preview' }

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const item = await getArticleById((await params).id)
  if (!item) notFound()
  return <><p className="adm-notice">Preview of the last saved version. Only you can see this page.</p><ArticleView article={item} /></>
}
