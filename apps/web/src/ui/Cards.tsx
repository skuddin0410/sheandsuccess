import Link from 'next/link'

import type { Card } from '@sheandsuccess/shared'

/** Card image: 16:9 like SmartMag's grid thumbnails. */
export function Thumb({ c, ratio = '16/9', sizes = '(max-width: 760px) 100vw, 400px', eager = false }: { c: Card; ratio?: string; sizes?: string; eager?: boolean }) {
  const im = c.img
  return (
    <Link href={c.href} className="thumb" style={{ aspectRatio: ratio }} aria-hidden="true" tabIndex={-1}>
      {im ? <img src={im.src} alt={im.alt || c.title} loading={eager ? 'eager' : 'lazy'} decoding="async" sizes={sizes} /> : <span className="thumb-empty" />}
    </Link>
  )
}

export const Meta = ({ c, cat = false }: { c: Card; cat?: boolean }) => (
  <div className="post-meta">
    {c.date ? <time dateTime={c.iso}>{c.date}</time> : null}
    {cat && c.cat ? (
      <>
        <span className="sep">|</span>
        <Link href={c.cat.href} className="meta-cat">
          {c.cat.name}
        </Link>
      </>
    ) : null}
  </div>
)

export const CatLabel = ({ c, boxed = false }: { c: Card; boxed?: boolean }) =>
  c.cat ? (
    <Link href={c.cat.href} className={boxed ? 'cat-label' : 'cat-text'}>
      {c.cat.name}
    </Link>
  ) : null

/** Grid card: image, title, date. Options: category text above the title, excerpt. */
export function GridCard({ c, showCat = false, excerpt = false, titleSize = 'sm', eager = false }: { c: Card; showCat?: boolean; excerpt?: boolean; titleSize?: 'sm' | 'md' | 'lg'; eager?: boolean }) {
  return (
    <article className="card">
      <Thumb c={c} eager={eager} />
      <div className="card-body">
        {showCat ? <CatLabel c={c} /> : null}
        <h3 className={`post-title t-${titleSize}`}>
          <Link href={c.href}>{c.title}</Link>
        </h3>
        {!showCat || !excerpt ? <Meta c={c} /> : null}
        {excerpt && c.excerpt ? <p className="excerpt">{c.excerpt}</p> : null}
      </div>
    </article>
  )
}

/** Card with the category and title in a white box overlapping the image (Women In Finance). */
export function OverlayCard({ c }: { c: Card }) {
  return (
    <article className="card card-overlay">
      <Thumb c={c} />
      <div className="overlay-box">
        <CatLabel c={c} />
        <h3 className="post-title t-md">
          <Link href={c.href}>{c.title}</Link>
        </h3>
      </div>
    </article>
  )
}

/** Image left, title + meta + excerpt right. */
export function ListCard({ c }: { c: Card }) {
  return (
    <article className="card card-list">
      <Thumb c={c} ratio="3/2" sizes="(max-width: 760px) 100vw, 250px" />
      <div className="card-body">
        <h3 className="post-title t-lg">
          <Link href={c.href}>{c.title}</Link>
        </h3>
        <Meta c={c} cat />
        {c.excerpt ? <p className="excerpt">{c.excerpt}</p> : null}
      </div>
    </article>
  )
}

/** Sidebar/footer item: title + date, thumbnail on the right (or left). */
export function SmallCard({ c, imageLeft = false }: { c: Card; imageLeft?: boolean }) {
  return (
    <article className={`card card-small${imageLeft ? ' img-left' : ''}`}>
      <div className="card-body">
        <h4 className="post-title t-xs">
          <Link href={c.href}>{c.title}</Link>
        </h4>
        <Meta c={c} />
      </div>
      <Link href={c.href} className="small-thumb" aria-hidden="true" tabIndex={-1}>
        {c.thumb || c.img ? <img src={(c.thumb || c.img)!.src} alt="" loading="lazy" decoding="async" /> : null}
      </Link>
    </article>
  )
}

/** Section heading: gold title with a short gold underline and a thin rule (SmartMag "block-head-b"). */
export function BlockHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  if (!title) return null
  return (
    <div className="block-head">
      <h2 className="heading">{title}</h2>
      {more ? (
        <Link href={more} className="view-more">
          View More
        </Link>
      ) : href ? (
        <Link href={href} className="view-more">
          View More
        </Link>
      ) : null}
    </div>
  )
}
