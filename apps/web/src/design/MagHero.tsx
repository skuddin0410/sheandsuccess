'use client'

import { useEffect, useRef } from 'react'

import { initHeader, initHeroCard } from './herocard'

/**
 * Home-page hero card from the "She & Success Websites" design PDF (pages 1–4): four slides with the team's own photos and
 * taglines (Kripa's edits, Dec 2026), each with its own strip underneath. The header follows the slide's colour.
 */
export type HeroIssue = { slug?: string; month: string; cover: string }

const Arr = () => (
  <svg className="hc-arr" viewBox="0 0 28 10" aria-hidden="true">
    <path d="M0 5h26M21.5 1l4.5 4-4.5 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)
const Ne = ({ c = 'hc-ne' }: { c?: string }) => (
  <svg className={c} viewBox="0 0 16 16" aria-hidden="true">
    <path d="M2 14 14 2M5 2h9v9" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)

const FIRST = [
  ['October 2025', '/design/hero/mag-cover-1.jpg'],
  ['November 2025', '/design/hero/mag-cover-2.jpg'],
  ['December 2025', '/design/hero/mag-cover-3.jpg'],
  ['January 2026', '/design/hero/mag-cover-4.jpg'],
]

export default function MagHero({ issues }: { issues: HeroIssue[] }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const offHero = initHeroCard(ref.current)
    // The header goes back to light once the page is scrolled past the hero.
    const head = document.querySelector<HTMLElement>('.xh')
    const offHead = head ? initHeader(head) : () => {}
    return () => {
      offHero()
      offHead()
      head?.classList.remove('xh-scrolled')
    }
  }, [])
  // The first four issues: the reader's own covers and links when available, otherwise the design's covers.
  const covers = FIRST.map(([month, img]) => {
    const i = issues.find((x) => x.month === month)
    return { month, img: i?.cover || img, href: i?.slug ? `/magazine/${i.slug}/` : '/magazine/' }
  })
  return (
    <section ref={ref} className="hc mag-hc" data-hero aria-roledescription="carousel" aria-label="Highlights">
      <div className="hc-slides">
        <div className="hc-slide hc-gold on mag-s mag1" data-slide data-theme="dark" role="group" aria-roledescription="slide" aria-label="1 of 4">
          <div className="hc-panel">
            <figure className="hc-media r" style={{ ['--mwf' as string]: 0.52 }}>
              <img src="/design/hero/mag-hero-photo-1.jpg" alt="The She & Success team celebrating with a framed copy of the first cover" width={1100} height={1222} fetchPriority="high" />
            </figure>
            <div className="hc-inner">
              <div className="hc-copy">
                <p className="hc-eb">She &amp; Success</p>
                <h1 className="hc-h">
                  You see the success.
                  <br /> <em>We tell the story.</em>
                </h1>
                <div className="hc-btns">
                  <a className="hc-btn" href="/magazine/">
                    Read the latest issue <Arr />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="hc-strip hc-on-cream">
            <div className="hc-strip-top">
              <h2>Editor’s picks</h2>
              <a className="hc-more" href="/latest/">
                See all stories <Arr />
              </a>
            </div>
            <div className="hc-cols">
              <a href="/magazine/">
                <img src="/design/hero/mag-pick-editor.jpg" alt="" width={135} height={117} loading="lazy" />
                <span>
                  <span className="hc-k">Editor’s note</span>
                  <span className="hc-t">The magic no machine can make</span>
                </span>
              </a>
              <a href="/podcast/">
                <img src="/design/hero/mag-pick-podcast.jpg" alt="" width={164} height={117} loading="lazy" />
                <span>
                  <span className="hc-k">The podcast</span>
                  <span className="hc-t">In the studio with Jackie Porter</span>
                </span>
              </a>
              <a href="https://sheandsuccessawards.ca/winners" target="_blank" rel="noopener">
                <img src="/design/hero/mag-pick-awards.jpg" alt="" width={137} height={117} loading="lazy" />
                <span>
                  <span className="hc-k">Business awards</span>
                  <span className="hc-t">Meet the winners of our first national awards</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="hc-slide hc-gold mag-s mag2" data-slide data-theme="dark" role="group" aria-roledescription="slide" aria-label="2 of 4" aria-hidden="true" inert>
          <div className="hc-panel">
            <figure className="hc-media r" style={{ ['--mwf' as string]: 0.6 }}>
              <img src="/design/hero/mag-hero-photo-3.jpg" alt="The CanadianSME and She & Success team under the Building Canada’s Small Business Community sign" width={1400} height={989} loading="lazy" />
            </figure>
            <div className="hc-inner">
              <div className="hc-copy">
                <p className="hc-eb">She &amp; Success</p>
                <p className="hc-h" role="heading" aria-level={2}>
                  Success
                  <br /> <em>looks like this.</em>
                </p>
                <div className="hc-btns">
                  <a className="hc-btn" href="/latest/">
                    Read the latest stories <Arr />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="hc-strip hc-on-cream">
            <div className="hc-side">
              <div>
                <p className="hc-eb2">The gallery</p>
                <h2>Behind She &amp; Success</h2>
                <a className="hc-more" href="/about-us/" style={{ marginTop: 26 }}>
                  View all photos <Arr />
                </a>
              </div>
              <div className="hc-grid4">
                {[
                  ['mag-gal-1', 'Our first cover'],
                  ['mag-gal-2', 'At the WEKH event'],
                  ['mag-gal-3', 'In the studio'],
                  ['mag-gal-4', 'Toronto gathering'],
                ].map(([f, t]) => (
                  <a key={f} href="/about-us/">
                    <img src={`/design/hero/${f}.jpg`} alt={t} width={223} height={148} loading="lazy" />
                    {t}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hc-slide hc-gold mag-s mag3" data-slide data-theme="dark" role="group" aria-roledescription="slide" aria-label="3 of 4" aria-hidden="true" inert>
          <div className="hc-panel">
            <figure className="hc-media r" style={{ ['--mwf' as string]: 0.52 }}>
              <img src="/design/hero/mag-hero-photo-2.jpg" alt="Three women from the She & Success team in front of the magazine media wall" width={1100} height={1010} loading="lazy" />
            </figure>
            <div className="hc-inner">
              <div className="hc-copy">
                <p className="hc-eb">She &amp; Success</p>
                <p className="hc-h mag-long" role="heading" aria-level={2}>
                  A national publication dedicated to women of <em>ambition, influence and impact.</em>
                </p>
                <div className="hc-btns">
                  <a className="hc-btn" href="/meet-the-founders/">
                    Meet the co-founders <Arr />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="hc-strip hc-on-cream">
            <div className="hc-side" style={{ paddingTop: 30 }}>
              <div>
                <p className="hc-eb2">From the archive</p>
                <h2>
                  Our first
                  <br /> <em>four issues</em>
                </h2>
                <a className="hc-more" href="/magazine/" style={{ marginTop: 26 }}>
                  See every cover <Arr />
                </a>
              </div>
              <div className="hc-grid4 hc-covers">
                {covers.map((c) => (
                  <a key={c.month} href={c.href}>
                    <img src={c.img} alt={`She & Success, ${c.month} issue`} width={165} height={213} loading="lazy" />
                    <span>
                      {c.month}
                      <Ne c="ne" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hc-slide hc-gold mag-s mag4" data-slide data-theme="dark" role="group" aria-roledescription="slide" aria-label="4 of 4" aria-hidden="true" inert>
          <div className="hc-panel">
            <figure className="hc-media r" style={{ ['--mwf' as string]: 0.54 }}>
              <img src="/design/hero/mag-hero-photo-4.jpg" alt="Three women at a Women Entrepreneurship Knowledge Hub event" width={800} height={534} loading="lazy" />
            </figure>
            <div className="hc-inner">
              <div className="hc-copy">
                <p className="hc-eb">She &amp; Success</p>
                <p className="hc-h mag-long" role="heading" aria-level={2}>
                  Celebrating entrepreneurs, corporate leaders, changemakers and emerging voices across Canada, <em>each defining success on her own terms.</em>
                </p>
                <div className="hc-btns">
                  <a className="hc-btn" href="/newsletter/">
                    Join the newsletter <Arr />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="hc-strip hc-on-cream">
            <div className="hc-side mag-join">
              <div>
                <p className="hc-eb2">The newsletter</p>
                <h2>Join our newsletter family</h2>
              </div>
              <p>Get the magazine, new interviews and opportunities for women entrepreneurs in your inbox. Free to join, unsubscribe anytime.</p>
              <a className="hc-more" href="/newsletter/">
                Subscribe free <Arr />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="hc-ctrl">
        <span className="hc-count">
          <span className="now" data-now>
            01
          </span>
          <span className="hc-bar">
            <i data-bar />
          </span>
          <span>04</span>
        </span>
        <button type="button" data-prev aria-label="Previous slide">
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M17 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button type="button" data-next aria-label="Next slide">
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button type="button" className="hc-pause" data-pause>
          Pause
        </button>
      </div>
    </section>
  )
}
