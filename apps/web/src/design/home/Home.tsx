'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import type { Boot } from '../types'
import { Arr } from './Arr'
import { BriefingForm, type FormVals } from './BriefingForm'
import { PROMPTS } from './editorial'
import { homeStories, TOPICS, type Story } from './pick'
import { track } from './track'

/**
 * The homepage, in the ten sections of Kripa's "Website review & placement guide" (31 Dec 2026):
 * opening, this week, interviews, tools & guides, topics, monthly profile, podcast, issues, community, briefing.
 * Which stories appear, and their short headlines: ./pick.ts and ./editorial.ts.
 */
type Calc = {
  title: string
  body: React.ReactNode
  label: string
  main: string
  rows: { k: string; v: string }[]
  note: string
}
type Props = {
  boot: Boot
  cover: string
  form: FormVals
  tool: string
  onTool: (k: string) => void
  calc: Calc
  regions: { slug: string; name: string }[]
  region: string
  onRegion: (slug: string) => void
  onGuide: () => void
}

const Em = ({ t, em }: { t: string; em?: string }) => {
  const i = em ? t.indexOf(em) : -1
  if (!em) return <>{t}</>
  if (i < 0) return (<>{t} <em>{em}</em></>)
  return (<>{t.slice(0, i)}<em>{em}</em>{t.slice(i + em.length)}</>)
}
const Label = ({ s, name = false }: { s: Story; name?: boolean }) => (
  <span className="hm-k">
    {(name && s.name) || s.k}
    {s.mins ? ` · ${s.mins} min` : ''}
  </span>
)
const Photo = ({ s, className = '' }: { s: Story; className?: string }) => (
  <span className={`hm-ph ${className}`}>{s.img ? <img src={s.img} alt={s.alt} loading="lazy" style={{ objectPosition: s.pos }} /> : null}</span>
)
const Row = ({ s, name = false, head }: { s: Story; name?: boolean; head?: React.ReactNode }) => (
  <a className="hm-row" href={s.href}>
    <span>
      {head || <Label s={s} name={name} />}
      <span className="hm-t">{s.t}</span>
    </span>
    <Arr />
  </a>
)
const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="hm-more" href={href}>
    {children} <Arr />
  </a>
)
const Head = ({ k, more, children }: { k: string; more?: React.ReactNode; children: React.ReactNode }) => (
  <div className="hm-head">
    <div>
      <p className="hm-k">{k}</p>
      <h2 className="hm-h2">{children}</h2>
    </div>
    {more}
  </div>
)
/** "December 3, 2026" -> "Dec 3" */
const short = (d: string) => d.replace(/^([A-Z][a-z]{2})[a-z]* (\d+),.*$/, '$1 $2')
const monthShort = (m: string) => m.replace(/^(Sept)ember|^([A-Z][a-z]{2})[a-z]*/, (_, a, b) => a || b)

