import { ContentTable } from '@/components/admin/content-table'
import { requireAdmin } from '@/lib/auth'
import { getAllArticles } from '@/lib/content'

export const metadata = { title: 'Blog' }

export default async function ArticlesPage() {
  await requireAdmin()
  return <ContentTable heading="Blog articles" addLabel="New article" base="/admin/articles" publicBase="/blog" rows={await getAllArticles()} empty="No articles yet. Write your first one." />
}
