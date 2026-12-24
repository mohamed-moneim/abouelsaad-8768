'use client'

export default function SiteError({ reset }: { reset: () => void }) {
  return <section className="section-wrap page-section"><h1>This page could not load</h1><p className="mono">Something went wrong on our side. Please try again in a moment.</p><button type="button" className="button button-primary" onClick={reset}>Try again</button></section>
}
