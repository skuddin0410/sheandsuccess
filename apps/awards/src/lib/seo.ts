import type { Metadata } from 'next'

import { META } from '@/design/generated/meta'

export const SITE_URL = (process.env.SITE_URL || 'https://sheandsuccessawards.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'She & Success Business Awards'
export const DEFAULT_IMAGE = `${SITE_URL}/assets/brand/share.jpeg`

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** Page metadata from the design page's own title and meta tags (design-src/*.html <helmet>). */
export function pageMeta(name: keyof typeof META): Metadata {
  const m = META[name] as { route: string; title: string; description: string; ogImage: string; canonical: string; robots: string }
  const url = absolute(m.canonical || m.route || '/')
  const image = m.ogImage ? absolute(m.ogImage) : DEFAULT_IMAGE
  const noindex = NOINDEX || /noindex/.test(m.robots) || !m.route
  return {
    title: { absolute: m.title },
    description: m.description,
    ...(m.route ? { alternates: { canonical: url } } : {}),
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_CA', title: m.title, description: m.description, url, images: [{ url: image }] },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description, images: [image] },
  }
}
