import Link from 'next/link'
import { logout } from '../auth-actions'
import { AdminNav } from '@/components/admin/nav'
import { requireAdmin } from '@/lib/auth'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()
  return (
    <>
      <header className="adm-header">
        <strong>Site admin</strong>
        <AdminNav />
        <div className="adm-header-end"><Link href="/" target="_blank">View site</Link><span>{user.name}</span><form action={logout}><button type="submit" className="adm-btn">Sign out</button></form></div>
      </header>
      <main className="adm-main">{children}</main>
    </>
  )
}
