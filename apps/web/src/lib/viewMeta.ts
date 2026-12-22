import type { Metadata } from 'next'

import { meta, SITE_URL } from '@/lib/seo'

/** Metadata for a page that has no CMS entry of its own (e.g. /latest/, /advertise-with-us/). */
export const viewMeta = (title: string, path: string, description = ''): Metadata =>
  meta({ title, description, canonical: `${SITE_URL}${path}`, noIndex: false, image: '' }, path)
