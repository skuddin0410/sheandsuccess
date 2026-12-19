/**
 * Pure helpers shared by the /api/site mappers. No Payload imports here: everything takes plain
 * documents (as Payload returns them, relations populated) and returns plain JSON, so the mappers
 * can be unit-tested without a database (see __tests__).
 */
import type { Card, Img, Seo } from '@sheandsuccess/shared'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Doc = Record<string, any>

export const obj = (v: unknown): Doc | null => (v && typeof v === 'object' ? (v as Doc) : null)
export const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
export const rows = <T = Doc>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
export const texts = (v: unknown): string[] => rows<Doc>(v).map((r) => str(r?.text)).filter(Boolean)

/** Absolute URL of a media document (or a size of it). Local-storage URLs are relative to the CMS. */
/**
 * Public URL of an image, preferring the optimized WebP sizes Payload made on upload.
 * The original is used only when it is already light (under ~450 KB) or no size exists:
 * some originals are 40-50 MB camera files or 1-2 MB PNG banners that would crawl on a phone.
 * A size that wasn't generated (the image was smaller than it) falls back to the nearest one.
 */
type Size = 'thumbnail' | 'card' | 'large' | 'xlarge' | 'og'
const FALLBACK: Record<string, Size[]> = {
  thumbnail: ['thumbnail', 'card', 'large'],
  card: ['card', 'large', 'xlarge'],
  large: ['large', 'xlarge'],
  xlarge: ['xlarge', 'large'],
  og: ['og', 'large', 'card'],
  default: ['xlarge', 'large'],
}
export const mediaUrl = (m: unknown, base: string, size?: Size): string => {
  const d = obj(m)
  if (!d) return ''
  const isImage = /^image\//.test(str(d.mimeType)) && !/svg|gif/.test(str(d.mimeType))
  const light = Number(d.filesize) > 0 && Number(d.filesize) < 450_000
  let u = ''
  if (isImage) {
    for (const s of FALLBACK[size || 'default']) {
      if (d.sizes?.[s]?.url) {
        u = str(d.sizes[s].url)
        break
      }
    }
    // Requested size bigger than the image: the original is the right size if it's light; else the card WebP.
    if (!u && !light && d.sizes?.card?.url) u = str(d.sizes.card.url)
    // Still the original JPEG/PNG? If a WebP copy exists at the same width (small images, e.g. a 300×600
    // ad), use it: same picture, a fraction of the bytes.
    if (!u && !/webp|avif/.test(str(d.mimeType))) {
      const w = Number(d.width) || 0
      const same = (['card', 'large', 'xlarge'] as Size[]).map((s) => d.sizes?.[s]).find((z) => z?.url && w > 0 && Number(z.width) >= w)
      if (same) u = str(same.url)
    }
  }
  if (!u) u = str(d.url || d.wpUrl)
  if (!u) return ''
  return u.startsWith('/') ? `${base.replace(/\/$/, '')}${u}` : u
}
export const mediaAlt = (m: unknown): string => str(obj(m)?.alt)

/** Dates are shown in the WordPress site's time zone (Settings › General), so they match the old site. */
const TZ = process.env.SITE_TIMEZONE || 'Asia/Kolkata'
const parts = (iso: unknown) => {
  const s = str(iso)
  if (!s) return null
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return null
  return d
}
/** "October 9, 2026" (Toronto time). */
export const fmtLong = (iso: unknown) => {
  const d = parts(iso)
  return d ? d.toLocaleDateString('en-US', { timeZone: TZ, month: 'long', day: 'numeric', year: 'numeric' }) : ''
}
/** "Oct 9, 2026" (Toronto time). */
export const fmtShort = (iso: unknown) => {
  const d = parts(iso)
  return d ? d.toLocaleDateString('en-US', { timeZone: TZ, month: 'short', day: 'numeric', year: 'numeric' }) : ''
}
/** "Oct 31" (Toronto time). */
export const fmtMonthDay = (iso: unknown) => {
  const d = parts(iso)
  return d ? d.toLocaleDateString('en-US', { timeZone: TZ, month: 'short', day: 'numeric' }) : ''
}
/** "August 2026". */
export const fmtMonthYear = (iso: unknown) => {
  const d = parts(iso)
  return d ? d.toLocaleDateString('en-US', { timeZone: TZ, month: 'long', year: 'numeric' }) : ''
}
/** YYYY-MM-DD of a moment in Toronto. */
export const torontoDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ })

export const postHref = (p: unknown) => {
  const s = str(obj(p)?.slug)
  return s ? `/${s}/` : ''
}
export const categoryOf = (p: Doc | null): Doc | null =>
  obj(p?.primaryCategory) ?? rows(p?.categories).map(obj).find(Boolean) ?? null
export const catTitle = (p: Doc | null) => str(categoryOf(p)?.title)
export const authorsOf = (p: Doc | null) => rows(p?.authors).map(obj).filter((a): a is Doc => Boolean(a))
export const authorName = (p: Doc | null) => str(authorsOf(p)[0]?.name) || 'She & Success'
export const minutes = (p: Doc | null) => Number(p?.readingTime) || 0
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')

/** An image as the website needs it (URL of the right size + alt + intrinsic size). */
export const img = (m: unknown, base: string, size?: 'thumbnail' | 'card' | 'large' | 'xlarge' | 'og'): Img | null => {
  const d = obj(m)
  const src = mediaUrl(d, base, size)
  if (!src) return null
  const z = size ? obj(d?.sizes?.[size]) : null
  const w = Number(z?.width || d?.width) || undefined
  const h = Number(z?.height || d?.height) || undefined
  return { src, alt: mediaAlt(d), ...(w && h ? { w, h } : {}) }
}

export const catLink = (c: Doc | null) => (c && str(c.slug) ? { name: str(c.title), href: `/category/${str(c.path) || str(c.slug)}/` } : null)

/** An article in lists, grids and sidebars. */
export const card = (p: Doc, base: string): Card => {
  const media = obj(p.featuredImage)
  return {
    id: p.id,
    href: postHref(p),
    title: str(p.title),
    excerpt: clip(str(p.excerpt).replace(/\s*\[?(\.\.\.|…|&hellip;)\]?$/, ''), 160),
    date: fmtLong(p.publishedAt),
    iso: str(p.publishedAt),
    cat: catLink(categoryOf(p)),
    img: img(media, base, 'card'),
    thumb: img(media, base, 'thumbnail'),
  }
}

export const clip = (s: string, n = 158) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length > n ? t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…' : t
}

export const seoFor = (opts: { title: string; description?: string; path: string; site: string; meta?: Doc | null; image?: string }): Seo => ({
  title: str(opts.meta?.title) || opts.title,
  description: clip(str(opts.meta?.description) || str(opts.description)),
  canonical: str(opts.meta?.canonicalUrl) || `${opts.site.replace(/\/$/, '')}${opts.path}`,
  noIndex: Boolean(opts.meta?.noIndex),
  image: opts.image || '',
})
