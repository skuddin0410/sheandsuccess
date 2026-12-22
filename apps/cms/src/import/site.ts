/**
 * She & Success site setup (importer step `--only=site`). Reads data/ss-site.json, which was built from
 * the read-only snapshot of the WordPress site (wp-export branch), and fills:
 *   - Menus, Site settings and Homepage (the same blocks, categories and hand-picked articles as WordPress)
 *   - the designed pages (About Us, Podcast, Subscription, Contact Us) as page sections
 *   - the 13 province Resources pages and the 2 Partners pages, with every card and logo
 * Images are copied with the same downloader as the articles. Safe to re-run: it overwrites these
 * settings with the WordPress version, so run it once, before editors start changing them.
 */
import type { Payload } from 'payload'

import site from '../data/ss-site.json'
import { importMediaFromUrl } from './wordpress'

type Doc = Record<string, any>
const CTX = () => ({ disableRevalidate: true, fromImport: true })

const media = async (payload: Payload, url: unknown, alt = ''): Promise<number | string | null> => {
  if (typeof url !== 'string' || !url) return null
  try {
    return (await importMediaFromUrl(payload, url, alt)) ?? null
  } catch (err) {
    console.warn(`    image skipped ${url}: ${(err as Error).message}`)
    return null
  }
}

const idsByField = async (payload: Payload, collection: 'posts' | 'categories', field: 'wpId' | 'slug', values: unknown[]) => {
  if (!values.length) return []
  const r = await payload.find({ collection, where: { [field]: { in: values } }, limit: values.length + 5, depth: 0, pagination: false, overrideAccess: true, draft: false })
  const by = new Map((r.docs as Doc[]).map((d) => [String(d[field]), d.id]))
  return values.map((v) => by.get(String(v))).filter((v) => v !== undefined)
}

/** Homepage block / page grid source: category slugs or WordPress post IDs → CMS ids. */
const source = async (payload: Payload, b: Doc) => ({
  source: b.source,
  count: b.count ?? 6,
  categories: b.source === 'category' ? await idsByField(payload, 'categories', 'slug', b.categories || []) : [],
  posts: b.source === 'picked' ? await idsByField(payload, 'posts', 'wpId', b.posts || []) : [],
})

async function pageBlocks(payload: Payload, list: Doc[]) {
  const out: Doc[] = []
  for (const b of list) {
    const x: Doc = { ...b }
    if (b.blockType === 'textImage') x.images = (await Promise.all((b.images || []).map((u: string) => media(payload, u, b.title || 'She & Success')))).filter(Boolean)
    if (b.blockType === 'iconList') x.image = await media(payload, b.image, b.title || 'She & Success')
    if (b.blockType === 'subscribe') x.image = await media(payload, b.image, 'She & Success subscriber')
    if (b.blockType === 'team') x.people = await Promise.all((b.people || []).map(async (p: Doc) => ({ name: p.name, role: p.role, photo: await media(payload, p.photo, p.name) })))
    if (b.blockType === 'postGrid') x.categories = await idsByField(payload, 'categories', 'slug', b.categories || [])
    out.push(x)
  }
  return out
}

export async function importSite(payload: Payload) {
  const s = site as Doc

  // Menus
  await payload.updateGlobal({ slug: 'navigation', data: s.navigation, overrideAccess: true, context: CTX() })
  console.log(`  menu: ${s.navigation.items.length} items`)

  // Site settings
  const st = s.settings
  const catId = async (slug: string) => (await idsByField(payload, 'categories', 'slug', [slug]))[0] ?? null
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      ...st,
      logo: await media(payload, st.logo, 'She & Success Business Magazine'),
      footerPicksCategory: await catId(st.footerPicksCategory),
      footerPopularCategory: await catId(st.footerPopularCategory),
    },
    overrideAccess: true,
    context: CTX(),
  })
  console.log('  site settings')

  // Homepage
  const h = s.homepage
  const sections = []
  for (const b of h.sections as Doc[]) {
    sections.push({
      title: b.title,
      layout: b.layout,
      viewMoreHref: b.viewMoreHref || null,
      ...(await source(payload, b)),
      side: b.side ? { enabled: true, title: b.side.title, layout: b.side.layout, ...(await source(payload, b.side)) } : { enabled: false },
    })
  }
  await payload.updateGlobal({
    slug: 'homepage',
    data: {
      // Issuu is replaced by read.canadiansme.ca: an Issuu link is not copied (empty = newest issue there).
      flipbookUrl: /issuu\.com/i.test(String(h.flipbookUrl || '')) ? null : h.flipbookUrl,
      editorPicksTitle: h.editorPicksTitle,
      editorPicks: await idsByField(payload, 'posts', 'wpId', h.editorPicks),
      brandLogos: (await Promise.all((h.brandLogos as Doc[]).map(async (l) => ({ logo: await media(payload, l.logo, l.alt), alt: l.alt, href: l.href })))).filter((l) => l.logo),
      award: { ...h.award, image: await media(payload, h.award.image, 'She & Success Business Awards') },
      sections,
    } as never,
    overrideAccess: true,
    context: CTX(),
  })
  console.log(`  homepage: ${sections.length} sections`)

  // Designed pages: page sections on the imported WordPress page with the same address.
  for (const [slug, blocks] of Object.entries(s.pages as Record<string, Doc[]>)) {
    const r = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0, draft: true, overrideAccess: true })
    const page = r.docs[0] as Doc | undefined
    if (!page) {
      console.warn(`  page /${slug}/ not found (run the pages step first)`)
      continue
    }
    await payload.update({ collection: 'pages', id: page.id, data: { blocks: await pageBlocks(payload, blocks), _status: 'published' } as never, overrideAccess: true, context: CTX() })
    console.log(`  page /${slug}/: ${blocks.length} sections`)
  }

  // Resources (provinces) and Partners pages
  for (const d of s.directory as Doc[]) {
    const items = []
    for (const it of d.items as Doc[]) {
      items.push({ name: it.name, logo: await media(payload, it.logo, it.name), text: it.text, url: it.url || null, buttonLabel: it.button || 'Learn More' })
    }
    const data = { title: d.title, slug: d.slug, kind: d.kind, order: d.order, wpId: d.wpId, items }
    const r = await payload.find({ collection: 'directory-pages', where: { slug: { equals: d.slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (r.docs[0]) await payload.update({ collection: 'directory-pages', id: (r.docs[0] as Doc).id, data: data as never, overrideAccess: true, context: CTX() })
    else await payload.create({ collection: 'directory-pages', data: data as never, overrideAccess: true, context: CTX() })
    console.log(`  /${d.slug}/: ${items.length} cards`)
  }
}
