import type { Endpoint, PayloadRequest } from 'payload'
import sharp from 'sharp'

import { hasRole } from '../access'

/**
 * GET /api/magazine-from-issuu?url=https://issuu.com/canadiansme/docs/...   (Admin, Editor, Publisher)
 *
 * The "Fill in from Issuu" button on a magazine issue (components/IssuuFill.tsx). Reads the Issuu page,
 * saves page 1 as the cover in the media library (1200 px wide, like earlier covers) and returns the
 * month, description, cover and the next issue number. The editor fills the form with them; nothing is
 * saved to the issue until the editor saves. The cover headline is left to the editor.
 */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))

const metaOf = (html: string, key: string): string => {
  const a = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`, 'i'))
  const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`, 'i'))
  return decode((a?.[1] ?? b?.[1] ?? '').trim())
}

/** Whole sentences only, at most about 420 characters. */
const sentences = (text: string) => {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= 420 && /[.!?]$/.test(t)) return t
  const cut = t.slice(0, 420)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  return end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…'
}

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } })

export const issuuFillEndpoint: Endpoint = {
  path: '/magazine-from-issuu',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    if (!hasRole(req.user as never, 'admin', 'editor', 'publisher')) return fail(401, 'Please log in to the CMS.')
    const m = String(req.searchParams.get('url') || '')
      .trim()
      .match(/^https?:\/\/(?:www\.)?issuu\.com\/([\w.-]+)\/docs\/([\w.-]+)/i)
    if (!m) return fail(400, 'Paste the Issuu link of the issue, like https://issuu.com/canadiansme/docs/…')
    const readUrl = `https://issuu.com/${m[1]}/docs/${m[2]}`

    let html = ''
    try {
      const res = await fetch(readUrl, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; CanadianSME-CMS/1.0)', accept: 'text/html' }, signal: AbortSignal.timeout(12_000) })
      if (!res.ok) return fail(502, `Issuu answered ${res.status}. Check the link, or fill in the issue by hand.`)
      html = await res.text()
    } catch {
      return fail(504, 'Issuu did not answer in time. Try again, or fill in the issue by hand.')
    }

    const docTitle = metaOf(html, 'og:title')
    let description = ''
    let published = ''
    for (const block of html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || []) {
      try {
        const data = JSON.parse(block.replace(/^<script[^>]*>|<\/script>$/gi, ''))
        if (typeof data?.description === 'string' && data.description.length > description.length) description = data.description
        if (typeof data?.datePublished === 'string') published = data.datePublished
      } catch {
        /* not JSON: ignore */
      }
    }
    if (!description) description = metaOf(html, 'og:description') || metaOf(html, 'description')

    // Month: from the title ("… November 2026"), else the link ("…_november_2026"), else the publish date.
    const fromText = (s: string) => {
      const x = s.match(new RegExp(`(${MONTHS.join('|')})[\\s_-]+(\\d{4})`, 'i'))
      return x ? `${MONTHS.find((n) => n.toLowerCase() === x[1].toLowerCase())} ${x[2]}` : ''
    }
    let month = fromText(docTitle) || fromText(m[2])
    if (!month && published) {
      const d = new Date(published)
      if (!Number.isNaN(d.getTime())) month = `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
    }

    // Next issue number.
    const last = await req.payload.find({ collection: 'magazine-issues' as never, sort: '-number', limit: 1, depth: 0, draft: true, req })
    const number = (Number((last.docs[0] as { number?: number } | undefined)?.number) || 0) + 1

    // Cover: page 1 at full size, saved 1200 px wide.
    let coverId: number | string | null = null
    const coverAlt = `CanadianSME Small Business Magazine${month ? `, ${month}` : ''} cover`
    const og = metaOf(html, 'og:image')
    if (/^https:\/\/image\.isu\.pub\//i.test(og)) {
      try {
        const big = og.replace(/page_1(?:_[a-z_]+)?\.jpg(\?.*)?$/i, 'page_1.jpg')
        const img = await fetch(big, { signal: AbortSignal.timeout(15_000) })
        if (img.ok) {
          const data = await sharp(Buffer.from(await img.arrayBuffer())).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
          const slugMonth = (month || m[2]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
          const media = await req.payload.create({
            collection: 'media',
            data: { alt: coverAlt } as never,
            file: { data, mimetype: 'image/jpeg', name: `canadiansme-magazine-${slugMonth}-cover.jpg`, size: data.length },
            req,
            overrideAccess: false,
          })
          coverId = media.id
        }
      } catch (e) {
        req.payload.logger.error(`[magazine-from-issuu] cover not saved: ${(e as Error).message}`)
      }
    }

    return Response.json(
      { readUrl, month, desc: description ? sentences(description) : '', coverId, coverAlt, number, docTitle },
      { headers: { 'cache-control': 'no-store' } },
    )
  },
}
