import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectView } from '@/components/site/detail'
import { getPublishedProject, getPublishedProjects } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'

export const revalidate = 300
type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = async () => (await getPublishedProjects()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getPublishedProject((await params).slug)
  if (!project) return { title: 'Project not found' }
  return pageMetadata({ title: project.title, description: project.description, path: `/portfolio/${project.slug}`, image: project.image_url })
}

export default async function ProjectPage({ params }: Props) {
  const project = await getPublishedProject((await params).slug)
  if (!project) notFound()
  return <ProjectView project={project} />
}
