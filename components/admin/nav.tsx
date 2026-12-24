'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const items = [['Blog', '/admin/articles'], ['Case studies', '/admin/portfolio'], ['Messages', '/admin/messages']] as const

export function AdminNav() {
  const pathname = usePathname()
  return <nav aria-label="Admin">{items.map(([label, href]) => <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>)}</nav>
}
