import type { Metadata } from 'next'

import { getPage } from '@/lib/cms'

export const metadata: Metadata = { title: { absolute: 'Not Found' }, robots: { index: false } }

/** The site's own "Page not found" page (editable in the CMS as the /404 page). */
export default async function NotFound() {
  const p = await getPage('/404').catch(() => null)
  return <main className="main-wrapper" dangerouslySetInnerHTML={{ __html: p?.sections.join('') || '<section class="padding-global"><h1 class="heading-style-h1">Page Not Found</h1></section>' }} />
}
