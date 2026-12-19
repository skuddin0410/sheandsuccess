import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getList } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { ListView } from '@/ui/Article'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string; n?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, n } = await params
  const d = await getList('author', decodeURIComponent(slug).toLowerCase(), Number(n) || 1)
  return d ? meta(d.seo, d.basePath) : {}
}

export default async function AuthorPage({ params }: Props) {
  const { slug, n } = await params
  if (n !== undefined && !/^\d+$/.test(n)) notFound()
  const d = await getList('author', decodeURIComponent(slug).toLowerCase(), Number(n) || 1)
  if (!d) notFound()
  return <ListView d={d} />
}
