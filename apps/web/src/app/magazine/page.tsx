import type { Metadata } from 'next'

import { MagazineApp } from '@/design/Magazine'
import { magazineBoot } from '@/lib/magazine'
import { viewMeta } from '@/lib/viewMeta'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = viewMeta('The Magazine', '/magazine/', 'Read every issue of She & Success Business Magazine free online.')

/** The newest issue open in the reader, and every issue below it. */
export default async function MagazinePage() {
  return <MagazineApp boot={await magazineBoot()} />
}
