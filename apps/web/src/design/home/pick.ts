import type { Boot, BootPost } from '../types'
import { EDITORIAL, PICKS, type Editorial } from './editorial'

/** A story ready for the homepage: CMS facts plus the short wording (or its own title and summary). */
export type Story = {
  slug: string
  href: string
  k: string
  t: string
  em: string
  x: string
  name: string
  mins: number
  date: string
  img: string
  alt: string
  pos: string
  q: string
  ed: Editorial | null
}

const GROUPS = {
  finance: ['Women in Finance', 'Women in Wealth', 'Funding', 'Women in Finance & Wealth', 'Pricing Negotiation', 'Revenue and pricing'],
  leadership: ['Leadership', 'Women Leadership', 'Business leadership', 'Leadership Development', 'Human Oversight'],
  tech: ['Artificial Intelligence', 'Women in Tech', 'Technology', 'AI Economy', 'AI Readiness', 'Digital World'],
  founders: ['Business Acquisition', 'Women Founders', 'Women-Led Business', 'Women Entrepreneurs', 'Women in Entrepreneurship', 'Entrepreneurship', 'Business Growth'],
  industry: ['Innovation', 'Industry', 'Fashion Design', 'Women in Trade', 'Women in Real Estate', 'Women in Healthcare', 'Women in Logistics / Trades / Transport', 'E-Commerce'],
  workplace: ['Workplace', 'Burnout Recovery', 'Culture', 'Work & Life Balance', 'Women in Wellness', 'Wellness Experience', 'Hiring', 'Autistic Talent'],
  // Community profiles: the women and networks behind each sector.
  communities: ['Economic Independence', 'Indigenous Women', 'Immigrant Women', 'Building Community', 'Community', 'Networking', 'Women Empowerment', 'Empowering Women', 'Inclusion', 'Women in Trade', 'Women in Real Estate', 'Women in Healthcare'],
}
export type TopicKey = keyof typeof GROUPS
export const TOPICS: { key: Exclude<TopicKey, 'communities'>; label: string; href: string; all: string }[] = [
  { key: 'finance', label: 'Finance', href: '/category/industry/women-in-finance-wealth/', all: 'All finance stories' },
  { key: 'leadership', label: 'Leadership', href: '/category/leadership/', all: 'All leadership stories' },
  { key: 'tech', label: 'Tech & AI', href: '/category/industry/women-in-tech/', all: 'All tech stories' },
  { key: 'founders', label: 'Founders', href: '/category/industry/women-in-entrepreneurship/', all: 'All founder stories' },
  { key: 'industry', label: 'Industry', href: '/category/industry/', all: 'All industry stories' },
  { key: 'workplace', label: 'Workplace & wellbeing', href: '/category/workplace/', all: 'All workplace stories' },
]

/** Categories that have their own place on the page (or are not stories). */
const OWN = ['Latest News', 'Business Woman of the Month', 'Podcast', 'IWD Special Messages', 'Uncategorized', 'Awards 2026', 'Winners']
const isInterview = (p: BootPost) => p.c === 'Email Interview' || /exclusive interview/i.test(p.x || '')

const story = (p: BootPost): Story => {
  const e = EDITORIAL[p.s] || null
  const portrait = isInterview(p) || p.c === 'Podcast' || p.c === 'Business Woman of the Month'
  return {
    slug: p.s,
    href: `/${p.s}/`,
    k: e?.k || p.c,
    t: e?.t || p.t,
    em: e?.em || '',
    x: e?.x || (p.x || '').replace(/^In an exclusive interview with She & Success (Business )?Magazine, /i, ''),
    name: e?.name || '',
    mins: p.m || 0,
    date: p.d,
    img: p.big || p.img,
    alt: e?.name ? e.name : p.alt || p.t,
    // Guest graphics keep the portrait on the right-hand side of the picture.
    pos: e?.pos || (portrait ? '100% 50%' : '50% 40%'),
    q: p.q || e?.q || '',
    ed: e,
  }
}

/** Everything the homepage shows. Each story appears once: a section skips what is already shown above it. */
export function homeStories(boot: Boot) {
  const posts = boot.posts || []
  const by = new Map(posts.map((p) => [p.s, p]))
  const used = new Set<string>()
  const picks = (slugs: string[]) => (boot.usePicks ? slugs.map((s) => by.get(s)).filter((p): p is BootPost => !!p) : [])
  const take = (n: number, ...lists: BootPost[][]) => {
    const out: Story[] = []
    for (const p of lists.flat()) {
      if (out.length >= n) break
      if (used.has(p.s)) continue
      used.add(p.s)
      out.push(story(p))
    }
    return out
  }
  const inGroup = (g: TopicKey) => {
    const names = GROUPS[g]
    return posts.filter((p) => !OWN.includes(p.c) && (names.includes(p.c) || (p.cats || []).some((c) => names.includes(c))))
  }
  const features = posts.filter((p) => !OWN.includes(p.c))
  const flagged = (k: 'ep' | 'f') => features.filter((p) => p[k])
  /** One story per category, newest first, so a fallback row covers different subjects. */
  const varied = (() => {
    const seen = new Set<string>()
    return features.filter((p) => !isInterview(p) && !seen.has(p.c) && seen.add(p.c))
  })()

  const [lead2, own3] = picks(PICKS.opening)
  const slide2 = take(1, flagged('f'), lead2 ? [lead2] : [], inGroup('tech'), inGroup('leadership'))[0]
  const slide3 = take(1, flagged('f'), own3 ? [own3] : [], inGroup('founders'))[0]
  // Hold back the interview picks so This week cannot use them up first.
  const hold = new Set(picks(PICKS.interviews).map((p) => p.s))
  const free = (l: BootPost[]) => l.filter((p) => !hold.has(p.s))
  const week = take(4, flagged('ep'), picks(PICKS.week), free(varied), free(features))
  const news = take(2, posts.filter((p) => p.c === 'Latest News'))
  const interviews = take(3, picks(PICKS.interviews), features.filter(isInterview))
  const topics = Object.fromEntries(TOPICS.map((t) => [t.key, take(3, t.key === 'finance' ? picks(PICKS.finance) : [], inGroup(t.key))])) as Record<string, Story[]>
  topics.communities = take(3, inGroup('communities'))
  const profile = take(1, posts.filter((p) => p.c === 'Business Woman of the Month'))[0]
  const episodes = take(3, posts.filter((p) => p.c === 'Podcast' || (p.cats || []).includes('Podcast')))
  return { slide2, slide3, week, news, interviews, topics, profile, episodes, has: (s: string) => by.has(s) }
}
