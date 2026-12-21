import type { Metadata } from 'next'

import { getCategories, getChrome } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { A, Btn, CtaSection, FaqSection, NominateBtn, Pic } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getCategories()
  return meta(d.seo, '/categories', { title: 'Award Categories | She & Success Business Awards' })
}

export default async function Categories() {
  const [d, chrome] = await Promise.all([getCategories(), getChrome()])
  const s = chrome.status
  const cardLabel = s === 'open' ? 'Nominate in this category' : s === 'upcoming' ? 'Nominations Opening Soon' : 'Nominations Closed'
  const pairs: (typeof d.categories)[] = []
  for (let i = 0; i < d.categories.length; i += 2) pairs.push(d.categories.slice(i, i + 2))

  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <section className="bg-beige" aria-labelledby="hero-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <div className="tagline">{d.hero.tagline}</div>
              <h1 id="hero-title" className="h2 mb-24">{d.hero.heading}</h1>
              <p className="text-md">{d.hero.text}</p>
              <div className="btns"><Btn link={d.hero.button} /></div>
            </div>
            <Pic img={d.hero.image} w={600} h={600} className="r-1-1" eager />
          </div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="list-title">
        <div className="pg"><div className="container" style={sx('padding:var(--sec-top) 0 48px')}>
          <div className="container-sm center">
            <h2 id="list-title" className="mb-24">{d.intro.heading}</h2>
            <p className="text-md">{d.intro.text}</p>
          </div>
        </div></div>
      </section>

      {pairs.map((pair, i) => (
        <section key={i} className={i % 2 ? 'bg-white' : 'bg-beige'} aria-label={pair.map((c) => c.name).join(' and ')}>
          <div className="pg"><div className="container"><div className="sec">
            <div className="cat-pair">
              {pair.map((c) => (
                <article key={c.anchor} className="cat-big" id={c.anchor} style={{ background: i % 2 ? '#F2F2F2' : '#ECDDD2' }}>
                  <Pic img={c.image} w={622} h={415} className="r-3-2" />
                  <div className="card-body-lg">
                    <h3>{c.name}</h3>
                    <p className="sub">{c.tagline}</p>
                    <p>{c.description}</p>
                    <div className="btns"><A className="btn btn-2" href="/nominate-now">{cardLabel}</A></div>
                  </div>
                </article>
              ))}
            </div>
          </div></div></div>
        </section>
      ))}

      <CtaSection bg="bg-grey" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
        <NominateBtn status={s} />
        <Btn link={d.cta.button} />
      </CtaSection>

      <FaqSection head={d.faq} faqs={d.faqs} bg="bg-white" grey />
    </main>
  )
}
