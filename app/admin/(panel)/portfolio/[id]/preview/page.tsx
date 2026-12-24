import { notFound } from 'next/navigation'
import { ProjectView } from '@/components/site/detail'
import { requireAdmin } from '@/lib/auth'
import { getProjectById } from '@/lib/content'

export const metadata = { title: 'Preview' }

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const item = await getProjectById((await params).id)
  if (!item) notFound()
  return <><p className="adm-notice">Preview of the last saved version. Only you can see this page.</p><ProjectView project={item} /></>
}
