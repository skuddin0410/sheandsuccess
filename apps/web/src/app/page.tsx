import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getHome, getList } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { ListView } from '@/ui/Article'
import { HomeView } from '@/ui/Home'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ s?: string; paged?: string }> }

/** Home page. With ?s=… it is the search results page, like WordPress (/?s=women). */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { s } = await searchParams
  if (s) return { title: { absolute: `${s} - She & Success Business Magazine` }, robots: { index: false, follow: true } }
  const d = await getHome()
  return meta(d.seo, '/', { plainTitle: true })
}

export default async function Home({ searchParams }: Props) {
  const { s, paged } = await searchParams
  if (s !== undefined) {
    const q = String(s).slice(0, 120)
    const d = await getList('search', '', Math.max(1, Number(paged) || 1), q)
    if (!d) notFound()
    return <ListView d={d} query={q} />
  }
  return <HomeView d={await getHome()} />
}
