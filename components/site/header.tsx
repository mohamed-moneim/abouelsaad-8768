'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { navItems } from './nav'

export function SiteHeader() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Mohamed Abouelsaad home" onClick={close}>
        <Image src="/abouelsaad-logo.png" alt="" width={972} height={744} sizes="120px" loading="eager" />
      </Link>
      <nav id="primary-nav" className={`nav ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        {navItems.map(([label, href]) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={active ? 'active' : undefined} onClick={close}>{label}</Link>
        })}
      </nav>
      <Link href="/contact" className="button button-primary hire" onClick={close}>Hire Me</Link>
      <button type="button" className="menu-toggle" aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isOpen} aria-controls="primary-nav" onClick={() => setIsOpen((open) => !open)}>
        {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
    </header>
  )
}
