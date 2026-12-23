import type { Metadata } from 'next'

import { PAGES } from '@/design/generated/pages'

export const metadata: Metadata = { title: { absolute: 'Page not found | She & Success Business Awards' }, robots: { index: false, follow: false } }

// The design has no 404 page: this one uses the home page's header and footer with a short message in its own style.
const home = PAGES['/'].body
const header = home.slice(0, home.indexOf('<main'))
const footer = home.slice(home.indexOf('</main>') + '</main>'.length)
const main = `<main id="main"><section class="ink"><div class="w"><div class="st-c"><p class="eb">404 · Page not found</p><h1>We couldn’t find that page</h1><p class="lead">The page may have moved after our 2026 awards year. Try one of these instead.</p><div class="btns"><a class="btn " href="/">Go to the home page</a><a class="btn gh" href="/winners">Meet the 2026 winners</a></div><a class="arr" href="/contact">Contact us <span aria-hidden="true">→</span></a></div></div></section></main>`

export default function NotFound() {
  return <div className="design-page" dangerouslySetInnerHTML={{ __html: header + main + footer }} />
}
