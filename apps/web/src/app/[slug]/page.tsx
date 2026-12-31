import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { MagazineApp } from '@/design/Magazine'
import { PAGE_VIEW, PROVINCE_SLUGS } from '@/design/routes'
import { getDirectory, getPage, getPost, resolve } from '@/lib/cms'
import { articleBoot, listBoot, pageBoot } from '@/lib/magazine'
import { meta, SITE_URL } from '@/lib/seo'
import { viewMeta } from '@/lib/viewMeta'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

const clean = (s: string) => decodeURIComponent(s).toLowerCase()

/** Pages of the design that are not in the CMS (title, description). */
const VIEW_META: Record<string, [string, string]> = {
  latest: ['Latest', 'The newest stories, interviews and news for Canadian women entrepreneurs.'],
  'meet-the-founders': ['Meet the Founders', 'Kripa Anand and SK Uddin: two journeys and one shared purpose behind She & Success Business Magazine.'],
  newsletter: ['Newsletter', 'Join the She & Success newsletter: the magazine, new interviews and opportunities for women entrepreneurs in your inbox.'],
  tools: ['Tools & Local Guides', 'Free GST/HST, loan and break-even calculators, and business guides for all 13 provinces and territories.'],
  'advertise-with-us': ['Advertise With Us', 'Reach Canada’s women entrepreneurs through the She & Success magazine, website, podcast, awards and foundation.'],
}

/** Every top-level address, as on WordPress: articles (/<slug>/), pages, province guides and the design's pages. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = clean((await params).slug)
  const path = `/${slug}/`
  if (VIEW_META[slug]) return viewMeta(VIEW_META[slug][0], path, VIEW_META[slug][1])
  if (PAGE_VIEW[slug] || PROVINCE_SLUGS[slug]) {
    const p = await getPage(slug)
    if (p) return meta(p.seo, path)
    const d = await getDirectory(slug)
    if (d) return meta(d.seo, path)
    return viewMeta(slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), path)
  }
  const r = await resolve(slug)
  if (r.type === 'post') {
    const d = await getPost(slug)
    if (d) return meta(d.seo, path, { type: 'article', published: d.post.iso, modified: d.post.modifiedIso })
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (d) return meta(d.seo, path)
  }
  if (r.type === 'directory') {
    const d = await getDirectory(slug)
    if (d) return meta(d.seo, path)
  }
  return {}
}

export default async function SlugPage({ params }: Props) {
  const slug = clean((await params).slug)
  const path = `/${slug}/`
  if (PROVINCE_SLUGS[slug]) return <MagazineApp boot={await pageBoot('province', path, { provKey: PROVINCE_SLUGS[slug] })} />
  if (slug === 'latest') return <MagazineApp boot={await listBoot({ view: 'latest', title: 'Latest', path })} />
  if (PAGE_VIEW[slug]) return <MagazineApp boot={await pageBoot(PAGE_VIEW[slug], path, slug === 'media-partners' ? { anchor: 'media' } : {})} />
  // The old Subscription page is now the Newsletter page.
  if (slug === 'subscription') redirect('/newsletter/')

  const r = await resolve(slug)
  if (r.type === 'redirect') (r.permanent ? permanentRedirect : redirect)(r.to)
  if (r.type === 'post') {
    const d = await getPost(slug)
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
        <MagazineApp boot={await articleBoot(d)} />
      </>
    )
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (!d) notFound()
    return <MagazineApp boot={await pageBoot('doc', path, { doc: { title: d.page.title, html: d.page.html } })} />
  }
  if (r.type === 'directory') {
    const d = await getDirectory(slug)
    if (!d) notFound()
    const html = [`<p>${esc(d.page.intro)}</p>`, ...d.items.map((i) => `<h3>${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.name)}</a>` : esc(i.name)}</h3>${i.paragraphs.map((x) => `<p>${esc(x)}</p>`).join('')}`)].join('')
    return <MagazineApp boot={await pageBoot('doc', path, { doc: { title: d.page.title, html } })} />
  }
  notFound()
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
