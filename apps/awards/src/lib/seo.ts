import type { Seo } from '@sheandsuccess/shared/awards'
import type { Metadata } from 'next'

export const SITE_URL = (process.env.SITE_URL || 'https://sheandsuccessawards.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'She & Success Business Awards'
export const DEFAULT_IMAGE = `${SITE_URL}/assets/brand/share.jpeg`

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

const clip = (d: string) => {
  const t = (d || '').replace(/\s+/g, ' ').trim()
  return t.length > 170 ? t.slice(0, 167).replace(/\s+\S*$/, '') + '…' : t
}

/** Page metadata from the page's "Search & sharing" fields in the CMS. */
export function meta(seo: Seo | undefined, path: string, fallback: { title: string; description?: string; image?: string }): Metadata {
  const url = absolute(path)
  const title = seo?.title || fallback.title
  const description = clip(seo?.description || fallback.description || '')
  const image = seo?.image?.src || fallback.image || DEFAULT_IMAGE
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_CA', title, description, url, images: [{ url: image }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
