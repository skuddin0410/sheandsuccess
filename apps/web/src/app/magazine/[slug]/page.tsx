import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MagazineApp } from '@/design/Magazine'
import { magazineBoot } from '@/lib/magazine'
import { viewMeta } from '@/lib/viewMeta'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const boot = await magazineBoot((await params).slug)
  const i = boot.issues?.find((x) => x.slug === boot.magSlug)
  return viewMeta(i ? `${i.month} issue` : 'The Magazine', boot.path, 'Read She & Success Business Magazine free online.')
}

/** One issue open in the reader on this site (read.canadiansme.ca embedded), with every issue below. */
export default async function IssuePage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug)
  const boot = await magazineBoot(slug)
  if (!boot.magSlug && (boot.issues || []).length) notFound()
  return <MagazineApp boot={boot} />
}
