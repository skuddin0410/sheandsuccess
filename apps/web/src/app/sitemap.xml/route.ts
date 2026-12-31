import { getSitemap } from '@/lib/cms'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Every article, page, resources/partners page and category, with the site's own address. */
export async function GET() {
  const { entries } = await getSitemap()
  // New pages of the redesign (not in the CMS).
  for (const path of ['/latest/', '/advertise-with-us/', '/meet-the-founders/', '/magazine/', '/newsletter/', '/tools/']) if (!entries.some((e) => e.loc.endsWith(path))) entries.push({ loc: SITE_URL + path })
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map((e) => {
      const path = new URL(e.loc).pathname
      return `<url><loc>${esc(SITE_URL + path)}</loc>${e.lastmod ? `<lastmod>${esc(e.lastmod)}</lastmod>` : ''}</url>`
    })
    .join('\n')}\n</urlset>`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
}
