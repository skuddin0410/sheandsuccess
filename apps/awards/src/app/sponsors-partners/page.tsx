import type { Package } from '@sheandsuccess/shared/awards'
import type { Metadata } from 'next'

import { getSponsorship } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { A, Btn, CardGrid, CtaSection, DECK, GoldHero, Md, Pic, Star } from '@/ui/bits'
import { PickPackage, SponsorForm } from '@/ui/forms'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getSponsorship()
  return meta(d.seo, '/sponsors-partners', { title: 'She & Success Awards — Sponsors & Partners Opportunities in Canada' })
}

function Pkg({ p, showName = true }: { p: Package; showName?: boolean }) {
  return (
    <article className="pkg">
      <div className="pkg-top">
        <div>
          {showName ? <div className="pkg-name">{p.heading}</div> : null}
          <p>{p.tagline}</p>
        </div>
        <div className="pkg-price">{p.price}</div>
      </div>
      <div className="pkg-line"></div>
      <p>Features:</p>
      <ul className="pkg-feats">
        {p.features.map((f, i) => (
          <li key={i}>{f}</li>
        ))}
      </ul>
      <PickPackage name={p.name} />
    </article>
  )
}

export default async function Sponsorship() {
  const d = await getSponsorship()
  const grid = d.list.filter((p) => p.placement === 'grid')
  const champions = d.list.filter((p) => p.placement === 'champion')
  const rows: Package[][] = []
  for (let i = 0; i < grid.length; i += 2) rows.push(grid.slice(i, i + 2))

  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <GoldHero heading={d.hero.heading} text={d.hero.text} />

      <section className="bg-white split" aria-label="Why sponsor">
        <div className="split-text">
          <div className="icon-list">
            {(d.reasons.items || []).map((r, i) => (
              <div key={i} className="icon-row">
                <Star style={sx('width:48px;height:48px;flex-shrink:0')} />
                <div><h3>{r.title}</h3><p>{r.text}</p></div>
              </div>
            ))}
          </div>
          <div className="btns"><Btn link={d.reasons.button} /></div>
        </div>
        <div className="split-img"><Pic img={d.reasons.image} w={712} h={720} eager /></div>
      </section>

      <section className="bg-beige" aria-labelledby="why-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{d.why.tagline}</div>
            <h2 id="why-title" className="mb-24">{d.why.heading}</h2>
            <p className="text-md">{d.why.text}</p>
          </div>
          <CardGrid items={d.why.items} />
          <div className="btns center mt-80"><Btn link={d.why.button} /></div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="pkg-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{d.packages.tagline}</div>
            <h2 id="pkg-title" className="mb-24">{d.packages.heading}</h2>
            <p className="text-md">{d.packages.text}</p>
          </div>
          {rows.map((row, i) => (
            <div key={i} className={'pkg-grid' + (i < rows.length - 1 ? ' mb-80' : '')}>
              {row.map((p) => <Pkg key={p.name} p={p} />)}
            </div>
          ))}
        </div></div></div>
      </section>

      {champions.length ? (
        <section className="bg-white" aria-labelledby="champ-title">
          <div className="pg"><div className="container" style={sx('padding:0 0 var(--sec-bot)')}>
            <div className="head" style={sx('margin-bottom:48px')}><h2 id="champ-title">{d.packages.championHeading}</h2></div>
            {champions.map((p) => (
              <div key={p.name} className="pkg-solo"><Pkg p={p} showName={false} /></div>
            ))}
          </div></div>
        </section>
      ) : null}

      <section id="inquiry" className="bg-beige" aria-labelledby="inq-title" style={sx('scroll-margin-top:99px')}>
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2" style={sx('align-items:start')}>
            <div>
              <div className="tagline">{d.inquiry.tagline}</div>
              <h2 id="inq-title" className="mb-24">{d.inquiry.heading}</h2>
              <p className="text-md mb-24">{d.inquiry.text}</p>
              <p><Md text={d.inquiry.phoneLine} /></p>
            </div>
            <SponsorForm packages={d.list.map((p) => p.name)} />
          </div>
        </div></div></div>
      </section>

      <CtaSection bg="bg-grey" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
        <A className="btn" href={DECK}>{d.cta.deckLabel || 'Download deck'}</A>
        <Btn link={d.cta.button} />
      </CtaSection>
    </main>
  )
}
