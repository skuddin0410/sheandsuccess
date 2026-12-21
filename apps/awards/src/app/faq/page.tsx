import type { Metadata } from 'next'

import { getChrome, getFaqPage } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { sx } from '@/lib/sx'
import { Btn, CtaSection, FaqSection, GoldHero, NominateBtn } from '@/ui/bits'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getFaqPage()
  return meta(d.seo, '/faq', { title: 'FAQs | She & Success Business Awards' })
}

export default async function FaqPage() {
  const [d, chrome] = await Promise.all([getFaqPage(), getChrome()])
  return (
    <main id="main" tabIndex={-1} style={sx('outline:none')}>
      <GoldHero heading={d.hero.heading} text={d.hero.text} />
      <FaqSection head={d.faq} faqs={d.faqs} bg="bg-white" grey />
      <CtaSection bg="bg-grey" line1={d.cta.line1} line2={d.cta.line2} text={d.cta.text}>
        <NominateBtn status={chrome.status} />
        <Btn link={d.cta.button} />
      </CtaSection>
    </main>
  )
}
