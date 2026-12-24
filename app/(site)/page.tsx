import Image from 'next/image'
import Link from 'next/link'
import { ArticleCard, SectionTitle, ServiceGrid } from '@/components/site/sections'
import { ProjectBrowser } from '@/components/site/lists'
import { getPublishedArticles, getPublishedProjects } from '@/lib/content'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'

export const revalidate = 300
export const metadata = pageMetadata({ description: site.description, path: '/' })

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: 'Full Stack Web and Mobile Developer',
  url: site.url,
  email: `mailto:${site.email}`,
  image: site.ogImage.url,
  sameAs: [site.github, site.linkedin].filter(Boolean),
}

export default async function HomePage() {
  const [projects, articles] = await Promise.all([getPublishedProjects(), getPublishedArticles()])
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section id="home" className="hero section-wrap">
        <div className="hero-copy">
          <p className="hero-greeting">Hi, I am Mohamed</p>
          <h1>A Software Engineer Specialized in Full Stack Web &amp; Mobile Development.</h1>
          <p className="hero-text">I have 10 years of experience building scalable, high-quality web and mobile apps: Android and iOS with Flutter, and the web with Node.js, React and Next.js.</p>
          <div className="button-row"><Link href="/contact" className="button button-primary">Let&apos;s Collaborate</Link><Link href="/portfolio" className="button button-outline">See My Work</Link></div>
        </div>
        <Image className="hero-image" src="/header.png" alt="Mohamed Abouelsaad at his desk" width={610} height={449} sizes="(max-width: 900px) 420px, 520px" loading="eager" fetchPriority="high" />
      </section>
      <section className="section-wrap services"><SectionTitle title="My Services" /><p className="mono intro">I build high-quality apps end to end as a full-stack developer, with strong front-end and back-end skills in Node.js, React and Tailwind.</p><ServiceGrid /></section>
      <section className="section-wrap portfolio"><SectionTitle title="Portfolio" /><p className="mono intro">Some of my previous work.</p><ProjectBrowser projects={projects} limit={6} />{projects.length > 6 && <div className="button-row"><Link href="/portfolio" className="button button-outline">View all projects</Link></div>}</section>
      <section className="section-wrap about">
        <div><SectionTitle title="About Me" /><p className="mono about-copy">I am a software engineer specializing in web and SaaS applications. I have worked in software development since 2016, gaining experience at companies across Egypt, India, and Saudi Arabia.</p><div className="button-row"><Link href="/about" className="button button-outline">More about me</Link></div></div>
        <Image src="/about.png" alt="Mohamed outdoors" width={610} height={671} sizes="(max-width: 900px) 92vw, 400px" />
      </section>
      {articles.length > 0 && <section className="section-wrap blog"><SectionTitle title="Latest Articles" /><div className="blog-grid">{articles.slice(0, 3).map((article) => <ArticleCard key={article.id} article={article} />)}</div><div className="button-row"><Link href="/blog" className="button button-outline">View all articles</Link></div></section>}
    </>
  )
}
