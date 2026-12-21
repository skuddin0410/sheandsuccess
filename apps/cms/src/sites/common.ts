/**
 * Helpers for the Awards and Foundation APIs: documents in, plain JSON out (pictures as Img, files as URLs).
 * Pure functions (no Payload imports), unit-tested in __tests__/sites.test.ts.
 */
import { mediaUrl, obj, rows, str, texts, type Doc } from '../site/common'

export { obj, rows, str, texts, type Doc }

export type SiteImg = { src: string; sm: string; full: string; alt: string; w?: number; h?: number }

const abs = (u: string, base: string) => (u.startsWith('/') ? base.replace(/\/$/, '') + u : u)

/** An uploaded picture as the websites use it: `src` large, `sm` card size, `full` the original file. */
export const imgOf = (m: unknown, base: string): SiteImg | null => {
  const d = obj(m)
  const src = mediaUrl(d, base, 'large')
  if (!d || !src) return null
  const full = str(d.url) ? abs(str(d.url), base) : src
  return { src, sm: mediaUrl(d, base, 'card') || src, full, alt: str(d.alt), ...(d.width ? { w: Number(d.width), h: Number(d.height) } : {}) }
}

/** Every WebP size of a picture, for srcset: "url 640w, url 1280w, …". */
export const srcsetOf = (m: unknown, base: string): string => {
  const d = obj(m)
  if (!d) return ''
  const out: string[] = []
  for (const k of ['card', 'large', 'xlarge']) {
    const z = obj(d.sizes?.[k])
    if (z?.url && z.width) out.push(`${abs(str(z.url), base)} ${Number(z.width)}w`)
  }
  if (d.url && d.width && !out.some((x) => x.endsWith(` ${Number(d.width)}w`))) out.push(`${abs(str(d.url), base)} ${Number(d.width)}w`)
  return out.join(', ')
}

const DROP = new Set(['id', 'createdAt', 'updatedAt', 'globalType', '_status', 'blockName', 'createdBy', 'wpId', 'wpUrl'])
const isUpload = (d: Doc) => 'mimeType' in d && 'filename' in d
const isImage = (d: Doc) => isUpload(d) && /^image\//.test(str(d.mimeType))

/**
 * A document as a website needs it: pictures become Img, other files (PDF) their URL, ids and timestamps go.
 * Everything else is copied as it is.
 */
export const clean = (v: unknown, base: string): unknown => {
  if (Array.isArray(v)) return v.map((x) => clean(x, base))
  const d = obj(v)
  if (!d) return v
  if (isImage(d)) return imgOf(d, base)
  if (isUpload(d)) return abs(str(d.url), base)
  const out: Doc = {}
  for (const [k, x] of Object.entries(d)) if (!DROP.has(k)) out[k] = clean(x, base)
  return out
}
