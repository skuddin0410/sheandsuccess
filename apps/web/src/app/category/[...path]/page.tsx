import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { getList } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { ListView } from '@/ui/Article'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ path: string[] }> }

/** /category/<parent>/<child>/ and /category/<…>/page/<n>/ (WordPress category archives). */
const parse = (path: string[]) => {
  const parts = path.map((p) => decodeURIComponent(p).toLowerCase())
  let page = 1
  if (parts.length >= 3 && parts[parts.length - 2] === 'page' && /^\d+$/.test(parts[parts.length - 1])) {
    page = Number(parts.pop())
    parts.pop()
  }
  return { slug: parts[parts.length - 1] || '', page, parts }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = parse((await params).path)
  const d = await getList('category', slug, page)
  return d ? meta(d.seo, d.basePath) : {}
}

export default async function CategoryPage({ params }: Props) {
  const { slug, page, parts } = parse((await params).path)
  const d = await getList('category', slug, page)
  if (!d) notFound()
  // /category/women-in-tech/ → /category/industry/women-in-tech/ (the address WordPress uses).
  const here = `/category/${parts.join('/')}/`
  if (here !== d.basePath) permanentRedirect(page > 1 ? `${d.basePath}page/${page}/` : d.basePath)
  return <ListView d={d} />
}
