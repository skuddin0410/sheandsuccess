import type { ChromeData, Faq, FaqHead, Img, Link as L, NominationStatus, StoryStep, TimelineItem } from '@sheandsuccess/shared/awards'
import Link from 'next/link'
import { Fragment, type CSSProperties, type ReactNode } from 'react'

import { sx } from '@/lib/sx'

/* ------------------------------------------------------------------ nominations */

export const NOMINATE = '/nominate-now'
export const statusLabel = (s: NominationStatus) => (s === 'open' ? 'Nominate Now' : s === 'upcoming' ? 'Nominations Opening Soon' : 'Nominations Closed')

/* ------------------------------------------------------------------ links & text */

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href) || href.startsWith('#') || href.startsWith('/api/') || /\.(pdf|png|jpe?g)$/i.test(href)

/** A link: internal paths use Next's Link (instant page switches), everything else a plain <a>. */
export function A({ href = '#', newTab, className, style, children, download, ...rest }: { href?: string; newTab?: boolean; className?: string; style?: CSSProperties; children: ReactNode; download?: string; 'aria-label'?: string; 'aria-current'?: 'page' | undefined }) {
  const target = newTab ? { target: '_blank', rel: 'noopener' } : {}
  if (isExternal(href) || download) {
    return (
      <a href={href} className={className} style={style} download={download} {...target} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={className} style={style} {...target} {...rest}>
      {children}
    </Link>
  )
}

/** Button from a CMS link; nothing when it has no label. */
export function Btn({ link, secondary = true, className = '' }: { link?: L; secondary?: boolean; className?: string }) {
  if (!link?.label) return null
  return (
    <A href={link.href || '#'} newTab={link.newTab} className={`btn${secondary ? ' btn-2' : ''}${className ? ' ' + className : ''}`}>
      {link.label}
    </A>
  )
}

/** The automatic Nominate button (its words follow the nomination status). */
export function NominateBtn({ status, secondary = false, label }: { status: NominationStatus; secondary?: boolean; label?: string }) {
  return (
    <A href={NOMINATE} className={secondary ? 'btn btn-2' : 'btn'}>
      {label || statusLabel(status)}
    </A>
  )
}

/** Text with [label](href) links and line breaks. */
export function Md({ text }: { text?: string }) {
  if (!text) return null
  const out: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  const pushText = (t: string) =>
    t.split('\n').forEach((line, i) => {
      if (i) out.push(<br key={`b${k++}`} />)
      if (line) out.push(<Fragment key={`t${k++}`}>{line}</Fragment>)
    })
  while ((m = re.exec(text))) {
    pushText(text.slice(last, m.index))
    const href = m[2]
    const safe = /^(https?:|mailto:|tel:|\/|#)/.test(href) ? href : '#'
    out.push(
      <A key={`a${k++}`} href={safe} newTab={/^https?:/.test(safe)}>
        {m[1]}
      </A>,
    )
    last = m.index + m[0].length
  }
  pushText(text.slice(last))
  return <>{out}</>
}

/** Text with line breaks kept (\n -> <br>). */
export const Lines = ({ text }: { text?: string }) => <Md text={text} />

/* ------------------------------------------------------------------ pictures */

/** A CMS picture with the width/height the design gives that spot (keeps the layout stable while loading). */
export function Pic({ img, w, h, className, style, eager, small, alt }: { img?: Img | null; w: number; h: number; className?: string; style?: CSSProperties; eager?: boolean; small?: boolean; alt?: string }) {
  if (!img?.src) return null
  return (
    <img
      src={small ? img.sm : img.src}
      alt={alt ?? img.alt ?? ''}
      width={w}
      height={h}
      className={className}
      style={style}
      loading={eager ? undefined : 'lazy'}
      decoding={eager ? undefined : 'async'}
      {...(eager ? { fetchPriority: 'high' as const } : {})}
    />
  )
}

/* ------------------------------------------------------------------ icons */

export const Star = ({ style }: { style?: CSSProperties }) => (
  <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M24 4l5.6 12.9L44 18.2 33 27.6l3.4 14.4L24 34.3 11.6 42 15 27.6 4 18.2l14.4-1.3z" />
  </svg>
)

export const StepIcon = ({ icon }: { icon?: string }) => {
  if (icon === 'arrow')
    return (
      <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
        <path d="M4 22.5h20.5l-5-5 2.1-2.1L30.2 24l-8.6 8.6-2.1-2.1 5-5H4z" />
        <circle cx="39" cy="24" r="5" />
      </svg>
    )
  if (icon === 'document')
    return (
      <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
        <path d="M9 6h22l8 8v28H9zm3 3v30h24V15.2L29.8 9zm4 11h16v3H16zm0 7h16v3H16zm0 7h10v3H16z" />
      </svg>
    )
  if (icon === 'star') return <Star />
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      <circle cx="24" cy="9" r="4" />
      <path d="M19 16h10l3 14h-4v14h-8V30h-4z" />
    </svg>
  )
}

export const MailIcon = ({ style }: { style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4.2-8 5-8-5V6l8 5 8-5Z" />
  </svg>
)
export const PhoneIcon = ({ style }: { style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" />
  </svg>
)
export const PinIcon = ({ style }: { style?: CSSProperties }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={style}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
  </svg>
)

const Plus = () => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path d="M17 15h8v2h-8v8h-2v-8H7v-2h8V7h2z" />
  </svg>
)

/* ------------------------------------------------------------------ sections */

/** Two columns of questions (first half left), as on every FAQ section of the site. */
export function FaqColumns({ faqs, grey }: { faqs: Faq[]; grey?: boolean }) {
  const half = Math.ceil(faqs.length / 2)
  const col = (list: Faq[]) => (
    <div className="faq-col">
      {list.map((f, i) => (
        <details key={i} className="faq" style={grey ? sx('background:#F2F2F2') : undefined}>
          <summary>
            {f.q}
            <Plus />
          </summary>
          <div className="faq-a">
            <p>{f.a}</p>
            {f.link?.href ? (
              <p className="mt-24">
                <A className="btn-link" href={f.link.href}>
                  {f.link.label}
                </A>
              </p>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  )
  return (
    <div className="faq-grid">
      {col(faqs.slice(0, half))}
      {col(faqs.slice(half))}
    </div>
  )
}

/** FAQ section: heading, two columns of questions, "more questions" with a Contact button. */
export function FaqSection({ head, faqs, bg = 'bg-grey', grey, moreH3Class }: { head: FaqHead; faqs: Faq[]; bg?: string; grey?: boolean; moreH3Class?: string }) {
  return (
    <section className={bg} aria-labelledby="faq-title">
      <div className="pg">
        <div className="container">
          <div className="sec">
            <div className="head">
              <h2 id="faq-title" className="mb-24">
                {head.heading}
              </h2>
              <p className="text-md">{head.text}</p>
            </div>
            <FaqColumns faqs={faqs} grey={grey} />
            <div className="center mt-80" style={sx('max-width:560px;margin-left:auto;margin-right:auto')}>
              <h3 className={moreH3Class || 'mb-16'} style={moreH3Class ? sx('font-size:32px;line-height:1.3') : undefined}>
                {head.moreHeading}
              </h3>
              <p className="text-md">{head.moreText}</p>
              <div className="btns center">
                <A className="btn btn-2" href="/contact">
                  Contact
                </A>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The timeline with the line that fills as you scroll. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="tl">
      <div className="tl-rail" aria-hidden="true">
        <div className="tl-fill"></div>
      </div>
      <ol className="tl-items" style={sx('list-style:none;margin:0;padding:0')}>
        {items.map((t, i) => (
          <li key={i} className="tl-item">
            <h3>{t.month}</h3>
            <h4>{t.title}</h4>
            <p>{t.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Sticky "01 / 02 / 03" cards. */
export function StackCards({ steps, status, grey }: { steps: StoryStep[]; status: NominationStatus; grey?: boolean }) {
  return (
    <>
      {steps.map((s, i) => (
        <div key={i} className="stack-card" style={{ top: 99 + i * 64, ...(i === 0 && !grey ? { marginBottom: 0 } : {}), ...(grey ? { background: 'var(--grey)' } : {}) }}>
          <div className="pg">
            <div className="container">
              <div className="stack-tab">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>{s.tab}</span>
              </div>
              <div className="stack-body grid-2">
                <div>
                  <div className="tagline">{s.tagline}</div>
                  <h2 className="mb-24">{s.heading}</h2>
                  <p className="text-md">{s.text}</p>
                  {s.buttonKind === 'nominate' ? (
                    <div className="btns">
                      <NominateBtn status={status} secondary />
                    </div>
                  ) : s.buttonKind === 'link' && s.button?.label ? (
                    <div className="btns">
                      <Btn link={s.button} />
                    </div>
                  ) : null}
                </div>
                <Pic img={s.image} w={600} h={540} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

/** Gold band at the top of inner pages. */
export function GoldHero({ heading, text }: { heading?: string; text?: string }) {
  return (
    <header className="hero-gold" aria-labelledby="hero-title">
      <div className="pg">
        <div className="container">
          <div className="sec">
            <div className="grid-2" style={sx('align-items:start')}>
              <h1 id="hero-title">{heading}</h1>
              <p className="text-md">{text}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

/** Centered closing section ("Ready to nominate?"). */
export function CtaSection({ bg, line1, line2, text, children, style }: { bg: string; line1?: string; line2?: string; text?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section className={bg} aria-labelledby="cta-title" style={style}>
      <div className="pg">
        <div className="container">
          <div className="sec">
            <div className="container-sm center">
              {line2 ? (
                <>
                  <h2 id="cta-title" className="h1">
                    {line1}
                  </h2>
                  <h2 className="h1 mb-24">{line2}</h2>
                </>
              ) : (
                <h2 id="cta-title" className="h1 mb-24">
                  {line1}
                </h2>
              )}
              <p className="text-md">{text}</p>
              <div className="btns center">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Three cards with picture, title, text (pillars, principles, standards). */
export function CardGrid({ items }: { items?: { image?: Img | null; title?: string; text?: string }[] }) {
  return (
    <div className="grid-3 center">
      {(items || []).map((c, i) => (
        <div key={i}>
          <Pic img={c.image} w={600} h={338} className="r-16-9 mb-32" />
          <h3 className="mb-24">{c.title}</h3>
          <p>{c.text}</p>
        </div>
      ))}
    </div>
  )
}

/** Where the sponsorship deck downloads from (a stable address that redirects to the current PDF). */
export const DECK = '/sponsorship-deck'

export type Chrome = ChromeData
