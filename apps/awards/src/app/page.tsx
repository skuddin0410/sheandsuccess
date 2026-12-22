import type { Metadata } from 'next'

import { getChrome, getHome } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { A, Btn, CardGrid, FaqSection, Lines, NominateBtn, Pic, StackCards, StepIcon, Timeline } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const h = await getHome()
  return meta(h.seo, '/', { title: 'She & Success Awards | Celebrating Canadian Women Leaders', image: h.hero.image?.src })
}

export default async function Home() {
  const [h, chrome] = await Promise.all([getHome(), getChrome()])
  const s = chrome.status
  const cards = h.categoryCards

  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <header className="bg-white split hero" aria-labelledby="hero-title">
        <div className="split-text">
          <h1 id="hero-title" className="mb-24">
            {h.hero.heading}
          </h1>
          <p className="text-md">{h.hero.text}</p>
          <div className="btns">
            <NominateBtn status={s} />
            <Btn link={h.hero.button} />
          </div>
        </div>
        <Pic img={h.hero.image} w={1000} h={667} className="hero-img" eager />
      </header>

      <section className="bg-white" aria-labelledby="moment-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <Pic img={h.moment.image} w={800} h={800} className="r-1-1" eager />
            <div>
              <div className="tagline">{h.moment.tagline}</div>
              <h2 id="moment-title" className="mb-24">{h.moment.heading}</h2>
              <p className="text-md mb-32">{h.moment.text}</p>
              <div style={sx('display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:8px 0')}>
                {(h.moment.stats || []).map((st, i) => (
                  <div key={i}>
                    <div className="text-lg-num mb-8">{st.value}</div>
                    <p>{st.label}</p>
                  </div>
                ))}
              </div>
              <div className="btns">
                <NominateBtn status={s} secondary />
              </div>
            </div>
          </div>
        </div></div></div>
      </section>

      <section className="bg-beige" aria-labelledby="powered-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head-left"><h2 id="powered-title">{h.powered.heading}</h2></div>
          <div className="grid-3">
            {(h.powered.issues || []).map((m, i) => (
              <A key={i} href={m.href} newTab aria-label={`${m.label} (opens the magazine on read.canadiansme.ca)`}>
                <Pic img={m.image} w={400} h={480} className="r-10-12" />
              </A>
            ))}
          </div>
        </div></div></div>
      </section>

      <section className="bg-white split" aria-labelledby="origin-title">
        <div className="split-text">
          <div className="tagline">{h.origin.tagline}</div>
          <h2 id="origin-title" className="mb-24">{h.origin.heading}</h2>
          <p className="text-md mb-32">{h.origin.text}</p>
          <div className="btns"><Btn link={h.origin.button} /></div>
        </div>
        <div className="split-img"><Pic img={h.origin.image} w={800} h={800} /></div>
      </section>

      <section className="bg-beige" aria-label="How it works" style={sx('padding-bottom:64px')}>
        <StackCards steps={h.process} status={s} />
      </section>

      <section className="bg-white split" aria-labelledby="impact-title">
        <div className="split-text">
          <div className="tagline">{h.impact.tagline}</div>
          <h2 id="impact-title" className="mb-24">{h.impact.heading}</h2>
          <p className="text-md">{h.impact.text}</p>
          <div className="btns"><Btn link={h.impact.button} /></div>
        </div>
        <div className="split-img"><Pic img={h.impact.image} w={800} h={800} /></div>
      </section>

      <section className="bg-beige" aria-labelledby="pillars-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{h.pillars.tagline}</div>
            <h2 id="pillars-title" className="mb-24">{h.pillars.heading}</h2>
            <p className="text-md">{h.pillars.text}</p>
          </div>
          <CardGrid items={h.pillars.items} />
          <div className="btns center mt-80"><Btn link={h.pillars.button} /></div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="timeline-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm mb-80">
            <div className="tagline">{h.timeline.tagline}</div>
            <h2 id="timeline-title" className="mb-24">{h.timeline.heading}</h2>
            <p className="text-md">{h.timeline.text}</p>
            <div className="btns"><Btn link={h.timeline.button} /></div>
          </div>
          <Timeline items={chrome.timeline} />
        </div></div></div>
      </section>

      <section className="bg-grey" aria-labelledby="cats-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{h.categories.tagline}</div>
            <h2 id="cats-title" className="mb-24">{h.categories.heading}</h2>
            <p className="text-md">{h.categories.text}</p>
          </div>
          <div className="cat-preview">
            {cards.map((c) =>
              c.home.featured ? (
                <div key={c.anchor} className="cat-card cat-feature">
                  <Pic img={c.image} w={622} h={466} className="r-4-3" />
                  <div className="card-body-lg">
                    <div className="tagline-sm">{c.home.eyebrow}</div>
                    <h3><Lines text={c.home.title || c.name} /></h3>
                    <p>{c.home.text || c.tagline}</p>
                    <div className="btns"><A className="btn btn-2" href={`/categories#${c.anchor}`}>Apply Now</A></div>
                  </div>
                </div>
              ) : (
                <div key={c.anchor} className="cat-card">
                  <Pic img={c.image} w={600} h={338} className="r-16-9" small />
                  <div className="card-body">
                    <div className="tagline-sm">{c.home.eyebrow}</div>
                    <h3><Lines text={c.home.title || c.name} /></h3>
                    <p>{c.home.text || c.tagline}</p>
                    <A className="btn btn-xs" href={`/categories#${c.anchor}`}>Apply Now</A>
                  </div>
                </div>
              ),
            )}
          </div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-label="Three steps to recognition">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <Pic img={h.steps.image} w={600} h={600} className="r-1-1" />
            <div className="icon-list">
              {(h.steps.items || []).map((it, i) => (
                <div key={i} className="icon-row">
                  <StepIcon icon={it.icon} />
                  <div><h3>{it.title}</h3><p>{it.text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="cta-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm center">
            <h2 id="cta-title" className="h1 mb-24">{h.cta.heading}</h2>
            <p className="text-md">{s === 'open' ? h.cta.textOpen : h.cta.textClosed}</p>
            <div className="btns center">
              <NominateBtn status={s} />
              <Btn link={h.cta.button} />
            </div>
          </div>
        </div></div></div>
      </section>

      <FaqSection head={h.faq} faqs={h.faqs} moreH3Class="h4 mb-16" />
    </main>
  )
}

