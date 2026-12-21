import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getStory } from '@/lib/cms'
import { meta, SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = await getStory(slug)
  if (!s) return { title: { absolute: 'Not Found' }, robots: { index: false } }
  return meta({ title: s.seo.title, description: s.seo.description, image: s.seo.image, path: `/stories/${slug}`, article: true })
}

const readable = (d: string) => new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

/** One story (same layout as the old site's story pages). */
export default async function Story({ params }: Props) {
  const { slug } = await params
  const s = await getStory(slug)
  if (!s) notFound()
  const url = encodeURIComponent(`${SITE_URL}/stories/${slug}`)
  return (
    <main className="main-wrapper">
      <header className="section_blog-post-header3 color-scheme-1">
        <div className="padding-global"><div className="container-large"><div className="padding-section-large">
          <div className="w-layout-grid blog-post-header3_content">
            <div className="blog-post-header3_content-top">
              <div>
                <div className="margin-bottom margin-small">
                  <Link href="/blog-stories-2" className="button is-link is-icon w-inline-block"><div>&larr; All stories</div></Link>
                </div>
                {s.category ? <div className="margin-bottom margin-xsmall"><div className="tag"><div>{s.category}</div></div></div> : null}
                <div className="margin-bottom margin-small"><h1 className="heading-style-h2">{s.title}</h1></div>
                {s.summary ? <p className="text-size-medium">{s.summary}</p> : null}
              </div>
              <div className="margin-top margin-medium story_meta">
                {s.author ? <div className="text-weight-semibold">By {s.author}</div> : null}
                <div className="blog-post-header3_date-wrapper text-size-small"><div>{readable(s.date)}</div><div>&middot;</div><div>{s.minutes} min read</div></div>
              </div>
            </div>
            {s.image ? <div className="blog-post-header3_image-wrapper"><img src={s.image} alt={s.alt} className="blog-post-header3_image" loading="eager" /></div> : null}
          </div>
        </div></div></div>
      </header>
      <section className="section_story-content color-scheme-1">
        <div className="padding-global"><div className="container-small"><div className="padding-bottom padding-xxlarge">
          <div className="text-rich-text w-richtext story_body" dangerouslySetInnerHTML={{ __html: s.html }} />
          <div className="margin-top margin-large story_share">
            <div className="text-weight-semibold">Share this story</div>
            <div className="story_share-links">
              <a className="button is-secondary is-small w-button" target="_blank" rel="noopener" href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`}>LinkedIn</a>
              <a className="button is-secondary is-small w-button" target="_blank" rel="noopener" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`}>Facebook</a>
            </div>
          </div>
        </div></div></div>
      </section>
    </main>
  )
}
