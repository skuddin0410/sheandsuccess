import type { Metadata } from 'next'

import { getChrome, getContact } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { A, Btn, CtaSection, GoldHero, MailIcon, Md, NominateBtn, PhoneIcon, PinIcon } from '@/ui/bits'
import { ContactForm } from '@/ui/forms'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getContact()
  return meta(d.seo, '/contact', { title: 'Contact Us | She & Success Business Awards' })
}

export default async function Contact() {
  const [d, chrome] = await Promise.all([getContact(), getChrome()])
  const big = sx('width:48px;height:48px;margin-bottom:24px;flex-shrink:0')
  const small = sx('width:24px;height:24px;flex-shrink:0')
  const row = sx('display:flex;gap:16px;align-items:center')
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <GoldHero heading={d.hero.heading} text={d.hero.text} />

      <section className="bg-white" aria-label="Contact groups">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-3">
            {(d.groups || []).map((g, i) => (
              <div key={i}>
                {g.icon === 'phone' ? <PhoneIcon style={big} /> : <MailIcon style={big} />}
                <h3 className="mb-16">{g.title}</h3>
                <p className="mb-16">{g.text}</p>
                {(g.lines || []).map((l, j) => (
                  <span key={j}>
                    {j ? <br /> : null}
                    <A href={l.href}>{l.label}</A>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div></div></div>
      </section>

      <section className="bg-white" aria-labelledby="form-title">
        <div className="pg"><div className="container"><div className="sec">
          <div className="grid-2" style={sx('align-items:start')}>
            <div>
              <div className="tagline">{d.form.tagline}</div>
              <h2 id="form-title" className="mb-24">{d.form.heading}</h2>
              <p className="text-md mb-32">{d.form.text}</p>
              <div style={sx('display:grid;gap:16px;padding:8px 0')}>
                {d.form.email ? <div style={row}><MailIcon style={small} /><A href={`mailto:${d.form.email}`}>{d.form.email}</A></div> : null}
                {d.form.phones ? <div style={row}><PhoneIcon style={small} /><span><Md text={d.form.phones} /></span></div> : null}
                {d.form.address ? <div style={row}><PinIcon style={small} /><span>{d.form.address}</span></div> : null}
              </div>
            </div>
            <ContactForm topics={(d.form.topics || []).map((t) => t.text)} />
          </div>
        </div></div></div>
      </section>

      <CtaSection bg="bg-grey" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
        <NominateBtn status={chrome.status} />
        <Btn link={d.cta.button} />
      </CtaSection>
    </main>
  )
}
