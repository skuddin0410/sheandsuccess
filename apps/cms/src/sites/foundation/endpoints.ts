/**
 * /api/foundation/*  — the Foundation website's data (sheandsuccessfoundation.ca), in the shapes of
 * packages/shared/src/foundation.ts. Section HTML is built here (render.ts), so the website only shows it.
 * Its sign-up forms go to the shared /api/forms/foundation-signup endpoint (one Inbox).
 *
 * Security: every read runs WITHOUT a user (`overrideAccess: false`); draft stories are never returned.
 */
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'
import { lexicalToHtml } from '@sheandsuccess/shared'
import type { FoundationChrome, FoundationPage, FoundationStory, SitemapItem } from '@sheandsuccess/shared/foundation'

import { getServerURL } from '../../utilities/revalidate'
import { sanitizeHtml } from '../../utilities/sanitizeHtml'
import { imgOf, obj, rows, str, type Doc } from '../common'
import { readMinutes, renderSection, withStories, type StoryCard } from './render'

const PUBLIC = { overrideAccess: false as const }
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? CACHE : 'public, s-maxage=30', 'Access-Control-Allow-Origin': '*' } })
const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()
const base = () => getServerURL()

const notDraft: Where = { or: [{ draft: { equals: false } }, { draft: { exists: false } }] }

async function stories(p: Payload): Promise<Doc[]> {
  const r = await p.find({ collection: 'foundation-stories', where: notDraft, sort: '-date', limit: 200, depth: 1, pagination: false, ...PUBLIC })
  return r.docs as Doc[]
}
const bodyHtml = (d: Doc) => sanitizeHtml(lexicalToHtml(d.body))
const cardOf = (d: Doc): StoryCard => {
  const im = imgOf(d.image, base())
  return { slug: str(d.slug), title: str(d.title), summary: str(d.summary), category: str(d.category), minutes: readMinutes(bodyHtml(d)), image: im?.sm || '', alt: im?.alt || '' }
}

const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({
  path: `/foundation/${name}`,
  method: 'get',
  handler: async (req) => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`foundation/${name}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500 })
    }
  },
})

export const foundationEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const g = (await req.payload.findGlobal({ slug: 'foundation-chrome' as never, depth: 1, ...PUBLIC })) as Doc
    const [header, footer] = rows<Doc>(g.sections).map((s) => renderSection(s, base()))
    return json({ header: header || '', footer: footer || '' } satisfies FoundationChrome)
  }),

  ep('page', async (req) => {
    const path = param(req, 'path') || '/'
    if (!/^\/[a-z0-9/-]*$/.test(path)) return json({ error: 'Page not found' }, 404)
    const r = await req.payload.find({ collection: 'foundation-pages', where: { path: { equals: path } }, limit: 1, depth: 1, pagination: false, ...PUBLIC })
    const d = r.docs[0] as Doc | undefined
    if (!d) return json({ error: 'Page not found' }, 404)
    let sections = rows<Doc>(d.sections).map((s) => renderSection(s, base()))
    if (path === '/blog-stories-2') sections = withStories(sections, (await stories(req.payload)).map(cardOf))
    const seo = obj(d.seo) || {}
    const data: FoundationPage = {
      title: str(d.title),
      path,
      fillout: Boolean(d.fillout),
      seo: { title: str(seo.title) || str(d.title), description: str(seo.description), image: imgOf(seo.image, base())?.src || '' },
      sections,
    }
    return json(data)
  }),

  ep('story', async (req) => {
    const slug = param(req, 'slug')
    if (!/^[a-z0-9-]{1,120}$/.test(slug)) return json({ error: 'Story not found' }, 404)
    const r = await req.payload.find({ collection: 'foundation-stories', where: { and: [{ slug: { equals: slug } }, notDraft] }, limit: 1, depth: 1, pagination: false, ...PUBLIC })
    const d = r.docs[0] as Doc | undefined
    if (!d) return json({ error: 'Story not found' }, 404)
    const html = bodyHtml(d)
    const im = imgOf(d.image, base())
    const seo = obj(d.seo) || {}
    const data: FoundationStory = {
      slug,
      title: str(d.title),
      summary: str(d.summary),
      category: str(d.category),
      author: str(d.author),
      date: str(d.date),
      minutes: readMinutes(html),
      image: im?.src || '',
      alt: im?.alt || '',
      html,
      seo: { title: str(seo.title) || str(d.title), description: str(seo.description) || str(d.summary), image: imgOf(seo.image, base())?.src || im?.src || '' },
    }
    return json(data)
  }),

  ep('sitemap', async (req) => {
    const p = req.payload
    const [pages, list] = await Promise.all([
      p.find({ collection: 'foundation-pages', limit: 100, depth: 0, pagination: false, select: { path: true, updatedAt: true }, ...PUBLIC }),
      stories(p),
    ])
    const out: SitemapItem[] = [
      ...(pages.docs as Doc[]).filter((d) => str(d.path) !== '/404').map((d) => ({ path: str(d.path), lastmod: str(d.updatedAt) })),
      ...list.map((d) => ({ path: `/stories/${str(d.slug)}`, lastmod: str(d.updatedAt) })),
    ]
    return json(out)
  }),
]
