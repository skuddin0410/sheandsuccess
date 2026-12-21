/**
 * /api/awards/*  — the Awards website's data (sheandsuccessawards.ca), in the shapes of
 * packages/shared/src/awards.ts. Its forms go to the shared /api/forms/awards-* endpoint (one Inbox).
 *
 * Security: every read runs WITHOUT a user (`overrideAccess: false`), so only what the public may read comes back.
 */
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'
import {
  LEGAL_SLUGS,
  type AboutData,
  type CategoriesData,
  type CategoryData,
  type ChromeData,
  type ContactData,
  type Faq,
  type FaqPageData,
  type HomeData,
  type JudgingData,
  type LegalData,
  type NominateData,
  type NominationStatus,
  type Package,
  type Person,
  type SponsorshipData,
} from '@sheandsuccess/shared/awards'

import { getServerURL } from '../../utilities/revalidate'
import { clean, obj, rows, str, texts, type Doc } from '../common'

const PUBLIC = { overrideAccess: false as const }
/** CDN caching: fresh for a minute, then served while refreshed in the background. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? CACHE : 'no-store', 'Access-Control-Allow-Origin': '*' } })
const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()

const base = () => getServerURL()
const c = <T = Doc>(v: unknown) => clean(v, base()) as T

const global = async (p: Payload, slug: string, depth = 1): Promise<Doc> => (await p.findGlobal({ slug: slug as never, depth, ...PUBLIC })) as Doc
async function findAll(p: Payload, collection: string, where?: Where, sort = 'order', depth = 1): Promise<Doc[]> {
  const r = await p.find({ collection: collection as never, where, sort, depth, limit: 1000, pagination: false, ...PUBLIC })
  return r.docs as Doc[]
}

/** Questions ticked for one page, in order. */
const faqsFor = async (p: Payload, page: string): Promise<Faq[]> =>
  (await findAll(p, 'awards-faqs', { pages: { contains: page } }, 'order', 0)).map((f) => ({
    q: str(f.question),
    a: str(f.answer),
    ...(f.linkHref ? { link: { label: str(f.linkLabel) || 'Learn more →', href: str(f.linkHref) } } : {}),
  }))

const categoryOf = (d: Doc): CategoryData => ({
  name: str(d.name),
  anchor: str(d.anchor),
  tagline: str(d.tagline),
  description: str(d.description),
  image: c(d.image) || null,
  home: c(d.home) || {},
})
const personOf = (d: Doc): Person => ({ name: str(d.name), role: str(d.role), bio: str(d.bio), photo: c(d.photo) || null })