/* ---------- 01 Opening ---------- */
function Opening({ month, issueHref, s2, s3 }: { month: string; issueHref: string; s2?: Story; s3?: Story }) {
  const [n, setN] = useState(0)
  const extra = [s2, s3].filter((s): s is Story => !!s)
  const total = 1 + extra.length
  const go = (d: number) => setN((x) => (x + d + total) % total)
  const x0 = useRef<number | null>(null)
  const off = (i: number) => (n === i ? {} : { 'aria-hidden': true as const, inert: true })
  return (
    <section
      className="op"
      data-slide={n}
      data-screen-label="Opening"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = x0.current === null ? 0 : e.changedTouches[0].clientX - x0.current
        if (Math.abs(d) > 60) go(d < 0 ? 1 : -1)
        x0.current = null
      }}
    >
      <div className="op-stage">
        <div className={`op-s op-dark ${n === 0 ? 'on' : ''}`} role="group" aria-roledescription="slide" aria-label={`1 of ${total}`} {...off(0)}>
          <figure className="op-photo">
            <img src="/design/hero/mag-hero-photo-1.jpg" alt="The She & Success team celebrating with a framed copy of the first cover" width={1100} height={1222} fetchPriority="high" />
          </figure>
          <div className="op-in">
            <div className="op-copy">
              <p className="hm-k">Canada · Business &amp; leadership</p>
              <h1 className="op-h">
                You see the success. <em>We tell the story.</em>
              </h1>
              <p className="hm-body op-aud">A national magazine for founders, executives and women leading teams across Canada.</p>
              <a className="hm-btn" href={issueHref}>
                Read the {month} issue <Arr />
              </a>
            </div>
          </div>
        </div>
        {extra.map((s, i) => (
          <div key={s.slug} className={`op-s op-light ${n === i + 1 ? 'on' : ''}`} role="group" aria-roledescription="slide" aria-label={`${i + 2} of ${total}`} {...off(i + 1)}>
            <figure className="op-photo">
              <img src={s.img} alt={s.alt} loading="lazy" style={{ objectPosition: s.pos }} />
            </figure>
            <div className="op-in">
              <div className="op-copy">
                <p className="hm-k">{s.k}</p>
                <h2 className="op-h">
                  <Em t={s.t} em={s.em} />
                </h2>
                <p className="hm-body op-aud">{s.x}</p>
                <a className="hm-btn" href={s.href}>
                  Read the story <Arr />
                </a>
              </div>
            </div>
            {s.name ? <span className="op-name">{s.name}</span> : null}
          </div>
        ))}
        <div className="op-ctrl">
          <span aria-live="polite">
            <span className="sr">Slide </span>0{n + 1} / 0{total}
          </span>
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide">
            ←
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide">
            →
          </button>
        </div>
      </div>
      <nav className="op-paths" aria-label="Shortcuts">
        <div>
          <a href="/#interviews">
            <span>
              <i>Recent </i>interviews
            </span>
            <Arr />
          </a>
          <a href="/#tools">
            <span>
              <i>Free </i>calculators
            </span>
            <Arr />
          </a>
          <a href="/#provinces">
            <span>Local guides</span>
            <Arr />
          </a>
        </div>
      </nav>
    </section>
  )
}

