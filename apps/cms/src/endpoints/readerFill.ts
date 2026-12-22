import type { Endpoint, PayloadRequest } from 'payload'
import sharp from 'sharp'

import { hasRole } from '../access'
import { isReaderFile, readerIssue, readerIssues, readerLink, readerMonth, readerSlug } from '../utilities/reader'

/**
 * The "Fill in from read.canadiansme.ca" button on a magazine issue (components/ReaderFill.tsx).
 * (Admin, Editor, Publisher)
 *
 *   GET /api/magazine-from-reader?url=https://read.canadiansme.ca/read?issue=…
 *     Reads the issue from read.canadiansme.ca, saves its cover in the media library (1200 px wide) and
 *     returns the link, month, issue date, description, cover headline and the next issue number. The
 *     editor's form is filled with them; nothing is saved to the issue until the editor saves.
 *
 *   GET /api/magazine-reader-issues
 *     The newest She & Success issues on read.canadiansme.ca, for the "pick an issue" list.
 */
const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } })
const ok = (data: unknown) => Response.json(data, { headers: { 'cache-control': 'no-store' } })
const allowed = (req: PayloadRequest) => hasRole(req.user as never, 'admin', 'editor', 'publisher')

/** Whole sentences only, at most about 420 characters. */
const sentences = (text: string) => {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= 420 && /[.!?]$/.test(t)) return t
  const cut = t.slice(0, 420)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  return end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…'
}

export const readerListEndpoint: Endpoint = {
  path: '/magazine-reader-issues',
  method: 'get',
  handler: async (req) => {
    if (!allowed(req)) return fail(401, 'Please log in to the CMS.')
    try {
      const issues = await readerIssues(24)
      const have = await req.payload.find({ collection: 'magazine-issues' as never, limit: 0, pagination: false, depth: 0, draft: true, req, select: { readUrl: true } as never })
      const used = new Set((have.docs as { readUrl?: string }[]).map((d) => readerSlug(d.readUrl)).filter(Boolean))
      return ok({ issues: issues.map((i) => ({ slug: i.slug, title: i.title, month: readerMonth(i), url: readerLink(i.slug), added: used.has(i.slug) })) })
    } catch (e) {
      return fail(502, `Could not reach read.canadiansme.ca (${(e as Error).message}).`)
    }
  },
}

export const readerFillEndpoint: Endpoint = {
  path: '/magazine-from-reader',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    if (!allowed(req)) return fail(401, 'Please log in to the CMS.')
    const slug = readerSlug(String(req.searchParams.get('url') || ''))
    if (!slug) return fail(400, 'Paste the issue’s read.canadiansme.ca link, like https://read.canadiansme.ca/read?issue=…')

    let issue
    try {
      issue = await readerIssue(slug)
    } catch (e) {
      return fail(504, `read.canadiansme.ca did not answer (${(e as Error).message}). Try again, or fill in the issue by hand.`)
    }
    if (!issue) return fail(404, 'No published issue with that link on read.canadiansme.ca. Publish it there first, then try again.')

    const month = readerMonth(issue)

    // Next issue number.
    const last = await req.payload.find({ collection: 'magazine-issues' as never, sort: '-number', limit: 1, depth: 0, draft: true, req })
    const number = (Number((last.docs[0] as { number?: number } | undefined)?.number) || 0) + 1

    // Cover: the reader's cover picture, saved 1200 px wide.
    let coverId: number | string | null = null
    const coverAlt = `She & Success Business Magazine${month ? `, ${month}` : ''} cover`
    if (isReaderFile(issue.cover_url)) {
      try {
        const img = await fetch(issue.cover_url, { signal: AbortSignal.timeout(15_000) })
        if (img.ok) {
          const data = await sharp(Buffer.from(await img.arrayBuffer())).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
          const name = (month || slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
          const media = await req.payload.create({
            collection: 'media',
            data: { alt: coverAlt } as never,
            file: { data, mimetype: 'image/jpeg', name: `she-and-success-magazine-${name}-cover.jpg`, size: data.length },
            req,
            overrideAccess: false,
          })
          coverId = media.id
        }
      } catch (e) {
        req.payload.logger.error(`[magazine-from-reader] cover not saved: ${(e as Error).message}`)
      }
    }

    return ok({
      readUrl: readerLink(slug),
      month,
      issueDate: issue.issue_date ? `${issue.issue_date}T12:00:00.000Z` : null,
      desc: issue.description ? sentences(issue.description) : '',
      title: issue.cover_story_title || '',
      coverId,
      coverAlt,
      number,
      docTitle: issue.title,
    })
  },
}
