import Image from 'next/image'
import { SectionTitle } from '@/components/site/sections'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({ title: 'About', description: 'Mohamed Abouelsaad has built web, SaaS and mobile software since 2016 for companies across Egypt, India and Saudi Arabia.', path: '/about' })

export default function AboutPage() {
  return (
    <section className="section-wrap about page-section">
      <div>
        <SectionTitle as="h1" title="About Me" />
        <p className="mono about-copy">Hi, I am Mohamed, a software engineer specializing in web and SaaS applications. I have worked in software development since 2016, gaining experience at companies across Egypt, India, and Saudi Arabia. I also work as a freelancer for both companies and individuals.</p>
        <p className="mono about-copy">Beyond web applications, I have extensive experience with Flutter, the cross-platform mobile framework, alongside foundational knowledge of native Android and iOS development using Kotlin and Swift.</p>
      </div>
      <Image src="/about.png" alt="Mohamed outdoors" width={610} height={671} sizes="(max-width: 900px) 92vw, 400px" />
    </section>
  )
}
