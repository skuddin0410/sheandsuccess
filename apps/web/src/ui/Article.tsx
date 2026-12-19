import Link from 'next/link'

import type { Card, ChromeData, ListData, PostData } from '@sheandsuccess/shared'
import { absolute } from '@/lib/seo'
import { BlockHead, CatLabel, GridCard, SmallCard, Thumb } from './Cards'
import { CopyLink } from './Client'
import { Icon } from './Icons'
import { Crumbs } from './Site'

function ShareLinks({ url, title, vertical = false }: { url: string; title: string; vertical?: boolean }) {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { k: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer.php?u=${u}` },
    { k: 'x', label: 'Twitter', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { k: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/shareArticle?mini=true&url=${u}` },
    { k: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}` },
  ]
  return (
    <div className={vertical ? 'share-float' : 'share-bar'}>
      {vertical ? <span className="share-label">Share</span> : null}
      {links.map((l) => (
        <a key={l.k} className={`share-btn s-${l.k}`} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${l.label}`}>
          <Icon name={l.k} size={15} />
        </a>
      ))}
      <CopyLink url={url} />
    </div>
  )
}

export function Sidebar({ top, social }: { top: Card[]; social: ChromeData['social'] }) {
  const stay = [
    { k: 'facebook', label: 'Facebook', href: social.facebook },
    { k: 'x', label: 'Twitter', href: social.x },
    { k: 'instagram', label: 'Instagram', href: social.instagram },
    { k: 'linkedin', label: 'LinkedIn', href: social.linkedin },
  ].filter((s) => s.href)
  return (
    <aside className="sidebar">
      {top.length ? (
        <div className="widget">
          <h3 className="widget-title">Top Posts</h3>
          {top.map((p) => (
            <SmallCard key={p.id} c={p} imageLeft />
          ))}
        </div>
      ) : null}
      <div className="widget">
        <h3 className="widget-title">Stay In Touch</h3>
        <div className="stay-grid">
          {stay.map((s) => (
            <a key={s.k} href={s.href} className={`stay s-${s.k}`} target="_blank" rel="noopener noreferrer">
              <Icon name={s.k} size={14} />
              <span>{s.label}</span>
            </a>
          ))}
        </div>
      </div>
    </aside>
  )
}

