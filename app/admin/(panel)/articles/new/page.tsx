import { ContentForm } from '@/components/admin/content-form'
import { requireAdmin } from '@/lib/auth'

export const metadata = { title: 'New article' }

export default async function NewPage() {
  await requireAdmin()
  return <ContentForm kind="article" />
}
