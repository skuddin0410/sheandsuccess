import type { Metadata } from 'next'

import { getChrome, getNominate } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { A, Btn, FaqSection, Pic, Star, Timeline } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getNominate()
  return meta(d.seo, '/nominate-now', { title: 'Nominate Now | She & Success Business Awards' })
}

export default async function Nominate() {
  const [d, chrome] = await Promise.all([getNominate(), getChrome()])
  const s = chrome.status
  const isOpen = s === 'open' && Boolean(chrome.formUrl)
  const msg = chrome.statusMessages[s] || {}
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <header className="bg-beige split hero" aria-labelledby="hero-title">
        <div className="split-text">
          <h1 id="hero-title" className="mb-24">{d.hero.heading}</h1>
          <p className="text-md">{d.hero.text}</p>
          <div className="card mt-32" style={sx('padding:20px 24px;background:#fff')}>
            <div className="tagline-sm" style={sx('margin-bottom:4px')}>Nomination status</div>
            <p style={sx('font:400 24px/1.4 var(--serif)')}>{msg.title}</p>
            <p className="text-sm" style={sx('margin-top:4px')}>{msg.text}</p>
          </div>
          <div className="btns">
            {isOpen ? (
              <a className="btn" href={chrome.formUrl} target="_blank" rel="noopener">
                Open the nomination form<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <a className="btn" href="#nl-email">{s === 'upcoming' ? 'Nominations Opening Soon' : 'Nominations Closed'}</a>
            )}
            <A className="btn btn-2" href="/about">Learn</A>
          </div>
        </div>
        <Pic img={d.hero.image} w={712} h={900} className="hero-img" eager />
      </header>

      <section className="bg-white" aria-labelledby="who-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <Star style={sx('width:48px;height:48px;margin-bottom:24px')} />
              <h2 id="who-title" className="mb-24">{d.who.heading}</h2>
              <p className="text-md">{d.who.text}</p>
              <div className="btns"><Btn link={d.who.button} /></div>
            </div>
            <Pic img={d.who.image} w={600} h={600} className="r-1-1" />
          </div>
        </div></div></div>
      </section>

      <section className="bg-beige" aria-labelledby="how-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <h2 id="how-title" className="sr-only">How nominations work</h2>
              <div className="icon-list">
                {(d.how.items || []).map((it, i) => (
                  <div key={i} className="icon-row">
                    <Star />
                    <div>
                      <h3>{it.title}</h3>
                      <p>{it.text}</p>
                      {it.link?.label ? <div className="mt-24"><A className="btn-link" href={it.link.href} newTab={it.link.newTab}>{it.link.label}</A></div> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Pic img={d.how.image} w={600} h={600} className="r-1-1" />
          </div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="timeline-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm mb-80">
            <div className="tagline">{d.timeline.tagline}</div>
            <h2 id="timeline-title" className="mb-24">{d.timeline.heading}</h2>
            <p className="text-md">{d.timeline.text}</p>
            <div className="btns"><Btn link={d.timeline.button} /></div>
          </div>
          <Timeline items={chrome.timeline} />
        </div></div></div>
      </section>

      <FaqSection head={d.faq} faqs={d.faqs} />

      <section className="bg-white" aria-labelledby="cta-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm center">
            <h2 id="cta-title" className="h1 mb-24">{d.cta.heading}</h2>
            <p className="text-md">{d.cta.text}</p>
            <div className="btns center">
              {isOpen ? (
                <a className="btn" href={chrome.formUrl} target="_blank" rel="noopener">Nominate Now</a>
              ) : (
                <a className="btn" href="#nl-email">Sign up for updates</a>
              )}
              <Btn link={d.cta.button} />
            </div>
          </div>
        </div></div></div>
      </section>
    </main>
  )
}
