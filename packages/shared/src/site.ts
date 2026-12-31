/**
 * The data contract between the CMS (/api/site/*) and the website. Both apps import these types, so a
 * change on one side that breaks the other fails type-checking.
 */

export type Seo = {
  title: string
  description: string
  canonical: string
  noIndex: boolean
  image: string
}

export type Img = { src: string; alt: string; w?: number; h?: number }

/** An article as it appears in lists, grids and sidebars. */
export type Card = {
  id: number | string
  href: string
  title: string
  excerpt: string
  date: string
  iso: string
  cat: { name: string; href: string } | null
  img: Img | null
  thumb: Img | null
}

export type Link = { label: string; href: string; children?: Link[] }

/** Header, menus and footer, on every page. */
export type ChromeData = {
  siteName: string
  logo: Img | null
  menu: Link[]
  social: { facebook?: string; x?: string; instagram?: string; linkedin?: string }
  subscribe: { label: string; href: string }
  footer: {
    about: string
    copyright: string
    picks: { title: string; posts: Card[] }
    popular: { title: string; posts: Card[] }
  }
}

export type HomeLayout = 'grid' | 'overlay' | 'dark-feature' | 'slider' | 'dark-slider' | 'list' | 'label-grid'
export type SideLayout = 'small-list' | 'small-grid'

export type HomeSection = {
  title: string
  layout: HomeLayout
  viewMore: string
  posts: Card[]
  side: { title: string; layout: SideLayout; posts: Card[] } | null
}

export type HomeData = {
  seo: Seo
  flipbook: string
  editorPicks: { title: string; posts: Card[] }
  brandLogos: { img: Img; href: string }[]
  award: { kicker: string; title: string; text: string; buttonLabel: string; buttonHref: string; img: Img | null } | null
  sections: HomeSection[]
}

export type AuthorInfo = { name: string; slug: string; href: string; bio: string; avatar: Img | null }

export type PostData = {
  seo: Seo
  post: {
    id: number | string
    slug: string
    title: string
    html: string
    excerpt: string
    date: string
    iso: string
    modifiedIso: string
    readMinutes: number
    cat: { name: string; href: string } | null
    cats: { name: string; href: string }[]
    tags: { name: string; href: string }[]
    img: Img | null
    imgCaption: string
    author: AuthorInfo | null
  }
  related: Card[]
  topPosts: Card[]
  prev: { title: string; href: string } | null
  next: { title: string; href: string } | null
}

export type ListData = {
  seo: Seo
  kind: 'category' | 'tag' | 'author' | 'search' | 'latest'
  title: string
  description: string
  author: AuthorInfo | null
  posts: Card[]
  page: number
  totalPages: number
  total: number
  basePath: string
}

type Bg = 'white' | 'light'
/** One designed band of a page (see apps/cms/src/fields/pageBlocks.ts). Paragraph text may hold **bold**. */
export type PageBlock =
  | { type: 'textImage'; kicker: string; title: string; paragraphs: string[]; images: Img[]; imageSide: 'left' | 'right'; background: Bg }
  | { type: 'iconList'; kicker: string; title: string; img: Img | null; imageSide: 'left' | 'right'; background: Bg; items: { icon: string; title: string; text: string }[]; after: string[] }
  | { type: 'heading'; kicker: string; title: string; background: Bg }
  | { type: 'embed'; url: string; label: string; background: Bg }
  | { type: 'team'; kicker: string; title: string; people: { img: Img | null; name: string; role: string }[] }
  | { type: 'postGrid'; kicker: string; title: string; posts: Card[]; buttonLabel: string; buttonHref: string; background: Bg }
  | { type: 'videoGrid'; kicker: string; title: string; videos: { id: string; title: string }[]; buttonLabel: string; buttonHref: string; background: Bg }
  | { type: 'subscribe'; kicker: string; title: string; paragraphs: string[]; img: Img | null }
  | ({ type: 'contact' } & ContactData)

export type PageData = {
  seo: Seo
  page: { slug: string; title: string; html: string; img: Img | null; blocks: PageBlock[] }
}

export type DirectoryData = {
  seo: Seo
  page: { slug: string; title: string; intro: string; kind: 'resources' | 'partners' }
  items: { name: string; logo: Img | null; paragraphs: string[]; url: string; button: string }[]
}

export type ContactData = {
  address: string
  emails: string[]
  phones: string
  formUrl: string
  social: ChromeData['social']
}

export type SitemapEntry = { loc: string; lastmod?: string }

/**
 * One article in the light list of every published article (/api/site/index), newest first. The website
 * builds its homepage sections, topic pages and search from it. Short keys keep the list small.
 */
export type IndexPost = {
  /** slug */ s: string
  /** title */ t: string
  /** date, "November 10, 2026" */ d: string
  /** ISO date */ iso: string
  /** primary category name */ c: string
  /** every category name (primary first) */ cats: string[]
  /** every category path, e.g. "industry/women-in-tech" */ paths: string[]
  /** summary */ x: string
  /** card image (16:9) */ img: string
  /** large image */ big: string
  /** image alt text */ alt: string
  /** author's name */ a: string
  /** reading time in minutes */ m?: number
  /** pull quote, copied exactly from the article (set in the CMS) */ q?: string
  /** ticked "Editor's pick" in the CMS */ ep?: boolean
  /** ticked "Show in big homepage spots" in the CMS */ f?: boolean
}

/** Answer of /api/site/index. */
export type IndexData = {
  posts: IndexPost[]
  /** Newest She & Success issue on read.canadiansme.ca. */
  issue: { url: string; month: string; cover: string; title: string }
  /** Every published issue on read.canadiansme.ca, newest first. */
  issues?: { slug?: string; url: string; embed?: string; month: string; cover: string; title: string; pages?: number }[]
}

/** Answer of /api/site/resolve: what a top-level /<slug>/ address is. */
export type Resolved =
  | { type: 'post'; slug: string }
  | { type: 'page'; slug: string }
  | { type: 'directory'; slug: string }
  | { type: 'redirect'; to: string; permanent: boolean }
  | { type: 'none' }

/**
 * Every form on the three She & Success websites. They all land in the one Inbox of the shared CMS;
 * the prefix says which website sent it (no prefix = the magazine, sheandsuccess.ca).
 */
export const FORM_TYPES = [
  'newsletter',
  'contact',
  'advertise',
  'awards-contact',
  'awards-sponsorship',
  'awards-newsletter',
  'foundation-signup',
] as const
export type FormType = (typeof FORM_TYPES)[number]

export const SITES = ['magazine', 'awards', 'foundation'] as const
export type SiteKey = (typeof SITES)[number]
/** Which website a form belongs to. */
export const siteOfForm = (type: string): SiteKey => (type.startsWith('awards-') ? 'awards' : type.startsWith('foundation-') ? 'foundation' : 'magazine')
