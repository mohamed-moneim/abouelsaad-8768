import { notFound } from 'next/navigation'
import { ContentForm } from '@/components/admin/content-form'
import { requireAdmin } from '@/lib/auth'
import { getArticleById } from '@/lib/content'

export const metadata = { title: 'Edit article' }

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const item = await getArticleById((await params).id)
  if (!item) notFound()
  return <ContentForm key={item.id} kind="article" item={item} />
}
