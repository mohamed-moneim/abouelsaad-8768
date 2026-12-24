import { notFound } from 'next/navigation'
import { ContentForm } from '@/components/admin/content-form'
import { requireAdmin } from '@/lib/auth'
import { getProjectById } from '@/lib/content'

export const metadata = { title: 'Edit case study' }

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const item = await getProjectById((await params).id)
  if (!item) notFound()
  return <ContentForm key={item.id} kind="project" item={item} />
}
