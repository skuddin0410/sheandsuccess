import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { MagazineApp } from '@/design/Magazine'
import { CATEGORY_VIEW } from '@/design/routes'
import { getList } from '@/lib/cms'
import { listBoot } from '@/lib/magazine'
import { meta } from '@/lib/seo'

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
  const { slug } = parse((await params).path)
  const d = await getList('category', slug, 1)
  return d ? meta(d.seo, d.basePath) : {}
}

/** A topic page lists all its articles on one page (the design has no page 2): old /page/<n>/ addresses go to it. */
export default async function CategoryPage({ params }: Props) {
  const { slug, page, parts } = parse((await params).path)
  const d = await getList('category', slug, 1)
  if (!d) notFound()
  // /category/women-in-tech/ → /category/industry/women-in-tech/ (the address WordPress uses).
  const here = `/category/${parts.join('/')}/`
  if (here !== d.basePath || page > 1) permanentRedirect(d.basePath)
  const catPath = d.basePath.slice('/category/'.length, -1)
  return <MagazineApp boot={await listBoot({ view: CATEGORY_VIEW[catPath] || '', title: d.title, categoryPath: catPath, path: d.basePath })} />
}
