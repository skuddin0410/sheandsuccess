import { getList } from '@/lib/cms'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** RSS feed of the newest articles (same address as WordPress: /feed/). */
export async function GET() {
  const d = await getList('latest', '', 1)
  const items = (d?.posts || [])
    .map((p) => `<item><title>${esc(p.title)}</title><link>${SITE_URL}${p.href}</link><guid>${SITE_URL}${p.href}</guid>${p.iso ? `<pubDate>${new Date(p.iso).toUTCString()}</pubDate>` : ''}${p.cat ? `<category>${esc(p.cat.name)}</category>` : ''}<description>${esc(p.excerpt)}</description></item>`)
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>Empowering Women Entrepreneurs &amp; Leaders</description><language>en-US</language>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=600' } })
}
