/**
 * GET /api/site/*  — the website's data, in the shapes of packages/shared/src/site.ts.
 *
 * Security: every query runs WITHOUT a user (`overrideAccess: false`, no `req`), so only what the
 * public may read comes back — published documents only, never drafts, users, submissions or
 * audit logs. Responses only contain the fields the mappers copy, so emails, createdBy, wpId etc.
 * never leave the CMS.
 */
import { sql } from '@payloadcms/db-postgres'
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'

import type { AuthorInfo, Card, ChromeData, ContactData, DirectoryData, HomeData, HomeSection, IndexPost, Link, ListData, PageBlock, PageData, PostData, Resolved, SitemapEntry } from '@sheandsuccess/shared'
import { lexicalToHtml } from '@sheandsuccess/shared'
import { getServerURL, getSiteURL } from '../utilities/revalidate'
import { sanitizeHtml } from '../utilities/sanitizeHtml'
import { optimizeArticleImages } from './postImages'
import { authorName, card, catLink, categoryOf, clip, fmtLong, img, mediaAlt, mediaUrl, obj, rows, seoFor, str, type Doc } from './common'
import { latestReaderIssue, readerEmbed, readerIssues, readerLibrary, readerLink, readerMonth } from '../utilities/reader'

const PUBLIC = { overrideAccess: false as const, draft: false as const }
const PER_PAGE = 12
/** Fresh for a minute; the CDN keeps serving (and refreshes in the background) for up to a day. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const POST_CACHE = 'public, s-maxage=20, stale-while-revalidate=20'

const CARD_SELECT = { title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, primaryCategory: true, categories: true } as const

const published: Where = { _status: { equals: 'published' } }
const and = (...w: (Where | undefined)[]): Where => ({ and: w.filter(Boolean) as Where[] })

const json = (data: unknown, status = 200, cache = CACHE) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? cache : 'public, s-maxage=30', 'Access-Control-Allow-Origin': '*' } })
const notFound = (what: string) => json({ error: `${what} not found` }, 404)

const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()
const slugParam = (req: PayloadRequest) => {
  const s = param(req, 'slug').toLowerCase()
  // WordPress keeps a few slugs percent-encoded (characters outside a-z).
  return /^[a-z0-9%][a-z0-9%_.-]{0,250}$/.test(s) ? s : ''
}
const pageParam = (req: PayloadRequest) => Math.min(1000, Math.max(1, Number(param(req, 'page')) || 1))
const ctx = () => ({ base: getServerURL(), site: getSiteURL() })

async function findOne(payload: Payload, collection: any, where: Where, depth = 1): Promise<Doc | null> {
  const r = await payload.find({ collection, where, limit: 1, depth, pagination: false, ...PUBLIC })
  return (r.docs[0] as Doc) ?? null
}
const global = (payload: Payload, slug: any, depth = 1) => payload.findGlobal({ slug, depth, ...PUBLIC }) as Promise<Doc>

const postsPage = (payload: Payload, where: Where | undefined, limit: number, page = 1, sort = '-publishedAt') =>
  payload.find({ collection: 'posts', where: and(published, where), sort, limit, page, depth: 1, select: CARD_SELECT, ...PUBLIC })
const cards = async (payload: Payload, where: Where | undefined, limit: number) => {
  const r = await postsPage(payload, where, limit)
  return (r.docs as Doc[]).map((d) => card(d, ctx().base))
}
const idsOf = (v: unknown) => rows(v).map((x) => (obj(x) ? obj(x)!.id : x)).filter((x) => x !== null && x !== undefined && x !== '')

/** Articles for a homepage block / footer column, by its source setting. */
async function blockPosts(payload: Payload, b: Doc | null): Promise<Card[]> {
  if (!b) return []
  const count = Math.min(24, Math.max(1, Number(b.count) || 6))
  if (b.source === 'picked') {
    const ids = idsOf(b.posts)
    if (!ids.length) return []
    const r = await postsPage(payload, { id: { in: ids } }, ids.length)
    const byId = new Map((r.docs as Doc[]).map((d) => [String(d.id), d]))
    return ids.map((id) => byId.get(String(id))).filter((d): d is Doc => Boolean(d)).slice(0, count).map((d) => card(d, ctx().base))
  }
  if (b.source === 'latest') return cards(payload, undefined, count)
  const cats = idsOf(b.categories)
  return cats.length ? cards(payload, { categories: { in: cats } }, count) : []
}

