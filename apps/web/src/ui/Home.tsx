import Link from 'next/link'

import type { Card, HomeData, HomeSection } from '@sheandsuccess/shared'
import { BlockHead, CatLabel, GridCard, ListCard, OverlayCard, SmallCard, Thumb } from './Cards'
import { Slider } from './Client'

function Grid({ posts, showCat = false, excerpt = false, cols = 3 }: { posts: Card[]; showCat?: boolean; excerpt?: boolean; cols?: number }) {
  return (
    <div className={`grid cols-${cols}`}>
      {posts.map((p) => (
        <GridCard key={p.id} c={p} showCat={showCat} excerpt={excerpt} />
      ))}
    </div>
  )
}

function DarkFeature({ posts }: { posts: Card[] }) {
  const [big, ...rest] = posts
  if (!big) return null
  return (
    <div className="dark-feature">
      <article className="card df-big">
        <Thumb c={big} ratio="16/9" sizes="(max-width: 760px) 100vw, 800px" />
        <CatLabel c={big} boxed />
        <h3 className="post-title t-xl">
          <Link href={big.href}>{big.title}</Link>
        </h3>
        {big.excerpt ? <p className="excerpt">{big.excerpt}</p> : null}
      </article>
      <div className="df-side">
        {rest.slice(0, 2).map((p) => (
          <article key={p.id} className="card">
            <Thumb c={p} />
            <CatLabel c={p} boxed />
            <h3 className="post-title t-md">
              <Link href={p.href}>{p.title}</Link>
            </h3>
          </article>
        ))}
      </div>
    </div>
  )
}

function SideColumn({ side }: { side: NonNullable<HomeSection['side']> }) {
  return (
    <aside className="home-side">
      <BlockHead title={side.title} />
      {side.layout === 'small-grid' ? (
        <div className="grid cols-2 small-grid">
          {side.posts.map((p) => (
            <article key={p.id} className="card">
              <Thumb c={p} ratio="3/2" />
              <h4 className="post-title t-xs">
                <Link href={p.href}>{p.title}</Link>
              </h4>
            </article>
          ))}
        </div>
      ) : (
        <div className="small-list">
          {side.posts.map((p) => (
            <SmallCard key={p.id} c={p} />
          ))}
        </div>
      )}
    </aside>
  )
}

function Section({ s }: { s: HomeSection }) {
  const dark = s.layout === 'dark-feature' || s.layout === 'dark-slider'
  let body = null
  switch (s.layout) {
    case 'overlay':
      body = (
        <div className="grid cols-3 overlay-grid">
          {s.posts.map((p) => (
            <OverlayCard key={p.id} c={p} />
          ))}
        </div>
      )
      break
    case 'dark-feature':
      body = <DarkFeature posts={s.posts} />
      break
    case 'slider':
    case 'dark-slider':
      body = (
        <Slider count={s.posts.length}>
          {s.posts.map((p) => (
            <div key={p.id} className="slide">
              <GridCard c={p} showCat excerpt titleSize="md" />
            </div>
          ))}
        </Slider>
      )
      break
    case 'list':
      body = (
        <div className="list">
          {s.posts.map((p) => (
            <ListCard key={p.id} c={p} />
          ))}
        </div>
      )
      break
    case 'label-grid':
      body = <Grid posts={s.posts} showCat />
      break
    default:
      body = <Grid posts={s.posts} cols={s.side ? 3 : 3} />
  }
  const main = (
    <div className="home-main">
      <BlockHead title={s.title} more={s.viewMore || undefined} />
      {body}
    </div>
  )
  return (
    <section className={`home-section${dark ? ' s-dark' : ''} layout-${s.layout}`}>
      <div className={`wrap${s.side ? ' with-side' : ''}`}>
        {main}
        {s.side ? <SideColumn side={s.side} /> : null}
      </div>
    </section>
  )
}

export function HomeView({ d }: { d: HomeData }) {
  return (
    <>
      <section className="home-top">
        <div className="wrap with-side">
          <div className="home-main">
            {d.flipbook ? (
              <div className="flipbook">
                <iframe title="She & Success Business Magazine" src={d.flipbook.replace(/&amp;/g, '&')} allow="clipboard-write; autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="eager" />
              </div>
            ) : null}
          </div>
          <aside className="home-side">
            <BlockHead title={d.editorPicks.title} />
            <ol className="picks">
              {d.editorPicks.posts.map((p, i) => (
                <li key={p.id}>
                  <Thumb c={p} ratio="3/2" eager />
                  <div className="pick-row">
                    <span className="pick-num">{i + 1}</span>
                    <div>
                      <h3 className="post-title t-xs">
                        <Link href={p.href}>{p.title}</Link>
                      </h3>
                      <div className="post-meta">
                        <time dateTime={p.iso}>{p.date}</time>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      {d.brandLogos.length ? (
        <section className="brand-logos">
          <div className="wrap brand-row">
            {d.brandLogos.map((l) => (
              <a key={l.img.src} href={l.href || '#'} className="brand-logo" {...(/^https?:/.test(l.href) ? { target: '_blank', rel: 'noopener' } : {})}>
                <img src={l.img.src} alt={l.img.alt} loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {d.award ? (
        <section className="award-band">
          <div className="wrap award-in">
            <div className="award-text">
              <p className="kicker kicker-lines">{d.award.kicker}</p>
              <h2>{d.award.title}</h2>
              <p>{d.award.text}</p>
              {d.award.buttonHref ? (
                <a className="btn-gold" href={d.award.buttonHref} target="_blank" rel="noopener">
                  {d.award.buttonLabel}
                </a>
              ) : (
                <span className="btn-gold">{d.award.buttonLabel}</span>
              )}
            </div>
            {d.award.img ? <img className="award-img" src={d.award.img.src} alt={d.award.img.alt} loading="lazy" /> : null}
          </div>
        </section>
      ) : null}

      {d.sections.map((s, i) => (
        <Section key={i} s={s} />
      ))}
    </>
  )
}
