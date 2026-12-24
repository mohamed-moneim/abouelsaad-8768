import type { Metadata } from 'next'
import { site } from './site'

export function pageMetadata({ title, description, path, image, publishedTime }: {
  title?: string
  description: string
  path: string
  image?: string | null
  publishedTime?: string
}): Metadata {
  const shareTitle = title ? `${title} | ${site.name}` : site.title
  const images = image ? [{ url: image, alt: title }] : [site.ogImage]
  return {
    title: title ?? { absolute: site.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(publishedTime ? { type: 'article' as const, publishedTime } : { type: 'website' as const }),
      locale: 'en_US', siteName: site.name, url: path, title: shareTitle, description, images,
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images },
  }
}
