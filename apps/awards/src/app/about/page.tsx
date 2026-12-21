import type { Metadata } from 'next'

import { getAbout, getChrome } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { Btn, CardGrid, CtaSection, NominateBtn, Pic, StackCards, Star } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getAbout()
  return meta(d.seo, '/about', { title: 'About She & Success Awards | Celebrating Women Leaders in Canada' })
}

export default async function About() {
  const [d, chrome] = await Promise.all([getAbout(), getChrome()])
  const s = chrome.status
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <section className="bg-beige" aria-labelledby="about-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <div className="tagline">{d.hero.tagline}</div>
              <h1 id="about-title" className="h2 mb-24">{d.hero.heading}</h1>
              <p className="text-md">{d.hero.text}</p>
              <div className="btns"><Btn link={d.hero.button} /></div>
            </div>
            <Pic img={d.hero.image} w={600} h={600} className="r-1-1" eager />
          </div>
        </div></div></div>
      </section>

      <section className="bg-grey" aria-labelledby="team-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{d.team.tagline}</div>
            <h2 id="team-title" className="mb-24">{d.team.heading}</h2>
            <p className="text-md">{d.team.text}</p>
          </div>
          <div className="grid-3 center">
            {d.people.map((p, i) => (
              <div key={i}>
                <Pic img={p.photo} w={400} h={400} className="r-1-1 mb-24 team-photo" alt={p.name} small />
                <div className="team-name">{p.name}</div>
                <div className="team-role">{p.role}</div>
                <p>{p.bio}</p>
              </div>
            ))}
          </div>
        </div></div></div>
      </section>

      <section className="bg-grey" aria-label="Our story" style={sx('padding-bottom:64px')}>
        <StackCards steps={d.story} status={s} grey />
      </section>

      <section className="bg-white" aria-labelledby="mag-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div>
              <div className="tagline">{d.magazine.tagline}</div>
              <h2 id="mag-title" className="mb-24">{d.magazine.heading}</h2>
              <p className="text-md">{d.magazine.text}</p>
              <div className="btns"><Btn link={d.magazine.button} /></div>
            </div>
            <Pic img={d.magazine.image} w={600} h={600} className="r-1-1" style={sx('object-fit:contain')} />
          </div>
        </div></div></div>
      </section>

      <section className="bg-white split" aria-labelledby="why-title">
        <div className="split-img" style={sx('padding-left:62px')}><Pic img={d.whyNow.image} w={712} h={540} /></div>
        <div className="split-text right">
          <h2 id="why-title" className="mb-24">{d.whyNow.heading}</h2>
          <p className="text-md">{d.whyNow.text}</p>
          <div className="btns"><NominateBtn status={s} secondary /></div>
        </div>
      </section>

      <section className="bg-beige" aria-labelledby="principles-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head">
            <div className="tagline">{d.principles.tagline}</div>
            <h2 id="principles-title" className="mb-24">{d.principles.heading}</h2>
            <p className="text-md">{d.principles.text}</p>
          </div>
          <CardGrid items={d.principles.items} />
          <div className="btns center mt-80"><Btn link={d.principles.button} /></div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="numbers-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="head-left">
            <div className="tagline">{d.numbers.tagline}</div>
            <h2 id="numbers-title" className="mb-24">{d.numbers.heading}</h2>
            <p className="text-md">{d.numbers.text}</p>
          </div>
          <div className="grid-3">
            {(d.numbers.stats || []).map((st, i) => (
              <div key={i} className="stat"><div className="stat-num">{st.value}</div><h3>{st.label}</h3></div>
            ))}
          </div>
          <div className="btns mt-80"><NominateBtn status={s} secondary /></div>
        </div></div></div>
      </section>

      <section className="bg-grey" aria-label="Benefits of recognition">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2">
            <div className="icon-grid">
              {(d.benefits.items || []).map((b, i) => (
                <div key={i}><Star /><h3>{b.title}</h3><p>{b.text}</p></div>
              ))}
            </div>
            <Pic img={d.benefits.image} w={600} h={600} className="r-1-1" />
          </div>
        </div></div></div>
      </section>

      <CtaSection bg="bg-white" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
        <NominateBtn status={s} />
        <Btn link={{ label: 'Sponsor', href: '/sponsors-partners' }} />
      </CtaSection>
    </main>
  )
}
