import type { Metadata } from 'next'

import { PAGES } from '@/design/generated/pages'

export const SITE_URL = (process.env.SITE_URL || 'https://sheandsuccessawards.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'She & Success Business Awards'
export const DEFAULT_IMAGE = `${SITE_URL}/assets/brand/share.jpeg`

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** Title and description from the design page itself, plus the canonical address and sharing tags it asked for. */
export function pageMeta(route: string): Metadata {
  const p = PAGES[route]
  const url = absolute(route)
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: url },
    robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_CA', title: p.title, description: p.description, url, images: [{ url: DEFAULT_IMAGE }] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [DEFAULT_IMAGE] },
  }
}
