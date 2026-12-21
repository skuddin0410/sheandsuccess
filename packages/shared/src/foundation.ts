/**
 * Foundation website (sheandsuccessfoundation.ca): data contract between the shared CMS (/api/foundation/*)
 * and apps/foundation. Section HTML arrives ready to show (built and escaped by the CMS).
 */
export type FoundationChrome = { header: string; footer: string }

export type FoundationPage = {
  title: string
  path: string
  /** The page embeds a Fillout form (its script is loaded on that page only). */
  fillout: boolean
  seo: { title: string; description: string; image: string }
  sections: string[]
}

export type FoundationStory = {
  slug: string
  title: string
  summary: string
  category: string
  author: string
  date: string
  minutes: number
  image: string
  alt: string
  html: string
  seo: { title: string; description: string; image: string }
}

export type SitemapItem = { path: string; lastmod?: string }

/** Pages of the Foundation website (same addresses as before). */
export const FOUNDATION_PATHS = [
  '/',
  '/about',
  '/programs-2',
  '/blog-stories-2',
  '/programs/mentorship-program',
  '/programs/workshops-training',
  '/get-involved',
  '/sponsors-partners',
  '/advertise',
  '/contact',
] as const
