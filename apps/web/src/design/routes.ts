/**
 * Where each view of the design lives on sheandsuccess.ca. The design switched views inside one page
 * (#a/... addresses); the website keeps the WordPress addresses so Google rankings and old links stay.
 */

/** Design view key -> address. Topic views use the existing WordPress category addresses. */
export const VIEW_PATH: Record<string, string> = {
  home: '/',
  latest: '/latest/',
  industry: '/category/industry/',
  entre: '/category/industry/women-in-entrepreneurship/',
  tech: '/category/industry/women-in-tech/',
  finance: '/category/industry/women-in-finance-wealth/',
  realestate: '/category/industry/women-in-real-estate/',
  healthcare: '/category/industry/women-in-healthcare-wellness/',
  trade: '/category/industry/women-in-logistics-trades-transport/',
  leadership: '/category/leadership/',
  interviews: '/category/email-interview/',
  ai: '/category/artificial-intelligence/',
  workplace: '/category/workplace/',
  growth: '/category/business-growth/',
  empower: '/category/women-empowerment/',
  bwotm: '/category/business-woman-of-the-month/',
  news: '/category/latest-news/',
  podcast: '/podcast/',
  partners: '/strategic-partners/',
  advertise: '/advertise-with-us/',
  founders: '/meet-the-founders/',
  magazine: '/magazine/',
  newsletter: '/newsletter/',
  about: '/about-us/',
  contact: '/contact-us/',
  tools: '/tools/',
}

/** Category path (as in /category/<path>/) -> design view key, for the topic views above. */
export const CATEGORY_VIEW: Record<string, string> = Object.fromEntries(
  Object.entries(VIEW_PATH)
    .filter(([, p]) => p.startsWith('/category/'))
    .map(([k, p]) => [p.slice('/category/'.length, -1), k]),
)

/** Pages that are a design view rather than a CMS page (top-level /<slug>/). */
export const PAGE_VIEW: Record<string, string> = {
  'about-us': 'about',
  'contact-us': 'contact',
  podcast: 'podcast',
  'strategic-partners': 'partners',
  'media-partners': 'partners',
  'advertise-with-us': 'advertise',
  latest: 'latest',
  'meet-the-founders': 'founders',
  newsletter: 'newsletter',
  tools: 'tools',
}

/** Province guide pages: WordPress slug -> design key. */
export const PROVINCE_SLUGS: Record<string, string> = {
  ontario: 'on',
  quebec: 'qc',
  'british-columbia': 'bc',
  alberta: 'ab',
  saskatchewan: 'sk',
  manitoba: 'mb',
  'nova-scotia': 'ns',
  'new-brunswick': 'nb',
  'newfoundland-and-labrador': 'nl',
  'prince-edward-island': 'pe',
  yukon: 'yt',
  'northwest-territories': 'nt',
  nunavut: 'nu',
}
export const provinceSlug = (k: string) => Object.entries(PROVINCE_SLUGS).find(([, v]) => v === k)?.[0] || 'ontario'

/** The read.canadiansme.ca library, filtered to She & Success. */
export const READER_LIBRARY = 'https://read.canadiansme.ca/?mag=she-and-success'
