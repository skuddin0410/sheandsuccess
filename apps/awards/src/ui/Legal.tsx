import type { LegalData } from '@sheandsuccess/shared/awards'

import { sx } from '@/lib/sx'

import { A, CtaSection, FaqSection, GoldHero, Md } from './bits'
import { CookieButton } from './forms'

/** Privacy policy / Terms of service. */
export default function Legal({ d }: { d: LegalData }) {
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <GoldHero heading={d.title} text={d.lead} />
      <section className="bg-beige">
        <div className="pg"><div className="container"><div className="sec">
          <article className="rich" aria-label={d.title}>
            {d.body.map((b, i) =>
              b.kind === 'h2' ? (
                <h2 key={i}>{b.text}</h2>
              ) : b.kind === 'h3' ? (
                <h3 key={i}>{b.text}</h3>
              ) : b.kind === 'cookies' ? (
                <p key={i}><CookieButton /></p>
              ) : (
                <p key={i}><Md text={b.text} /></p>
              ),
            )}
          </article>
        </div></div></div>
      </section>
      {d.faq?.show ? <FaqSection head={d.faq} faqs={d.faqs} /> : null}
      {d.cta?.show ? (
        <CtaSection bg="bg-white" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
          <A className="btn" href="/contact">Contact</A>
          <A className="btn btn-2" href="/faq">Back to FAQ</A>
        </CtaSection>
      ) : null}
    </main>
  )
}
