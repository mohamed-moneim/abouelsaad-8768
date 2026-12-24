import { ContentForm } from '@/components/admin/content-form'
import { requireAdmin } from '@/lib/auth'

export const metadata = { title: 'New case study' }

export default async function NewPage() {
  await requireAdmin()
  return <ContentForm kind="project" />
}
