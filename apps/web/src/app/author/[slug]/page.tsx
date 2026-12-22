import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MagazineApp } from '@/design/Magazine'
import { getList } from '@/lib/cms'
import { cardsBoot } from '@/lib/magazine'
import { meta } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getList('author', decodeURIComponent((await params).slug).toLowerCase(), 1)
  return d ? meta(d.seo, d.basePath) : {}
}

/** All of the author's articles on one page, in the design's list. */
export default async function Page({ params }: Props) {
  const slug = decodeURIComponent((await params).slug).toLowerCase()
  const first = await getList('author', slug, 1)
  if (!first) notFound()
  const rest = await Promise.all(Array.from({ length: Math.min(30, first.totalPages) - 1 }, (_, i) => getList('author', slug, i + 2)))
  const slugs = [first, ...rest].flatMap((d) => (d ? d.posts.map((p) => p.href.replace(/^\/|\/$/g, '')) : []))
  return <MagazineApp boot={await cardsBoot(first.title, slugs, first.basePath)} />
}
