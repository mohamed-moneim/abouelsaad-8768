import { SocialLinks } from '@/components/site/chrome'
import { SectionTitle } from '@/components/site/sections'
import { pageMetadata } from '@/lib/metadata'
import { ContactForm } from './contact-form'

export const metadata = pageMetadata({ title: 'Contact', description: 'Contact Mohamed Abouelsaad about a project, a remote role or a consultation.', path: '/contact' })

export default function ContactPage() {
  return (
    <section className="section-wrap contact page-section">
      <div className="contact-form"><SectionTitle as="h1" title="Contact Me" /><p className="mono contact-copy">Whether you have a project idea, a remote job opportunity, need a consultation, or just want to say hello, feel free to reach out.</p><ContactForm /></div>
      <aside className="social"><h2>Find me online</h2><SocialLinks /></aside>
    </section>
  )
}
