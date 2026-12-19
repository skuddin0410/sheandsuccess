import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

import type { DirectoryData, PageBlock } from '@sheandsuccess/shared'
import { GridCard } from './Cards'
import { FilloutEmbed, SubscribeForm } from './Client'
import { Icon } from './Icons'
import { Social } from './Site'

/** "**bold**" inside a line → <strong>; single line breaks kept. */
export function Inline({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 ? <br /> : null}
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>))}
        </Fragment>
      ))}
    </>
  )
}

/** Paragraphs; a paragraph starting with "## " is a sub-heading. */
export function Paras({ list }: { list: string[] }) {
  return (
    <>
      {list.map((p, i) =>
        p.startsWith('## ') ? (
          <h2 key={i} className="section-title">
            {p.slice(3)}
          </h2>
        ) : (
          <p key={i}>
            <Inline text={p} />
          </p>
        ),
      )}
    </>
  )
}

const Kicker = ({ text, center = false }: { text: string; center?: boolean }) => (text ? <p className={`kicker kicker-lines${center ? ' center' : ''}`}>{text}</p> : null)

function Band({ bg, children, className = '' }: { bg: string; children: ReactNode; className?: string }) {
  return (
    <section className={`band band-${bg} ${className}`}>
      <div className="wrap band-in">{children}</div>
    </section>
  )
}

function Block({ b }: { b: PageBlock }) {
  switch (b.type) {
    case 'textImage':
      return (
        <Band bg={b.background} className={`two-col img-${b.imageSide}`}>
          <div className="col-text">
            <Kicker text={b.kicker} />
            {b.title ? <h2 className="section-title">{b.title}</h2> : null}
            <div className="prose">
              <Paras list={b.paragraphs} />
            </div>
          </div>
          <div className={`col-media${b.images.length > 1 ? ' stacked' : ''}`}>
            {b.images.map((im) => (
              <img key={im.src} src={im.src} alt={im.alt} loading="lazy" />
            ))}
          </div>
        </Band>
      )
    case 'iconList':
      return (
        <Band bg={b.background} className={`two-col img-${b.imageSide} icon-list-band`}>
          <div className="col-text">
            <Kicker text={b.kicker} />
            {b.title ? <h2 className="section-title">{b.title}</h2> : null}
            <ul className="icon-list">
              {b.items.map((it, i) => (
                <li key={i}>
                  <span className="icon-circle">
                    <Icon name={it.icon} size={26} />
                  </span>
                  <div>
                    {it.title ? <h3>{it.title}</h3> : null}
                    <p>
                      <Inline text={it.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {b.after.length ? (
              <div className="prose">
                <Paras list={b.after} />
              </div>
            ) : null}
          </div>
          <div className="col-media">{b.img ? <img src={b.img.src} alt={b.img.alt} loading="lazy" /> : null}</div>
        </Band>
      )
    case 'heading':
      return (
        <Band bg={b.background} className="center-head">
          <Kicker text={b.kicker} center />
          <h2 className="section-title">{b.title}</h2>
        </Band>
      )
    case 'embed':
      return (
        <Band bg={b.background} className="embed-band">
          <div className="embed-frame">
            <iframe title={b.label || 'Embedded content'} src={b.url} allow="clipboard-write; autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
          </div>
        </Band>
      )
    case 'team':
      return (
        <Band bg="white" className="team-band center-head">
          <Kicker text={b.kicker} center />
          <h2 className="section-title">{b.title}</h2>
          <div className="team-grid">
            {b.people.map((p) => (
              <figure key={p.name}>
                {p.img ? <img src={p.img.src} alt={p.name} loading="lazy" /> : null}
                <figcaption>
                  <strong>{p.name}</strong>
                  <span>{p.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Band>
      )
    case 'postGrid':
      return (
        <Band bg={b.background} className="center-head">
          <Kicker text={b.kicker} center />
          {b.title ? <h2 className="section-title">{b.title}</h2> : null}
          <div className="grid cols-3">
            {b.posts.map((p) => (
              <GridCard key={p.id} c={p} showCat />
            ))}
          </div>
          {b.buttonHref ? (
            <Link href={b.buttonHref} className="btn-gold">
              {b.buttonLabel || 'Explore More'}
            </Link>
          ) : null}
        </Band>
      )
    case 'videoGrid':
      return (
        <Band bg={b.background} className="center-head">
          <Kicker text={b.kicker} center />
          {b.title ? <h2 className="section-title">{b.title}</h2> : null}
          <div className="grid cols-3 video-grid">
            {b.videos.map((v) => (
              <a key={v.id} className="video-card" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" aria-label={v.title || 'Watch on YouTube'}>
                <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={v.title || ''} loading="lazy" />
                <span className="play">
                  <Icon name="play" size={28} />
                </span>
              </a>
            ))}
          </div>
          {b.buttonHref ? (
            <a href={b.buttonHref} className="btn-gold" target={/^https?:/.test(b.buttonHref) ? '_blank' : undefined} rel="noopener">
              {b.buttonLabel || 'Explore More'}
            </a>
          ) : null}
        </Band>
      )
    case 'subscribe':
      return (
        <section className="subscribe-hero" style={b.img ? { backgroundImage: `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.35)), url("${b.img.src}")` } : undefined}>
          <div className="wrap">
            <div className="subscribe-box">
              {b.kicker ? <p className="sub-kicker">{b.kicker}</p> : null}
              <h1>{b.title}</h1>
              <SubscribeForm />
              <div className="sub-text">
                <Paras list={b.paragraphs} />
              </div>
            </div>
          </div>
        </section>
      )
    case 'contact':
      return (
        <>
          <Band bg="white" className="contact-cards">
            <div className="contact-card">
              <Icon name="location" size={34} />
              <h3>Location</h3>
              <p>{b.address}</p>
            </div>
            <div className="contact-card">
              <Icon name="mail" size={34} />
              <h3>Email &amp; Phone</h3>
              <p>
                {b.emails.map((e) => (
                  <Fragment key={e}>
                    <a href={`mailto:${e}`}>{e}</a>
                    <br />
                  </Fragment>
                ))}
                <br />
                {b.phones}
              </p>
            </div>
            <div className="contact-card">
              <Icon name="share" size={34} />
              <h3>Let&rsquo;s Socialize</h3>
              <p>Follow Us</p>
              <Social s={b.social} />
            </div>
          </Band>
          {b.formUrl ? (
            <Band bg="light" className="contact-form">
              <FilloutEmbed url={b.formUrl} />
            </Band>
          ) : null}
        </>
      )
  }
}

export function PageBlocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <Block key={i} b={b} />
      ))}
    </>
  )
}

/** Resources (province) and Partners pages: one bordered card per organisation. */
export function DirectoryView({ d }: { d: DirectoryData }) {
  return (
    <section className="directory">
      <div className="wrap narrow">
        <h1 className="sr-only">{d.page.title}</h1>
        {d.page.intro ? <p className="dir-intro">{d.page.intro}</p> : null}
        {d.items.map((it) => (
          <article key={it.name} className="dir-card">
            <div className="dir-logo">{it.logo ? <img src={it.logo.src} alt={it.name} loading="lazy" /> : null}</div>
            <div className="dir-body">
              <h2>{it.name}</h2>
              {it.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {it.url ? (
                <a className="btn-gold" href={it.url} target="_blank" rel="noopener">
                  {it.button}
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
