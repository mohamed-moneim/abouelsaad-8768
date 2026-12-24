import Image from 'next/image'
import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { site } from '@/lib/site'
import { navItems } from './nav'

// Brand marks: lucide no longer ships company logos.
const GitHubIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
const LinkedInIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.79 2.52 4.79 5.8V21h-4v-5.2c0-1.24-.02-2.84-1.8-2.84-1.8 0-2.08 1.33-2.08 2.75V21h-4.57V9.75Z" /></svg>

export function TopBar() {
  return (
    <div className="top-bar">
      <span>Get in touch</span>
      <nav aria-label="Contact information">
        <a href={site.phone.href} aria-label={`Phone: ${site.phone.label}`}><Phone size={16} aria-hidden="true" /><span>{site.phone.label}</span></a>
        <a href={`mailto:${site.email}`} aria-label={`Email: ${site.email}`}><Mail size={16} aria-hidden="true" /><span>{site.email}</span></a>
        <a href={site.location.href} target="_blank" rel="noopener noreferrer" aria-label={`Location: ${site.location.label}`}><MapPin size={16} aria-hidden="true" /><span>{site.location.label}</span></a>
      </nav>
    </div>
  )
}

export function SocialLinks() {
  return (
    <>
      <div className="social-icons">
        {site.linkedin && <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>}
        {site.github && <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>}
        <a href={`mailto:${site.email}`} aria-label="Email"><Mail aria-hidden="true" /></a>
      </div>
      {site.cv && <a className="button button-cyan" href={site.cv} download>Download my CV</a>}
    </>
  )
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Image src="/abouelsaad-logo.png" alt="Mohamed Abouelsaad" width={972} height={744} sizes="210px" />
        <p className="mono">Full-stack and mobile software engineer specializing in Node.js, React, Next.js and Flutter.</p>
      </div>
      <div><h3>Links</h3>{navItems.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</div>
      <div><h3>Have a project in mind?</h3><p className="mono">Tell me what you are building and I will get back to you.</p><Link href="/contact" className="button button-primary">Contact me</Link></div>
      <div><h3>Find me online</h3><SocialLinks /></div>
    </footer>
  )
}