export function ArticleView({ d, social }: { d: PostData; social: ChromeData['social'] }) {
  const p = d.post
  const url = absolute(`/${p.slug}/`)
  return (
    <div className="wrap main-row">
      <div className="main-col">
        <Crumbs items={[{ label: 'Home', href: '/' }, ...(p.cat ? [{ label: p.cat.name, href: p.cat.href }] : []), { label: p.title }]} />
        <article className="the-post">
          <header className="post-header">
            {p.cat ? (
              <Link href={p.cat.href} className="cat-label">
                {p.cat.name}
              </Link>
            ) : null}
            <h1 className="post-headline">{p.title}</h1>
            <div className="post-meta byline">
              {p.author ? (
                <>
                  {p.author.avatar ? <img className="avatar" src={p.author.avatar.src} alt="" width={30} height={30} /> : <span className="avatar avatar-empty" />}
                  <span>
                    By{' '}
                    <Link href={p.author.href} className="author-link">
                      {p.author.name}
                    </Link>
                  </span>
                  <span className="sep">|</span>
                </>
              ) : null}
              <time dateTime={p.iso}>{p.date}</time>
              {p.readMinutes ? (
                <>
                  <span className="sep" />
                  <span className="read-time">
                    <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>{' '}
                    {p.readMinutes} Mins Read
                  </span>
                </>
              ) : null}
            </div>
          </header>
          {p.img ? (
            <figure className="featured">
              <img src={p.img.src} alt={p.img.alt || p.title} width={p.img.w} height={p.img.h} fetchPriority="high" />
              {p.imgCaption ? <figcaption>{p.imgCaption}</figcaption> : null}
            </figure>
          ) : null}
          <div className="post-content-wrap">
            <ShareLinks url={url} title={p.title} vertical />
            <div className="entry-content" dangerouslySetInnerHTML={{ __html: p.html }} />
          </div>
          {p.tags.length ? (
            <div className="post-tags">
              {p.tags.map((t) => (
                <Link key={t.href} href={t.href}>
                  {t.name}
                </Link>
              ))}
            </div>
          ) : null}
          <div className="post-share">
            <span className="share-title">Share.</span>
            <ShareLinks url={url} title={p.title} />
          </div>
        </article>
        {d.related.length ? (
          <section className="related">
            <h3 className="related-title">
              Related <span>Posts</span>
            </h3>
            <div className="grid cols-3">
              {d.related.map((r) => (
                <GridCard key={r.id} c={r} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <Sidebar top={d.topPosts} social={social} />
    </div>
  )
}

function Pager({ d, query = '' }: { d: ListData; query?: string }) {
  if (d.totalPages <= 1) return null
  const href = (n: number) => (d.kind === 'search' ? `/?s=${encodeURIComponent(query)}${n > 1 ? `&paged=${n}` : ''}` : n === 1 ? d.basePath : `${d.basePath}page/${n}/`)
  const nums = Array.from({ length: d.totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === d.totalPages || Math.abs(n - d.page) <= 2)
  return (
    <nav className="pagination" aria-label="Pages">
      {d.page > 1 ? (
        <Link href={href(d.page - 1)} aria-label="Previous page">
          <Icon name="prev" />
        </Link>
      ) : null}
      {nums.map((n, i) => (
        <span key={n}>
          {i > 0 && n - nums[i - 1] > 1 ? <span className="dots">…</span> : null}
          {n === d.page ? <span className="current">{n}</span> : <Link href={href(n)}>{n}</Link>}
        </span>
      ))}
      {d.page < d.totalPages ? (
        <Link href={href(d.page + 1)} aria-label="Next page">
          <Icon name="next" />
        </Link>
      ) : null}
    </nav>
  )
}

export function ListView({ d, query = '' }: { d: ListData; query?: string }) {
  const label = d.kind === 'category' ? 'Browsing' : d.kind === 'tag' ? 'Tag' : d.kind === 'search' ? 'Search Results' : ''
  const crumb = d.kind === 'category' ? `Category: "${d.title}"` : d.kind === 'tag' ? `Tag: "${d.title}"` : d.kind === 'author' ? `Author: ${d.title}` : `Search results for "${d.title}"`
  return (
    <div className="wrap list-page">
      <Crumbs items={[{ label: 'Home', href: '/' }, { label: crumb }]} />
      {d.kind === 'author' && d.author ? <h1 className="archive-head">Author: {d.author.name}</h1> : null}
      {d.kind === 'author' && d.author ? (
        <div className="author-box author-first">
          {d.author.avatar ? <img src={d.author.avatar.src} alt="" width={90} height={90} /> : null}
          <div>
            <h2 className="author-name">{d.author.name}</h2>
            {d.author.bio ? <p>{d.author.bio}</p> : null}
          </div>
        </div>
      ) : (
        <h1 className="archive-head">
          {label ? <span>{label}: </span> : null}
          {d.kind === 'search' ? `"${d.title}"` : d.title}
        </h1>
      )}
      {d.description && d.kind !== 'author' ? <p className="archive-desc">{d.description}</p> : null}
      {d.posts.length && d.kind === 'author' ? (
        <div className="large-list">
          {d.posts.map((p, i) => (
            <article key={p.id} className="card">
              <Thumb c={p} ratio="16/9" sizes="(max-width: 900px) 100vw, 900px" eager={i === 0} />
              <div className="card-body">
                <CatLabel c={p} />
                <h2 className="post-title t-md">
                  <Link href={p.href}>{p.title}</Link>
                </h2>
                {p.excerpt ? <p className="excerpt">{p.excerpt}</p> : null}
                <Link href={p.href} className="read-more">
                  Read More
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : d.posts.length ? (
        <div className="grid cols-3 archive-grid">
          {d.posts.map((p, i) => (
            <GridCard key={p.id} c={p} showCat excerpt titleSize="md" eager={i < 3} />
          ))}
        </div>
      ) : (
        <p className="no-results">{d.kind === 'search' ? 'Sorry, but nothing matched your search terms. Please try again with some different keywords.' : 'No articles yet.'}</p>
      )}
      <Pager d={d} query={query} />
      {d.kind === 'search' ? <BlockHead title="" /> : null}
    </div>
  )
}
