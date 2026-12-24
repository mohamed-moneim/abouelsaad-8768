import { ContentTable } from '@/components/admin/content-table'
import { requireAdmin } from '@/lib/auth'
import { getAllProjects } from '@/lib/content'
import { categories } from '@/lib/content-types'

export const metadata = { title: 'Case studies' }

export default async function ProjectsPage() {
  await requireAdmin()
  const rows = (await getAllProjects()).map((project) => ({ ...project, note: categories[project.category] }))
  return <ContentTable heading="Case studies" addLabel="New case study" base="/admin/portfolio" publicBase="/portfolio" rows={rows} empty="No case studies yet. Add your first project." />
}
