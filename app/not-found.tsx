import Link from 'next/link'
import SiteLayout from './(site)/layout'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return <SiteLayout><section className="section-wrap page-section"><h1>Page not found</h1><p className="mono">This page may have moved, or the link may be out of date.</p><div className="button-row"><Link href="/" className="button button-primary">Go to homepage</Link></div></section></SiteLayout>
}
