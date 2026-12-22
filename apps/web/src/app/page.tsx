import type { Metadata } from 'next'

import { MagazineApp } from '@/design/Magazine'
import { getHome } from '@/lib/cms'
import { homeBoot } from '@/lib/magazine'
import { meta } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ s?: string }> }

/** Home page. With ?s=… it opens with those search results, like WordPress (/?s=women). */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { s } = await searchParams
  if (s) return { title: { absolute: `${s} - She & Success Business Magazine` }, robots: { index: false, follow: true } }
  const d = await getHome()
  return meta(d.seo, '/', { plainTitle: true })
}

export default async function Home({ searchParams }: Props) {
  const { s } = await searchParams
  return <MagazineApp boot={await homeBoot(typeof s === 'string' ? s.slice(0, 120) : '')} />
}