/* ---------- 05 Topics ---------- */
function Topics({ topics, has, openTool }: { topics: Record<string, Story[]>; has: (s: string) => boolean; openTool: (k: string) => void }) {
  const [key, setKey] = useState<string>('finance')
  const [comm, setComm] = useState(false)
  const [copied, setCopied] = useState(false)
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({})
  const topic = TOPICS.find((t) => t.key === key) || TOPICS[0]
  const choose = (k: string) => {
    setKey(k)
    setComm(false)
    setCopied(false)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const i = TOPICS.findIndex((t) => t.key === key)
    const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? TOPICS.length - 1 : null
    if (j === null) return
    e.preventDefault()
    const k = TOPICS[(j + TOPICS.length) % TOPICS.length].key
    choose(k)
    tabs.current[k]?.focus()
  }
  const inComm = key === 'industry' && comm && topics.communities.length > 0
  const [lead, ...rest] = inComm ? topics.communities : topics[key] || []
  const pr = PROMPTS[key]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pr.text.replace(/[“”]/g, ''))
      setCopied(true)
      track('script_copy', { topic: key })
    } catch {}
  }
  return (
    <section className="hm-sec" id="topics" data-screen-label="Topics">
      <div className="hm-in">
        <Head k="Explore by topic" more={<More href="/latest/">All topics</More>}>
          At work &amp; <em>in business</em>
        </Head>
        <label className="tp-menu">
          Topic
          <select value={key} onChange={(e) => choose(e.target.value)}>
            {TOPICS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <div className="tp-tabs" role="tablist" aria-label="Topics" onKeyDown={onKey}>
          {TOPICS.map((t) => (
            <button key={t.key} ref={(el) => { tabs.current[t.key] = el }} type="button" role="tab" id={`tp-${t.key}`} aria-controls="tp-panel" aria-selected={t.key === key} tabIndex={t.key === key ? 0 : -1} onClick={() => choose(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div id="tp-panel" role="tabpanel" aria-labelledby={`tp-${key}`}>
          {key === 'industry' ? (
            <div className="tp-filter" role="group" aria-label="Show">
              <button type="button" aria-pressed={!comm} onClick={() => setComm(false)}>
                Industry stories
              </button>
              <button type="button" aria-pressed={comm} onClick={() => setComm(true)}>
                Communities
              </button>
            </div>
          ) : null}
          <div className="hm-split">
            {lead ? <Lead s={lead} cta="Read the story" /> : null}
            <div className="hm-rows">
              {rest.map((s) => (
                <Row key={s.slug} s={s} />
              ))}
              <More href={inComm ? '/category/women-empowerment/' : topic.href}>{inComm ? 'All community profiles' : topic.all}</More>
            </div>
          </div>
          <div className="tp-work">
            <span className="hm-k">{pr.act === 'script' ? 'A client wants a discount' : 'Take it to work'}</span>
            <span className="hm-body">{pr.text}</span>
            {pr.act === 'script' ? (
              <button type="button" className="hm-more" onClick={copy} aria-live="polite">
                {copied ? 'Copied ✓' : pr.label} {copied ? null : <Arr />}
              </button>
            ) : pr.act === 'guide' ? (
              <More href="/#provinces">{pr.label}</More>
            ) : pr.act === 'story' ? (
              <More href={pr.slug && has(pr.slug) ? `/${pr.slug}/` : topic.href}>{pr.slug && has(pr.slug) ? pr.label : topic.all}</More>
            ) : (
              <button type="button" className="hm-more" onClick={() => openTool(pr.act)}>
                {pr.label} <Arr />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

const Lead = ({ s, cta }: { s: Story; cta: string }) => (
  <a className="hm-lead" href={s.href}>
    <Photo s={s} />
    <span>
      <Label s={s} />
      <span className="hm-t big">{s.t}</span>
      <span className="hm-body clamp">{s.x}</span>
      <span className="hm-more">
        {cta} <Arr />
      </span>
    </span>
  </a>
)

const TOOL_CARDS = [
  { k: 'gst', t: 'GST/HST', x: 'Add tax to an invoice' },
  { k: 'loan', t: 'Loan payment', x: 'Estimate my payment' },
  { k: 'be', t: 'Pricing & break-even', x: 'Find my break-even point' },
]

export default function Home(p: Props) {
  const st = useMemo(() => homeStories(p.boot), [p.boot])
  const issue = p.boot.issue
  const latest = (p.boot.issues || [])[0]
  const issueHref = latest?.slug ? `/magazine/${latest.slug}/` : '/magazine/'
  const month = issue?.month || latest?.month || ''
  const [iv, ...ivs] = st.interviews
  const [ep, ...eps] = st.episodes
  const pr = st.profile
  const [wk, ...wks] = st.week
  const openTool = (k: string) => {
    p.onTool(k)
    requestAnimationFrame(() => document.getElementById('tools')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }
  // Count opens of the interview links.
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current?.querySelector('#interviews')
    const f = (e: Event) => {
      const a = (e.target as HTMLElement).closest('a')
      if (a) track('interview_open', { link: a.getAttribute('href') || '' })
    }
    el?.addEventListener('click', f)
    return () => el?.removeEventListener('click', f)
  }, [])

  return (
    <div className="hm" ref={box}>
      <Opening month={month.split(' ')[0] || 'latest'} issueHref={issueHref} s2={st.slide2} s3={st.slide3} />

      <section className="hm-sec" id="this-week" data-screen-label="This week">
        <div className="hm-in">
          <Head k="Editor’s picks" more={<More href="/latest/">Latest stories</More>}>
            This week in <em>She &amp; Success</em>
          </Head>
          <div className="hm-split">
            {wk ? <Lead s={wk} cta="Read the story" /> : null}
            <div className="hm-rows">
              {wks.map((s) => (
                <Row key={s.slug} s={s} />
              ))}
            </div>
          </div>
          {st.news.length ? (
            <div className="hm-news">
              <span className="hm-k">Latest news</span>
              {st.news.map((s) => (
                <a key={s.slug} href={s.href}>
                  <span>{short(s.date)}</span> · {s.t}
                </a>
              ))}
              <More href="/category/latest-news/">All news</More>
            </div>
          ) : null}
        </div>
      </section>

      {iv ? (
        <section className="hm-sec hm-line" id="interviews" data-screen-label="Interviews">
          <div className="hm-in">
            <Head k="Recent interviews" more={<More href="/category/email-interview/">All interviews</More>}>
              In <em>conversation</em>
            </Head>
            <div className="iv">
              <a className="iv-lead" href={iv.href}>
                <Photo s={iv} />
                <span>
                  {iv.q ? (
                    <>
                      <span className="iv-mark" aria-hidden="true">
                        “
                      </span>
                      <q className="hm-t big">{iv.q}</q>
                    </>
                  ) : (
                    <span className="hm-t big">{iv.t}</span>
                  )}
                  <Label s={iv} name />
                  <span className="hm-more">
                    Read the interview <Arr />
                  </span>
                </span>
              </a>
              <div className="iv-side">
                {ivs.map((s) => (
                  <a key={s.slug} href={s.href}>
                    <Photo s={s} />
                    <span>
                      <Label s={s} name />
                      <span className="hm-t">{s.t}</span>
                      <span className="hm-more">
                        Read <Arr />
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="hm-sec hm-ink" id="tools" data-screen-label="Tools and guides">
        <div className="hm-in">
          <Head k="Free calculators & local guides" more={<More href="/tools/">All tools</More>}>
            What do you need <em>today?</em>
          </Head>
          <div className="tl-row">
            {TOOL_CARDS.map((t, i) => (
              <button
                key={t.k}
                type="button"
                className="tl-card"
                aria-expanded={p.tool === t.k}
                aria-controls="tl-panel"
                onClick={() => {
                  p.onTool(p.tool === t.k ? '' : t.k)
                  if (p.tool !== t.k) track('calculator_start', { tool: t.k })
                }}
              >
                <span className="tl-n">0{i + 1}</span>
                <span className="hm-t big">{t.t}</span>
                <span className="hm-more">
                  {p.tool === t.k ? 'Close' : t.x} {p.tool === t.k ? '×' : <Arr />}
                </span>
              </button>
            ))}
          </div>
          <div id="tl-panel" hidden={!p.tool}>
            {p.tool ? (
              <div className="tl-panel" role="region" aria-label={p.calc.title}>
                <h3>{p.calc.title}</h3>
                <div className="tl-form">{p.calc.body}</div>
                <div className="tl-res" aria-live="polite">
                  <span className="hm-k">{p.calc.label}</span>
                  <strong>{p.calc.main}</strong>
                  {p.calc.rows.map((r) => (
                    <span key={r.k} className="tl-r">
                      <span>{r.k}</span>
                      <b>{r.v}</b>
                    </span>
                  ))}
                  <p>{p.calc.note}</p>
                </div>
                <p className="tl-note">
                  Rates current as of December 2026. Results are estimates for planning only and do not cover every exemption, rebate or fee. They are not tax, legal or financial advice. Confirm rates with the Canada Revenue Agency or your provincial tax authority. <a href="/tools/">Full disclaimer</a>
                </p>
              </div>
            ) : null}
          </div>
          <form
            className="tl-guide"
            id="provinces"
            onSubmit={(e) => {
              e.preventDefault()
              p.onGuide()
            }}
          >
            <div>
              <p className="hm-k">Across Canada</p>
              <h3 className="hm-t big">Find support near you</h3>
              <a className="tl-all" href="/tools/#provinces">
                See all 13 local guides
              </a>
            </div>
            <label>
              <span>Province or territory</span>
              <select id="region" value={p.region} onChange={(e) => p.onRegion(e.target.value)} required>
                <option value="">Choose yours</option>
                {p.regions.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="hm-btn">
              Open guide <Arr />
            </button>
          </form>
        </div>
      </section>

      <Topics topics={st.topics} has={st.has} openTool={openTool} />

      {pr ? (
        <section className="hm-sec hm-sand" id="profile" data-screen-label="Monthly profile">
          <div className="hm-in pf">
            <div className={`pf-pics ${pr.ed?.inset ? 'two' : ''}`}>
              <a className="pf-work" href={pr.href} tabIndex={-1}>
                <img src={pr.ed?.work || pr.img} alt={pr.ed?.workAlt || pr.alt} loading="lazy" style={pr.ed?.work ? undefined : { objectPosition: pr.pos }} />
              </a>
              {pr.ed?.inset ? (
                <span className="pf-inset">
                  <img src={pr.ed.inset} alt={pr.ed.insetAlt || pr.name} loading="lazy" />
                </span>
              ) : null}
            </div>
            <div className="pf-copy">
              <p className="hm-k">Business Woman of the Month</p>
              <h2 className="hm-h2">
                <Em t={pr.t.replace(/^Business Woman of the Month\s*:?\s*/i, '')} em={pr.em} />
              </h2>
              {pr.name ? (
                <p className="pf-who">
                  {pr.name}
                  {pr.ed?.city ? ` · ${pr.ed.city}` : ''}
                </p>
              ) : null}
              <p className="hm-body clamp">{pr.x}</p>
              <div className="pf-act">
                <a className="hm-btn" href={pr.href}>
                  Read her story <Arr />
                </a>
                <More href="/contact-us/?topic=nominate">Nominate someone</More>
              </div>
              <p className="pf-foot">
                <span>{pr.date.replace(/ \d+,/, '')}</span> <More href="/category/business-woman-of-the-month/">Past honourees</More>
                {pr.ed?.credit ? <small>Photography: {pr.ed.credit}</small> : null}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {ep ? (
        <section className="hm-sec hm-ink" id="podcast" data-screen-label="Podcast">
          <div className="hm-in">
            <Head k="She & Success podcast" more={<More href="/podcast/">All episodes</More>}>
              Listen <em>in.</em>
            </Head>
            <div className="hm-split">
              <div className="hm-lead">
                <Photo s={ep} />
                <span>
                  <span className="hm-k">
                    {short(ep.date)}
                    {ep.name ? ` · ${ep.name}` : ''}
                  </span>
                  <span className="hm-t big">{ep.t}</span>
                  <span className="hm-body clamp">{ep.x}</span>
                  <a className="hm-btn light" href={ep.href}>
                    Open episode <Arr />
                  </a>
                </span>
              </div>
              <div className="hm-rows">
                {eps.map((s) => (
                  <Row key={s.slug} s={s} head={<span className="hm-k">{short(s.date)}{s.name ? ` · ${s.name}` : ''}</span>} />
                ))}
                <More href="/contact-us/?topic=podcast">Pitch a guest</More>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="hm-sec" id="issues" data-screen-label="Digital editions">
        <div className="hm-in ed">
          <a className="ed-cover" href={issueHref}>
            <img src={p.cover} alt={`She & Success, ${month} issue, front cover`} loading="lazy" />
          </a>
          <div className="ed-copy">
            <p className="hm-k">{month}</p>
            <h2 className="hm-h2">
              Inside the <em>latest issue.</em>
            </h2>
            <p className="hm-body">{month === 'December 2026' ? 'Meet the ten women on our December cover.' : 'Read every page online, free.'}</p>
            <a className="hm-btn" href={issueHref}>
              Read the issue <Arr />
            </a>
          </div>
          <div className="ed-prev">
            <p className="hm-k">Previous editions</p>
            <div>
              {(p.boot.previousIssues || []).map((i) => (
                <a key={i.slug} href={`/magazine/${i.slug}/`}>
                  <img src={i.cover} alt={`She & Success, ${i.month} issue`} loading="lazy" />
                  {monthShort(i.month)}
                </a>
              ))}
            </div>
            <More href="/magazine/">See every issue</More>
          </div>
        </div>
      </section>

      <section className="hm-sec hm-sand" id="community" data-screen-label="Community">
        <div className="hm-in cm">
          <div>
            <p className="hm-k">Community</p>
            <h2 className="hm-h2">
              Who should we <em>hear from next?</em>
            </h2>
            <p className="hm-body">Tell our editors about a woman changing the way her industry works.</p>
            <a className="hm-btn" href="/contact-us/?topic=story">
              Pitch a story <Arr />
            </a>
            <p className="cm-mail">
              Or write to the editors: <a href="mailto:info@sheandsuccess.ca">info@sheandsuccess.ca</a>
            </p>
          </div>
          <figure>
            <a href="/about-us/#gallery">
              <img src="/design/home/community-toronto.jpg" alt="A large crowd of women cheering together at a community gathering in Toronto" width={989} height={542} loading="lazy" />
            </a>
            <figcaption>Toronto, Ontario · From our community</figcaption>
          </figure>
        </div>
        <div className="cm-links">
          <div className="hm-in">
            <More href="https://sheandsuccessawards.ca/winners">Meet the 2026 winners</More>
            <More href="https://sheandsuccessfoundation.ca/">Visit the Foundation</More>
            <More href="/meet-the-founders/">Meet the founders</More>
          </div>
        </div>
      </section>

      <section className="br" id="newsletter" data-screen-label="Briefing">
        <img src="/design/home/briefing-envelope.jpg" alt="" width={986} height={797} loading="lazy" />
        <BriefingForm v={p.form} />
      </section>
    </div>
  )
}