const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({
  path: `/awards/${name}`,
  method: 'get',
  handler: async (req) => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`awards/${name}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500 })
    }
  },
})

/** A page global, cleaned (pictures as Img, no ids), without its own keys we add separately. */
const pageOf = async (p: Payload, slug: string) => c<Doc>(await global(p, slug))

export const awardsEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const [s, nav] = await Promise.all([global(p, 'awards-settings'), global(p, 'awards-menus', 0)])
    const status = (['open', 'upcoming', 'closed'].includes(str(s.nominationStatus)) ? str(s.nominationStatus) : 'closed') as NominationStatus
    const deckDoc = obj(s.sponsorshipDeck)
    const deckUrl = deckDoc?.url ? (str(deckDoc.url).startsWith('/') ? base() + str(deckDoc.url) : str(deckDoc.url)) : ''
    const mediaKitUrl = str(s.mediaKitUrl)
    const messages = obj(s.statusMessages) || {}
    const data: ChromeData = {
      logo: c(s.logo) || null,
      logoAlt: str(s.logoAlt) || 'She & Success Business Awards',
      status,
      year: Number(s.nominationYear) || new Date().getFullYear(),
      formUrl: str(s.nominationFormUrl),
      statusMessages: {
        open: c(messages.open) || {},
        upcoming: c(messages.upcoming) || {},
        closed: c(messages.closed) || {},
      },
      timeline: c(s.timeline) || [],
      contactEmail: str(s.contactEmail),
      deckUrl,
      mediaKitUrl,
      nav: rows(nav.main).map((l) => ({ label: str(l.label), href: str(l.href) || '#', newTab: Boolean(l.newTab) })),
      footerColumns: rows(nav.footer).map((col) => ({
        title: str(col.title),
        links: rows(col.links).map((l) => {
          if (l.special === 'deck' && deckUrl) return { label: str(l.label), href: deckUrl, download: 'She-and-Success-Sponsorship-Deck.pdf' }
          if (l.special === 'mediaKit' && mediaKitUrl) return { label: str(l.label), href: mediaKitUrl, newTab: true }
          return { label: str(l.label), href: str(l.href) || '#', newTab: Boolean(l.newTab) }
        }),
      })),
      socials: rows(s.socials).map((x) => ({ network: str(x.network), label: str(x.label), href: str(x.href) })),
      newsletterText: str(s.newsletterText),
      consentText: str(s.consentText),
      copyright: str(s.copyright),
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const [h, cats, faqs] = await Promise.all([pageOf(p, 'awards-homepage'), findAll(p, 'awards-categories', { 'home.show': { equals: true } }, 'home.order'), faqsFor(p, 'home')])
    return json({ ...h, categoryCards: cats.map(categoryOf), faqs } as HomeData)
  }),

  ep('about', async (req) => {
    const p = req.payload
    const [a, team] = await Promise.all([pageOf(p, 'awards-about'), findAll(p, 'awards-team')])
    return json({ ...a, people: team.map(personOf) } as AboutData)
  }),

  ep('categories', async (req) => {
    const p = req.payload
    const [pg, cats, faqs] = await Promise.all([pageOf(p, 'awards-categories-page'), findAll(p, 'awards-categories'), faqsFor(p, 'categories')])
    return json({ ...pg, categories: cats.map(categoryOf), faqs } as CategoriesData)
  }),

  ep('sponsorship', async (req) => {
    const p = req.payload
    const [pg, pk] = await Promise.all([pageOf(p, 'awards-sponsorship'), findAll(p, 'awards-packages', undefined, 'order', 0)])
    const list: Package[] = pk.map((d) => ({
      name: str(d.name),
      heading: str(d.heading) || str(d.name),
      tagline: str(d.tagline),
      price: str(d.price),
      features: texts(d.features),
      placement: d.placement === 'champion' ? 'champion' : 'grid',
    }))
    return json({ ...pg, list } as SponsorshipData)
  }),

  ep('judging', async (req) => {
    const p = req.payload
    const pg = await pageOf(p, 'awards-judging')
    const year = str(obj(pg.panel)?.year) || String(new Date().getFullYear())
    const judges = await findAll(p, 'awards-judges', { year: { equals: year } })
    return json({ ...pg, judges: judges.map(personOf) } as JudgingData)
  }),

  ep('faq', async (req) => {
    const p = req.payload
    const [pg, faqs] = await Promise.all([pageOf(p, 'awards-faq'), faqsFor(p, 'faq')])
    return json({ ...pg, faqs } as FaqPageData)
  }),

  ep('contact', async (req) => json((await pageOf(req.payload, 'awards-contact')) as ContactData)),

  ep('nominate', async (req) => {
    const p = req.payload
    const [pg, faqs] = await Promise.all([pageOf(p, 'awards-nominate'), faqsFor(p, 'nominate')])
    return json({ ...pg, faqs } as NominateData)
  }),

  ep('legal', async (req) => {
    const p = req.payload
    const slug = param(req, 'slug')
    if (!(LEGAL_SLUGS as readonly string[]).includes(slug)) return json({ error: 'Page not found' }, 404)
    const doc = (await findAll(p, 'awards-legal-pages', { slug: { equals: slug } }, 'title'))[0]
    if (!doc) return json({ error: 'Page not found' }, 404)
    const d = c<Doc>(doc)
    const faqs = d.faq?.show ? await faqsFor(p, slug === 'privacy' ? 'privacy' : 'none') : []
    const data: LegalData = {
      title: str(d.title),
      lead: str(d.lead),
      body: rows(d.body).map((b) => ({ kind: b.kind, text: str(b.text) })),
      faq: d.faq || {},
      faqs,
      cta: d.cta || {},
      seo: d.seo || {},
    }
    return json(data)
  }),

]
