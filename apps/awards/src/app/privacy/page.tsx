import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getLegal } from '@/lib/cms'
import { meta } from '@/lib/seo'
import Legal from '@/ui/Legal'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const d = await getLegal('privacy')
  return meta(d?.seo, '/privacy', { title: d?.title || 'She & Success Business Awards' })
}

export default async function Page() {
  const d = await getLegal('privacy')
  if (!d) notFound()
  return <Legal d={d} />
}
