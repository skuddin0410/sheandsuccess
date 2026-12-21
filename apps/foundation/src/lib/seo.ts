import type { Metadata } from 'next'

export const SITE_URL = (process.env.SITE_URL || 'https://sheandsuccessfoundation.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'She & Success Foundation'

/** Page metadata, as the old site wrote it (title as is, canonical without .html). */
export function meta(p: { title: string; description?: string; image?: string; path: string; article?: boolean; isHome?: boolean }): Metadata {
  const url = `${SITE_URL}${p.path === '/' ? '/' : p.path}`
  return {
    title: { absolute: p.title },
    ...(p.description ? { description: p.description } : {}),
    alternates: { canonical: url },
    robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: p.article ? 'article' : 'website',
      siteName: SITE_NAME,
      url,
      ...(p.isHome ? {} : { title: p.title }),
      ...(p.description ? { description: p.description } : {}),
      ...(p.image ? { images: [{ url: p.image }] } : {}),
    },
    twitter: { card: p.image ? 'summary_large_image' : 'summary', ...(p.isHome ? {} : { title: p.title }) },
  }
}
