import type { Metadata } from 'next'

import { sx } from '@/lib/sx'
import { A } from '@/ui/bits'

export const metadata: Metadata = { title: { absolute: 'Page not found | She & Success Business Awards' }, robots: { index: false } }

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <section className="bg-white">
        <div className="pg"><div className="container"><div className="sec">
          <div className="container-sm center">
            <div className="tagline">Error 404</div>
            <h1 className="mb-24">We couldn&apos;t find that page</h1>
            <p className="text-md">The page may have moved when we refreshed the site. Try one of these instead:</p>
            <div className="btns center">
              <A className="btn" href="/">Home</A>
              <A className="btn btn-2" href="/categories">Award categories</A>
              <A className="btn btn-2" href="/sponsors-partners">Sponsorship</A>
              <A className="btn btn-2" href="/contact">Contact us</A>
            </div>
          </div>
        </div></div></div>
      </section>
    </main>
  )
}