const handler =
  (fn: (req: PayloadRequest) => Promise<Response>) =>
  async (req: PayloadRequest): Promise<Response> => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`site api ${req.url}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500 })
    }
  }
const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({ path: `/site/${name}`, method: 'get', handler: handler(fn) })

const linkOf = (l: Doc): Link => ({
  label: str(l.label),
  href: str(l.href),
  ...(rows(l.children).length ? { children: rows<Doc>(l.children).map(linkOf) } : {}),
})

export const authorInfo = (a: Doc | null, base: string): AuthorInfo | null =>
  a && str(a.slug)
    ? { name: str(a.name), slug: str(a.slug), href: `/author/${str(a.slug)}/`, bio: str(a.bio), avatar: img(a.avatar, base, 'thumbnail') }
    : null

/** Article body: the original (cleaned) WordPress HTML, or the editor content rendered to HTML. */
const postHtml = (p: Doc) => (p.useLegacyHtml && p.legacyHtml ? str(p.legacyHtml) : lexicalToHtml(p.content) || str(p.legacyHtml))

/**
 * Search inside articles (title, summary and full text). Words match by stem and as prefixes.
 * Returns post ids, best first.
 */
async function search(payload: Payload, q: string): Promise<number[]> {
  const terms = q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((t) => t.length > 1)
    .slice(0, 8)
  if (!terms.length) return []
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
  const tsq = terms.map((t) => (t.length <= 2 ? t : `${t}:*`)).join(' & ')
  const r = await db.execute(sql`
    select p.id
    from posts p, to_tsquery('english', ${tsq}) x(q)
    where p._status = 'published' and ss_post_tsv(p.title::text, p.excerpt::text, p.legacy_html::text, p.content) @@ x.q
    order by ts_rank(setweight(to_tsvector('english', coalesce(p.title, '')), 'A') || setweight(to_tsvector('english', coalesce(p.excerpt, '')), 'B'), x.q) desc, p.published_at desc nulls last
    limit 200`)
  return r.rows.map((x) => Number(x.id))
}


const paras = (v: unknown) =>
  str(v)
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
const bg = (v: unknown) => (v === 'light' ? 'light' : 'white') as 'white' | 'light'
const side = (v: unknown) => (v === 'left' ? 'left' : 'right') as 'left' | 'right'

async function contactData(payload: Payload): Promise<ContactData> {
  const s = await global(payload, 'site-settings', 0)
  const social = obj(s.social) || {}
  return {
    address: str(s.address),
    emails: str(s.emails)
      .split(/\n+/)
      .map((e) => e.trim())
      .filter(Boolean),
    phones: str(s.phones),
    formUrl: str(s.contactFormUrl),
    social: { facebook: str(social.facebook), x: str(social.x), instagram: str(social.instagram), linkedin: str(social.linkedin) },
  }
}

/** Page sections (blocks) → the website's shapes. */
async function pageBlocks(payload: Payload, list: unknown, base: string): Promise<PageBlock[]> {
  const out: PageBlock[] = []
  for (const b of rows<Doc>(list)) {
    const common = { kicker: str(b.kicker), title: str(b.title) }
    switch (b.blockType) {
      case 'textImage':
        out.push({ type: 'textImage', ...common, paragraphs: paras(b.body), images: rows(b.images).map((m) => img(m, base, 'large')).filter((m): m is NonNullable<typeof m> => Boolean(m)), imageSide: side(b.imageSide), background: bg(b.background) })
        break
      case 'iconList':
        out.push({ type: 'iconList', ...common, img: img(b.image, base, 'large'), imageSide: side(b.imageSide), background: bg(b.background), items: rows<Doc>(b.items).map((i) => ({ icon: str(i.icon), title: str(i.title), text: str(i.text) })), after: paras(b.after) })
        break
      case 'heading':
        out.push({ type: 'heading', ...common, background: bg(b.background) })
        break
      case 'embed':
        out.push({ type: 'embed', url: readerEmbed(str(b.url)), label: str(b.label), background: bg(b.background) })
        break
      case 'team':
        out.push({ type: 'team', ...common, people: rows<Doc>(b.people).map((x) => ({ img: img(x.photo, base, 'card'), name: str(x.name), role: str(x.role) })) })
        break
      case 'postGrid':
        out.push({ type: 'postGrid', ...common, posts: await blockPosts(payload, { source: 'category', categories: b.categories, count: b.count }), buttonLabel: str(b.buttonLabel), buttonHref: str(b.buttonHref), background: bg(b.background) })
        break
      case 'videoGrid':
        out.push({ type: 'videoGrid', ...common, videos: rows<Doc>(b.videos).map((v) => ({ id: str(v.youtubeId).replace(/[^\w-]/g, ''), title: str(v.title) })).filter((v) => v.id), buttonLabel: str(b.buttonLabel), buttonHref: str(b.buttonHref), background: bg(b.background) })
        break
      case 'subscribe':
        out.push({ type: 'subscribe', ...common, paragraphs: paras(b.body), img: img(b.image, base, 'xlarge') })
        break
      case 'contact':
        out.push({ type: 'contact', ...(await contactData(payload)) })
        break
    }
  }
  return out
}

export const siteEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const [nav, s] = await Promise.all([global(p, 'navigation', 0), global(p, 'site-settings', 1)])
    const footerCol = (cat: unknown) => blockPosts(p, cat ? { source: 'category', categories: [cat], count: 3 } : { source: 'latest', count: 3 })
    const [picks, popular] = await Promise.all([footerCol(s.footerPicksCategory), footerCol(s.footerPopularCategory)])
    const social = obj(s.social) || {}
    const data: ChromeData = {
      siteName: str(s.siteName) || 'She & Success Business Magazine',
      logo: img(s.logo, base),
      menu: rows<Doc>(nav.items).map(linkOf),
      social: { facebook: str(social.facebook), x: str(social.x), instagram: str(social.instagram), linkedin: str(social.linkedin) },
      subscribe: { label: str(s.subscribeLabel) || 'Subscribe', href: str(s.subscribeHref) || '/subscription/' },
      footer: {
        about: str(s.footerAbout),
        copyright: str(s.copyright).replace('{year}', String(new Date().getFullYear())),
        picks: { title: str(s.footerPicksTitle) || 'Our Picks', posts: picks },
        popular: { title: str(s.footerPopularTitle) || 'Most Popular', posts: popular },
      },
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const [h, s] = await Promise.all([global(p, 'homepage', 1), global(p, 'site-settings', 0)])
    // Flipbook: a pinned issue if the homepage names one, else the newest She & Success issue on
    // read.canadiansme.ca (so a new issue shows as soon as it is published there), else the newest
    // issue in the CMS. Reader links become their embed address.
    let flipbook = readerEmbed(str(h.flipbookUrl))
    if (!flipbook) {
      const latest = await latestReaderIssue()
      if (latest) flipbook = readerEmbed(readerLink(latest.slug))
    }
    if (!flipbook) {
      const issue = await findOne(p, 'magazine-issues', published, 0).catch(() => null)
      flipbook = readerEmbed(str(issue?.embedUrl || issue?.readUrl))
    }
    let picks = idsOf(h.editorPicks).length
      ? await blockPosts(p, { source: 'picked', posts: h.editorPicks, count: 4 })
      : await cards(p, { isEditorsPick: { equals: true } }, 2)
    if (!picks.length) picks = await cards(p, undefined, 2)
    const sections: HomeSection[] = await Promise.all(
      rows<Doc>(h.sections).map(async (b) => {
        const side = obj(b.side)
        return {
          title: str(b.title),
          layout: (str(b.layout) || 'grid') as HomeSection['layout'],
          viewMore: str(b.viewMoreHref),
          posts: await blockPosts(p, b),
          side: side?.enabled ? { title: str(side.title), layout: (str(side.layout) || 'small-list') as 'small-list' | 'small-grid', posts: await blockPosts(p, side) } : null,
        }
      }),
    )
    const a = obj(h.award)
    const data: HomeData = {
      seo: seoFor({ title: `${str(s.siteName) ? 'She & Success' : 'She & Success'} | ${str(s.tagline) || 'Empowering Women Entrepreneurs & Leaders'}`, description: str(s.footerAbout), path: '/', site }),
      flipbook,
      editorPicks: { title: str(h.editorPicksTitle) || 'Editor Picks', posts: picks },
      brandLogos: rows<Doc>(h.brandLogos)
        .map((l) => ({ img: img(l.logo, base), href: str(l.href), alt: str(l.alt) }))
        .filter((l) => l.img)
        .map((l) => ({ img: { ...l.img!, alt: l.alt || l.img!.alt }, href: l.href })),
      award: a?.show
        ? { kicker: str(a.kicker), title: str(a.title), text: str(a.text), buttonLabel: str(a.buttonLabel), buttonHref: str(a.buttonHref), img: img(a.image, base, 'large') }
        : null,
      sections,
    }
    return json(data)
  }),

  ep('post', async (req) => {
    const slug = slugParam(req)
    if (!slug) return notFound('Post')
    const p = req.payload
    const { base, site } = ctx()
    const d = await findOne(p, 'posts', and(published, { slug: { equals: slug } }), 2)
    if (!d) return notFound('Post')
    const cat = categoryOf(d)
    const catId = cat?.id
    const notThis: Where = { id: { not_equals: d.id } }
    const [related, topPosts, prevR, nextR] = await Promise.all([
      cards(p, and(notThis, catId ? { categories: { in: [catId] } } : undefined), 3),
      cards(p, and(notThis, catId ? { categories: { in: [catId] } } : undefined), 6),
      postsPage(p, { publishedAt: { less_than: d.publishedAt } }, 1, 1, '-publishedAt'),
      postsPage(p, { publishedAt: { greater_than: d.publishedAt } }, 1, 1, 'publishedAt'),
    ])
    const media = obj(d.featuredImage)
    const html = await optimizeArticleImages(sanitizeHtml(postHtml(d)), p, (u) => (u.startsWith('/') ? `${base}${u}` : u))
    const author = rows<Doc>(d.authors).map(obj).find(Boolean) ?? null
    const pn = (r: { docs: unknown[] }) => {
      const x = obj(r.docs[0])
      return x ? { title: str(x.title), href: `/${str(x.slug)}/` } : null
    }
    const data: PostData = {
      seo: seoFor({ title: str(d.title), description: str(d.excerpt), path: `/${str(d.slug)}/`, site, meta: obj(d.meta), image: img(media, base, 'og')?.src }),
      post: {
        id: d.id,
        slug: str(d.slug),
        title: str(d.title),
        html,
        excerpt: clip(str(d.excerpt), 300),
        date: fmtLong(d.publishedAt),
        iso: str(d.publishedAt),
        modifiedIso: str(d.contentUpdatedAt || d.updatedAt),
        readMinutes: Number(d.readingTime) || 0,
        cat: catLink(cat),
        cats: rows<Doc>(d.categories).map(obj).map((c) => catLink(c)).filter((c): c is { name: string; href: string } => Boolean(c)),
        tags: rows<Doc>(d.tags)
          .map(obj)
          .filter((t): t is Doc => Boolean(t?.slug))
          .map((t) => ({ name: str(t.title || t.name), href: `/tag/${str(t.slug)}/` })),
        img: img(media, base, 'xlarge'),
        imgCaption: str(media?.caption),
        author: authorInfo(author, base),
      },
      related,
      topPosts,
      prev: pn(prevR),
      next: pn(nextR),
    }
    return json(data, 200, POST_CACHE)
  }),

  /** Every published article in a light form, newest first (the website's homepage, topic pages and search). */
  ep('index', async (req) => {
    const { base } = ctx()
    const r = await req.payload.find({
      collection: 'posts',
      where: published,
      sort: '-publishedAt',
      limit: 5000,
      depth: 1,
      pagination: false,
      select: { ...CARD_SELECT, authors: true, readingTime: true, isEditorsPick: true, isFeatured: true, extras: { pullQuote: true } },
      ...PUBLIC,
    })
    const posts: IndexPost[] = (r.docs as Doc[]).map((d) => {
      const primary = categoryOf(d)
      const all = [primary, ...rows(d.categories).map(obj)].filter((c): c is Doc => Boolean(c))
      const seen = new Set<string>()
      const cats = all.filter((c) => (seen.has(String(c.id)) ? false : (seen.add(String(c.id)), true)))
      const media = obj(d.featuredImage)
      return {
        s: str(d.slug),
        t: str(d.title),
        d: fmtLong(d.publishedAt),
        iso: str(d.publishedAt),
        c: str(primary?.title),
        cats: cats.map((c) => str(c.title)),
        paths: cats.map((c) => str(c.path) || str(c.slug)),
        x: clip(str(d.excerpt).replace(/\s*\[?(\.\.\.|…|&hellip;)\]?$/, ''), 220),
        img: mediaUrl(media, base, 'card'),
        big: mediaUrl(media, base, 'xlarge'),
        alt: mediaAlt(media) || str(d.title),
        a: rows(d.authors).length ? authorName(d) : '',
        // Homepage extras, sent only when set so the list stays small.
        ...(Number(d.readingTime) ? { m: Number(d.readingTime) } : {}),
        ...(str(obj(d.extras)?.pullQuote) ? { q: str(obj(d.extras)?.pullQuote) } : {}),
        ...(d.isEditorsPick ? { ep: true } : {}),
        ...(d.isFeatured ? { f: true } : {}),
      }
    })
    // Newest She & Success issue on read.canadiansme.ca (the homepage's "Read the latest issue" links).
    const latest = await latestReaderIssue().catch(() => null)
    const issue = latest
      ? { url: readerLink(latest.slug), month: readerMonth(latest), cover: str(latest.cover_url), title: str(latest.cover_story_title || latest.title) }
      : { url: readerLibrary(), month: '', cover: '', title: '' }
    // Every She & Success issue on read.canadiansme.ca, newest first (homepage cover stack, /magazine/ page).
    const recent = await readerIssues(100).catch(() => [])
    const issues = recent
      .filter((i) => i.cover_url)
      .map((i) => ({ slug: i.slug, url: readerLink(i.slug), embed: readerEmbed(readerLink(i.slug)), month: readerMonth(i), cover: str(i.cover_url), title: str(i.cover_story_title || i.title), pages: Number(i.page_count) || 0 }))
    return json({ posts, issue, issues })
  }),

  /** ?kind=category|tag|author|latest|search &slug= &q= &page= */
  ep('list', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const kind = param(req, 'kind') as ListData['kind']
    const page = pageParam(req)
    const slug = slugParam(req)
    const suffix = page > 1 ? `page/${page}/` : ''
    let where: Where | undefined
    let title = ''
    let description = ''
    let basePath = ''
    let author: AuthorInfo | null = null
    let meta: Doc | null = null
    if (kind === 'category' || kind === 'tag') {
      const coll = kind === 'category' ? 'categories' : 'tags'
      const t = slug ? await findOne(p, coll, { slug: { equals: slug } }, 0) : null
      if (!t) return notFound(kind)
      let ids: unknown[] = [t.id]
      if (kind === 'category' && str(t.path)) {
        // Like WordPress, a category page also lists the articles of its sub-categories.
        const subs = await p.find({ collection: 'categories', where: { path: { like: `${str(t.path)}/` } }, limit: 200, depth: 0, pagination: false, select: { path: true }, ...PUBLIC })
        ids = [t.id, ...(subs.docs as Doc[]).filter((c) => str(c.path).startsWith(`${str(t.path)}/`)).map((c) => c.id)]
      }
      where = { [kind === 'category' ? 'categories' : 'tags']: { in: ids } }
      title = str(t.title || t.name)
      description = str(t.description)
      basePath = kind === 'category' ? `/category/${str(t.path) || slug}/` : `/tag/${slug}/`
      meta = obj(t.meta)
    } else if (kind === 'author') {
      const a = slug ? await findOne(p, 'authors', { slug: { equals: slug } }, 1) : null
      if (!a) return notFound('Author')
      where = { authors: { in: [a.id] } }
      title = str(a.name)
      author = authorInfo(a, base)
      description = str(a.bio)
      basePath = `/author/${slug}/`
    } else if (kind === 'search') {
      const q = param(req, 's').slice(0, 120)
      const ids = q ? await search(p, q) : []
      const total = ids.length
      const slice = ids.slice((page - 1) * PER_PAGE, page * PER_PAGE)
      const r = slice.length ? await postsPage(p, { id: { in: slice } }, slice.length) : { docs: [] }
      const byId = new Map((r.docs as Doc[]).map((d) => [Number(d.id), d]))
      const data: ListData = {
        seo: { ...seoFor({ title: `${q}`, path: '/', site }), noIndex: true },
        kind,
        title: q,
        description: '',
        author: null,
        posts: slice.map((id) => byId.get(id)).filter((d): d is Doc => Boolean(d)).map((d) => card(d, base)),
        page,
        totalPages: Math.max(1, Math.ceil(total / PER_PAGE)),
        total,
        basePath: '/',
      }
      return json(data, 200, 'public, s-maxage=60')
    } else if (kind === 'latest') {
      title = 'Latest'
      basePath = '/'
    } else return notFound('List')
    const r = await postsPage(p, where, PER_PAGE, page)
    if (page > 1 && !r.docs.length) return notFound('Page')
    const data: ListData = {
      seo: seoFor({ title: page > 1 ? `${title} - Page ${page}` : title, description, path: `${basePath}${suffix}`, site, meta }),
      kind,
      title,
      description,
      author,
      posts: (r.docs as Doc[]).map((d) => card(d, base)),
      page,
      totalPages: r.totalPages || 1,
      total: r.totalDocs || 0,
      basePath,
    }
    return json(data)
  }),

  ep('page', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'pages', and(published, { slug: { equals: slug } }), 2) : null
    if (!d) return notFound('Page')
    const { base, site } = ctx()
    const html = d.useLegacyHtml && d.legacyHtml ? str(d.legacyHtml) : lexicalToHtml(d.content) || str(d.legacyHtml)
    const data: PageData = {
      seo: seoFor({ title: str(d.title), path: `/${slug}/`, site, meta: obj(d.meta), image: img(d.featuredImage, base, 'og')?.src }),
      page: { slug, title: str(d.title), html: rows(d.blocks).length ? '' : sanitizeHtml(html), img: img(d.featuredImage, base, 'large'), blocks: await pageBlocks(req.payload, d.blocks, base) },
    }
    return json(data)
  }),

  ep('directory', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'directory-pages', { slug: { equals: slug } }, 1) : null
    if (!d) return notFound('Page')
    const { base, site } = ctx()
    const data: DirectoryData = {
      seo: seoFor({ title: str(d.title), description: str(d.intro), path: `/${slug}/`, site }),
      page: { slug, title: str(d.title), intro: str(d.intro), kind: d.kind === 'partners' ? 'partners' : 'resources' },
      items: rows<Doc>(d.items).map((i) => ({
        name: str(i.name),
        logo: img(i.logo, base, 'card'),
        paragraphs: str(i.text)
          .split(/\n\s*\n/)
          .map((t) => t.trim())
          .filter(Boolean),
        url: str(i.url),
        button: str(i.buttonLabel) || 'Learn More',
      })),
    }
    return json(data)
  }),

  ep('contact', async (req) => json(await contactData(req.payload))),

  /** What lives at a top-level /<slug>/ address (article, page, resources/partners page, redirect). */
  ep('resolve', async (req) => {
    const slug = slugParam(req)
    const p = req.payload
    let out: Resolved = { type: 'none' }
    if (slug) {
      const [post, page, dir] = await Promise.all([
        findOne(p, 'posts', and(published, { slug: { equals: slug } }), 0),
        findOne(p, 'pages', and(published, { slug: { equals: slug } }), 0),
        findOne(p, 'directory-pages', { slug: { equals: slug } }, 0),
      ])
      if (dir) out = { type: 'directory', slug }
      else if (post) out = { type: 'post', slug }
      else if (page) out = { type: 'page', slug }
    }
    if (out.type === 'none') {
      const path = `/${param(req, 'path').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
      const r = await p.find({ collection: 'redirects', where: { from: { in: [path, path.replace(/\/$/, '')] } }, limit: 1, depth: 1, overrideAccess: true })
      const d = obj(r.docs[0])
      if (d) {
        const to = obj(d.to)
        const ref = obj(to?.reference)
        const target = to?.type === 'custom' ? str(to.url) : obj(ref?.value)?.slug ? `/${str(obj(ref?.value)?.slug)}/` : ''
        if (target) out = { type: 'redirect', to: target, permanent: str(d.type) !== '302' }
      }
    }
    return json(out)
  }),

  ep('sitemap', async (req) => {
    const p = req.payload
    const { site } = ctx()
    const out: SitemapEntry[] = [{ loc: `${site}/` }]
    const add = (path: string, lastmod?: unknown) => out.push({ loc: `${site}${path}`, ...(lastmod ? { lastmod: str(lastmod) } : {}) })
    const [posts, pages, dirs, cats] = await Promise.all([
      p.find({ collection: 'posts', where: published, limit: 5000, depth: 0, pagination: false, select: { slug: true, updatedAt: true, meta: true }, sort: '-publishedAt', ...PUBLIC }),
      p.find({ collection: 'pages', where: published, limit: 500, depth: 0, pagination: false, select: { slug: true, updatedAt: true, meta: true }, ...PUBLIC }),
      p.find({ collection: 'directory-pages', limit: 200, depth: 0, pagination: false, select: { slug: true, updatedAt: true }, ...PUBLIC }),
      p.find({ collection: 'categories', limit: 500, depth: 0, pagination: false, select: { slug: true, path: true }, ...PUBLIC }),
    ])
    for (const d of posts.docs as Doc[]) if (!obj(d.meta)?.noIndex) add(`/${str(d.slug)}/`, d.updatedAt)
    for (const d of pages.docs as Doc[]) if (!obj(d.meta)?.noIndex && str(d.slug) !== 'home') add(`/${str(d.slug)}/`, d.updatedAt)
    for (const d of dirs.docs as Doc[]) add(`/${str(d.slug)}/`, d.updatedAt)
    for (const d of cats.docs as Doc[]) add(`/category/${str(d.path) || str(d.slug)}/`)
    return json({ entries: out }, 200, 'public, s-maxage=3600, stale-while-revalidate=86400')
  }),
]
