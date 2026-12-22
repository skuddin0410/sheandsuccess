import { getIndex } from '@/lib/cms'

/** The light list of every article, for the search box (loaded the first time someone types). */
export async function GET() {
  const d = await getIndex()
  const posts = d.posts.map((p) => ({ s: p.s, t: p.t, d: p.d, c: p.c, cats: p.cats, x: p.x, img: p.img || p.big, big: p.big, alt: p.alt }))
  return Response.json({ posts }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300' } })
}
