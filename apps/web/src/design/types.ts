import type { IndexData } from '@sheandsuccess/shared'

/** An article as the design's lists and cards need it (short keys, as in the design's data files). */
export type BootPost = {
  s: string
  t: string
  d: string
  c: string
  cats?: string[]
  x?: string
  img: string
  big: string
  alt: string
  /** Reading time, pull quote, Editor's pick, Featured (from the CMS). */
  m?: number
  q?: string
  ep?: boolean
  f?: boolean
}

export type BootArticle = {
  s: string
  t: string
  c: string
  d: string
  big: string
  alt: string
  html: string
  author: string
  authorBio: string
  authorImg: string
  /** Summary, shown as the standfirst. */
  x: string
  /** Reading time in minutes (0 = unknown). */
  mins: number
}

/** Everything one page of the redesigned site needs, made on the server (src/lib/magazine.ts). */
export type Boot = {
  /** Design view: home, article, province, about, contact, podcast, partners, advertise, doc, list or a topic key. */
  view: string
  path: string
  today: string
  issue: IndexData['issue']
  issues?: IndexData['issues']
  /** The three issues before the latest one, newest first, one per month (home page). */
  previousIssues?: IndexData['issues']
  /** Use the editorial picks (src/design/home/editorial.ts); false once they expire. */
  usePicks?: boolean
  posts: BootPost[]
  query?: string
  provKey?: string
  /** Scroll to this section on load (/media-partners/ -> #media). */
  anchor?: string
  list?: { title: string; items: BootPost[] }
  article?: BootArticle
  related?: BootPost[]
  doc?: { title: string; html: string }
  /** The magazine issue open on /magazine/<slug>/. */
  magSlug?: string
}
