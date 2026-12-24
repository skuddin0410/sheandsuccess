import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'

import { getPage } from '@/lib/cms'
import { meta } from '@/lib/seo'
import { HERO } from '@/ui/hero'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ path?: string[] }> }
const pathOf = async (params: Props['params']) => {
  const parts = (await params).path || []
  return parts.length ? '/' + parts.join('/') : '/'
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = await pathOf(params)
  const p = path === '/404' ? null : await getPage(path)
  if (!p) return { title: { absolute: 'Not Found' }, robots: { index: false } }
  return meta({ title: p.seo.title || p.title, description: p.seo.description, image: p.seo.image, path, isHome: path === '/' })
}

/** Home page: the new hero card (design PDF) takes the place of the CMS's top section; the rest stays as it is. */
function homeHtml(sections: string[]) {
  const rest = sections.filter((h, i) => !(i === 0 && h.includes('section_header36')))
  return HERO + rest.join('')
}

/** Every page of the site: its sections, exactly as designed, filled from the CMS. */
export default async function Page({ params }: Props) {
  const path = await pathOf(params)
  const p = path === '/404' ? null : await getPage(path)
  if (!p) notFound()
  return (
    <>
      <main className="main-wrapper" dangerouslySetInnerHTML={{ __html: path === '/' ? homeHtml(p.sections) : p.sections.join('') }} />
      {p.fillout ? <Script src="https://server.fillout.com/embed/v1/" strategy="afterInteractive" /> : null}
    </>
  )
}
