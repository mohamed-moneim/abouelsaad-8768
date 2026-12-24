import Link from 'next/link'
import { SectionTitle, ServiceGrid } from '@/components/site/sections'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({ title: 'Services', description: 'Web and UI design, web app development and Flutter mobile development by Mohamed Abouelsaad.', path: '/services' })

export default function ServicesPage() {
  return <section className="section-wrap services page-section"><SectionTitle as="h1" title="My Services" /><p className="mono intro">I build high-quality apps end to end as a full-stack developer, with strong front-end and back-end skills in Node.js, React and Tailwind. That includes e-commerce projects, SaaS products and landing pages.</p><ServiceGrid /><div className="button-row"><Link href="/contact" className="button button-primary">Discuss your project</Link></div></section>
}
