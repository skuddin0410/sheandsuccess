import type { Metadata } from 'next'

import type { Seo } from '@sheandsuccess/shared'

export const SITE_URL = (process.env.SITE_URL || 'https://sheandsuccess.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'She & Success Business Magazine'
export const DEFAULT_IMAGE = '/assets/og-default.jpg'

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** The CMS builds canonicals with its own idea of the site address; always use this site's address. */
const canonicalOf = (seo: Seo, path: string) => {
  try {
    const u = new URL(seo.canonical)
    if (/^(www\.)?sheandsuccess\.ca$/.test(u.hostname) || u.hostname === 'localhost') return absolute(u.pathname)
    return seo.canonical
  } catch {
    return absolute(path)
  }
}

/**
 * Page metadata. Titles follow WordPress (AIOSEO): "<Title> - She & Success Business Magazine".
 */
export function meta(seo: Seo, path: string, opts: { type?: 'website' | 'article'; published?: string; modified?: string; plainTitle?: boolean } = {}): Metadata {
  const url = canonicalOf(seo, path)
  const title = opts.plainTitle ? seo.title : `${seo.title} - ${SITE_NAME}`
  const image = seo.image || absolute(DEFAULT_IMAGE)
  return {
    title: { absolute: title },
    description: seo.description || undefined,
    alternates: { canonical: url },
    robots: NOINDEX || seo.noIndex ? { index: false, follow: !NOINDEX } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: opts.type || 'website',
      url,
      title: seo.title,
      description: seo.description || undefined,
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [{ url: image }],
      ...(opts.published ? { publishedTime: opts.published } : {}),
      ...(opts.modified ? { modifiedTime: opts.modified } : {}),
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description || undefined, images: [image], site: '@shesuccessmag' },
  }
}
