import type { Metadata } from 'next'

import { getChrome, getJudging } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { Btn, CardGrid, GoldHero, NominateBtn, Pic } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getJudging()
  return meta(d.seo, '/judging-panel', { title: 'Judging Panel | She & Success Business Awards' })
}

export default async function Judging() {
  const [d, chrome] = await Promise.all([getJudging(), getChrome()])
  const s = chrome.status
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <GoldHero heading={d.hero.heading} text={d.hero.text} />

      <section className="bg-white" aria-labelledby="intro-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <div className="tagline">{d.intro.tagline}</div>
              <h2 id="intro-title" className="mb-24">{d.intro.heading}</h2>
              <p className="text-md">{d.intro.text}</p>
              <div className="btns"><Btn link={d.intro.button} /></div>
            </div>
            <Pic img={d.intro.image} w={600} h={600} className="r-1-1" eager />
          </div>
        </div></div></div>
      </section>

      <section className="bg-beige" aria-labelledby="std-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{d.standards.tagline}</div>
            <h2 id="std-title" className="mb-24">{d.standards.heading}</h2>
            <p className="text-md">{d.standards.text}</p>
          </div>
          <CardGrid items={d.standards.items} />
          <div className="btns center mt-80"><NominateBtn status={s} secondary /></div>
        </div></div></div>
      </section>

      <section className="bg-grey" aria-labelledby="panel-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head-left">
            <div className="tagline">{d.panel.tagline}</div>
            <h2 id="panel-title" className="mb-24">{d.panel.heading}</h2>
            <p className="text-md">{d.panel.text}</p>
          </div>
          <ul className="judges">
            {d.judges.map((j, i) => (
              <li key={i}>
                <Pic img={j.photo} w={400} h={400} alt={j.name} small />
                <div className="judge-name">{j.name}</div>
                <div className="judge-role">{j.role}</div>
                <p>{j.bio}</p>
              </li>
            ))}
          </ul>
          {d.panel.joinHeading ? (
            <div className="card mt-80" style={sx('display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:center;padding:32px')}>
              <div><h3 className="h4 mb-8">{d.panel.joinHeading}</h3><p>{d.panel.joinText}</p></div>
              <Btn link={d.panel.joinButton} />
            </div>
          ) : null}
        </div></div></div>
      </section>

      <section className="bg-grey" aria-labelledby="cta-title" style={sx('border-top:1px solid var(--line)')}>
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm center">
            <h2 id="cta-title" className="mb-24">{d.cta.heading}</h2>
            <p className="text-md">{d.cta.text}</p>
            <div className="btns center">
              <NominateBtn status={s} />
              <Btn link={{ label: 'Sponsor', href: '/sponsors-partners' }} />
            </div>
          </div>
        </div></div></div>
      </section>
    </main>
  )
}
