import 'server-only'

import type { IndexData, IndexPost, PostData } from '@sheandsuccess/shared'

import { NAV } from '@/design/data'
import { EDITORIAL, PICKS_UNTIL } from '@/design/home/editorial'
import type { Boot, BootArticle, BootPost } from '@/design/types'
import { getIndex } from '@/lib/cms'

/**
 * Builds what the redesigned pages need from the CMS (src/design/Magazine.tsx renders them).
 * The design kept every article in the browser; here each page gets only the articles it shows.
 */

/** "Friday, December 4, 2026" in Toronto (the top bar). */
export const today = () =>
  new Date().toLocaleDateString('en-US', { timeZone: 'America/Toronto', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

const light = (p: IndexPost, withText = true): BootPost => ({
  s: p.s,
  t: p.t,
  d: p.d,
  c: p.c,
  cats: p.cats,
  ...(withText ? { x: p.x } : {}),
  img: p.img || p.big,
  big: p.big || p.img,
  alt: p.alt || p.t,
  ...(withText ? { m: p.m, q: p.q, ep: p.ep, f: p.f } : {}),
})

const under = (paths: string[], path: string) => paths.some((x) => x === path || x.startsWith(`${path}/`))

/** Homepage: the newest articles plus the newest few of every category (enough for every section). */
function homePosts(all: IndexPost[]): BootPost[] {
  const keep = new Set<string>()
  all.slice(0, 40).forEach((p) => keep.add(p.s))
  // Stories the editors chose, however old (CMS tick boxes and src/design/home/editorial.ts).
  all.forEach((p) => (p.ep || p.f || EDITORIAL[p.s]) && keep.add(p.s))
  const perCat = new Map<string, number>()
  for (const p of all) {
    const n = perCat.get(p.c) || 0
    if (n < 10) {
      keep.add(p.s)
      perCat.set(p.c, n + 1)
    }
    for (const c of p.cats.slice(1)) {
      const k = `+${c}`
      const m = perCat.get(k) || 0
      if (m < 6) {
        keep.add(p.s)
        perCat.set(k, m + 1)
      }
    }
  }
  return all.filter((p) => keep.has(p.s)).map((p) => light(p))
}

type Base = Pick<Boot, 'today' | 'issue' | 'issues'>
const base = (d: IndexData, allIssues = false): Base => ({ today: today(), issue: d.issue, issues: (d.issues || []).slice(0, allIssues ? 100 : 3) })

export async function homeBoot(query = ''): Promise<Boot> {
  const d = await getIndex()
  // Three editions before the current one: newest first, one per month, never the current month again.
  const months = new Set([d.issue.month])
  const previousIssues = (d.issues || []).filter((i) => i.slug && !months.has(i.month) && months.add(i.month)).slice(0, 3)
  return { ...base(d), view: 'home', path: '/', posts: homePosts(d.posts), query, previousIssues, usePicks: new Date().toISOString().slice(0, 10) < PICKS_UNTIL }
}

/** Topic and category lists. `view` is a design view key (latest, finance…) or '' for other categories. */
export async function listBoot(opts: { view: string; title: string; categoryPath?: string; path: string }): Promise<Boot> {
  const d = await getIndex()
  const nav = NAV.find((n: { k: string }) => n.k === opts.view) as { cats?: string[] | null; label: string } | undefined
  const cats = nav?.cats || null
  const items = d.posts.filter((p) => {
    if (opts.view === 'latest') return p.c !== 'Podcast'
    if (cats && cats.includes(p.c)) return true
    return opts.categoryPath ? under(p.paths, opts.categoryPath) : false
  })
  return { ...base(d), view: opts.view || 'list', path: opts.path, posts: [], list: { title: nav?.label || opts.title, items: items.map((p) => light(p, false)) } }
}

/** Tag and author archives (lists the CMS already made). */
export async function cardsBoot(title: string, slugs: string[], path: string): Promise<Boot> {
  const d = await getIndex()
  const by = new Map(d.posts.map((p) => [p.s, p]))
  const items = slugs.map((s) => by.get(s)).filter((p): p is IndexPost => Boolean(p))
  return { ...base(d), view: 'list', path, posts: [], list: { title, items: items.map((p) => light(p, false)) } }
}

export async function articleBoot(d: PostData): Promise<Boot> {
  const idx = await getIndex()
  const p = d.post
  const primary = p.cat?.name || ''
  const others = idx.posts.filter((x) => x.s !== p.slug)
  // Same category first, then the newest of the rest (as in the design).
  const related = others.filter((x) => x.c === primary).concat(others.filter((x) => x.c !== primary)).slice(0, 4)
  const article: BootArticle = {
    s: p.slug,
    t: p.title,
    c: primary || 'Article',
    d: p.date,
    big: p.img?.src || '',
    alt: p.img?.alt || p.title,
    html: p.html,
    author: p.author?.name || 'She & Success Editorial',
    authorBio: p.author?.bio || '',
    authorImg: p.author?.avatar?.src || '',
    x: p.excerpt || '',
    mins: p.readMinutes || 0,
  }
  return { ...base(idx), view: 'article', path: `/${p.slug}/`, posts: [], article, related: related.map((x) => light(x, false)) }
}

export async function pageBoot(view: string, path: string, extra: Partial<Boot> = {}): Promise<Boot> {
  const d = await getIndex()
  // The podcast page lists every episode.
  const posts = view === 'podcast' ? d.posts.filter((p) => p.c === 'Podcast' || p.cats.includes('Podcast')).map((p) => light(p, false)) : []
  return { ...base(d), view, path, posts, ...extra }
}

/** /magazine/ and /magazine/<issue>/: every issue, and the chosen one open in the reader. */
export async function magazineBoot(slug = ''): Promise<Boot> {
  const d = await getIndex()
  const b = base(d, true)
  const open = slug ? (b.issues || []).find((i) => i.slug === slug) : null
  return { ...b, view: 'magazine', path: slug ? `/magazine/${slug}/` : '/magazine/', posts: [], magSlug: open?.slug || '' }
}
