import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getChrome, getDirectory, getPage, getPost, resolve } from '@/lib/cms'
import { meta, SITE_URL } from '@/lib/seo'
import { ArticleView } from '@/ui/Article'
import { DirectoryView, PageBlocks } from '@/ui/Blocks'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

const clean = (s: string) => decodeURIComponent(s).toLowerCase()

/** Every top-level address, as on WordPress: articles (/<slug>/), pages, resources & partners pages. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = clean((await params).slug)
  const r = await resolve(slug)
  if (r.type === 'post') {
    const d = await getPost(slug)
    if (d) return meta(d.seo, `/${slug}/`, { type: 'article', published: d.post.iso, modified: d.post.modifiedIso })
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (d) return meta(d.seo, `/${slug}/`)
  }
  if (r.type === 'directory') {
    const d = await getDirectory(slug)
    if (d) return meta(d.seo, `/${slug}/`)
  }
  return {}
}

export default async function SlugPage({ params }: Props) {
  const slug = clean((await params).slug)
  const r = await resolve(slug)
  if (r.type === 'redirect') (r.permanent ? permanentRedirect : redirect)(r.to)
  if (r.type === 'post') {
    const [d, chrome] = await Promise.all([getPost(slug), getChrome()])
    if (!d) notFound()
    const p = d.post
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: p.title,
      datePublished: p.iso,
      dateModified: p.modifiedIso || p.iso,
      mainEntityOfPage: `${SITE_URL}/${p.slug}/`,
      image: p.img ? [p.img.src] : undefined,
      author: p.author ? { '@type': 'Person', name: p.author.name, url: `${SITE_URL}${p.author.href}` } : undefined,
      publisher: { '@id': `${SITE_URL}/#organization` },
      articleSection: p.cat?.name,
    }
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <ArticleView d={d} social={chrome.social} />
      </>
    )
  }
  if (r.type === 'directory') {
    const d = await getDirectory(slug)
    if (!d) notFound()
    return <DirectoryView d={d} />
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (!d) notFound()
    if (d.page.blocks.length) return <PageBlocks blocks={d.page.blocks} />
    return (
      <div className="wrap narrow page-plain">
        <h1 className="page-title">{d.page.title}</h1>
        <div className="entry-content" dangerouslySetInnerHTML={{ __html: d.page.html }} />
      </div>
    )
  }
  notFound()
}
