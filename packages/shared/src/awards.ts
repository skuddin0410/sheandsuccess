/**
 * Awards website (sheandsuccessawards.ca): data contract between the shared CMS (/api/awards/*) and apps/awards.
 */
/** `full` is the original upload (used for the logo, to keep it exactly as designed). */
export type Img = { src: string; sm: string; full?: string; alt: string; w?: number; h?: number }
export type Link = { label?: string; href?: string; newTab?: boolean }
export type NominationStatus = 'open' | 'upcoming' | 'closed'

export type Section = { tagline?: string; heading?: string; text?: string; button?: Link; image?: Img | null }
export type Card = { image?: Img | null; title?: string; text?: string }
export type Point = { title?: string; text?: string; link?: Link }
export type Stat = { value?: string; label?: string }
export type StoryStep = { tab?: string; tagline?: string; heading?: string; text?: string; buttonKind?: 'nominate' | 'link' | 'none'; button?: Link; image?: Img | null }
export type Cta = { line1?: string; line2?: string; heading?: string; text?: string; button?: Link }
export type FaqHead = { heading?: string; text?: string; moreHeading?: string; moreText?: string }
export type Faq = { q: string; a: string; link?: Link }
export type TimelineItem = { month?: string; title?: string; text?: string }
export type Seo = { title?: string; description?: string; image?: Img | null }

export type FooterLink = Link & { download?: string }
export type ChromeData = {
  logo: Img | null
  logoAlt: string
  status: NominationStatus
  year: number
  formUrl: string
  statusMessages: Record<NominationStatus, { title?: string; text?: string }>
  timeline: TimelineItem[]
  contactEmail: string
  deckUrl: string
  mediaKitUrl: string
  nav: Link[]
  footerColumns: { title: string; links: FooterLink[] }[]
  socials: { network: string; label: string; href: string }[]
  newsletterText: string
  consentText: string
  copyright: string
}

export type CategoryData = {
  name: string
  anchor: string
  tagline: string
  description: string
  image: Img | null
  home: { show?: boolean; featured?: boolean; eyebrow?: string; title?: string; text?: string }
}

export type HomeData = {
  hero: Section
  moment: Section & { stats?: Stat[] }
  powered: { heading?: string; issues?: { image?: Img | null; label?: string; href?: string }[] }
  origin: Section
  process: StoryStep[]
  impact: Section
  pillars: Section & { items?: Card[] }
  timeline: Section
  categories: Section
  categoryCards: CategoryData[]
  steps: { image?: Img | null; items?: { icon?: string; title?: string; text?: string }[] }
  cta: { heading?: string; textOpen?: string; textClosed?: string; button?: Link }
  faq: FaqHead
  faqs: Faq[]
  seo: Seo
}

export type Person = { name: string; role: string; bio: string; photo: Img | null }

export type AboutData = {
  hero: Section
  team: Section
  people: Person[]
  story: StoryStep[]
  magazine: Section
  whyNow: Section
  principles: Section & { items?: Card[] }
  numbers: Section & { stats?: Stat[] }
  benefits: { items?: Point[]; image?: Img | null }
  cta: Cta
  seo: Seo
}

export type CategoriesData = { hero: Section; intro: Section; cta: Cta; faq: FaqHead; faqs: Faq[]; categories: CategoryData[]; seo: Seo }

export type Package = { name: string; heading: string; tagline: string; price: string; features: string[]; placement: 'grid' | 'champion' }
export type SponsorshipData = {
  hero: Section
  reasons: { items?: Point[]; button?: Link; image?: Img | null }
  why: Section & { items?: Card[] }
  packages: Section & { championHeading?: string }
  list: Package[]
  inquiry: Section & { phoneLine?: string }
  cta: Cta & { deckLabel?: string }
  seo: Seo
}

export type JudgingData = {
  hero: Section
  intro: Section
  standards: Section & { items?: Card[] }
  panel: Section & { year?: string; joinHeading?: string; joinText?: string; joinButton?: Link }
  judges: Person[]
  cta: Cta
  seo: Seo
}

export type FaqPageData = { hero: Section; faq: FaqHead; faqs: Faq[]; cta: Cta; seo: Seo }

export type ContactData = {
  hero: Section
  groups: { icon?: string; title?: string; text?: string; lines?: { label: string; href: string }[] }[]
  form: Section & { email?: string; phones?: string; address?: string; topics?: { text: string }[] }
  cta: Cta
  seo: Seo
}

export type NominateData = {
  hero: Section
  who: Section
  how: { items?: Point[]; image?: Img | null }
  timeline: Section
  faq: FaqHead
  faqs: Faq[]
  cta: Cta
  seo: Seo
}

export type LegalData = {
  title: string
  lead: string
  body: { kind: 'p' | 'h2' | 'h3' | 'cookies'; text?: string }[]
  faq: FaqHead & { show?: boolean }
  faqs: Faq[]
  cta: Cta & { show?: boolean }
  seo: Seo
}

export const awardsPaths = {
  home: '/',
  about: '/about',
  categories: '/categories',
  category: (anchor: string) => `/categories#${anchor}`,
  sponsor: '/sponsors-partners',
  judging: '/judging-panel',
  faq: '/faq',
  contact: '/contact',
  nominate: '/nominate-now',
  privacy: '/privacy',
  terms: '/terms-of-service',
} as const

export const LEGAL_SLUGS = ['privacy', 'terms-of-service'] as const
export type LegalSlug = (typeof LEGAL_SLUGS)[number]


/** The Awards website's forms, as kinds on its /api/forms/<kind> route (filed in the shared Inbox as awards-<kind>). */
export const AWARDS_FORM_KINDS = ['contact', 'sponsorship', 'newsletter'] as const
export type AwardsFormKind = (typeof AWARDS_FORM_KINDS)[number]
