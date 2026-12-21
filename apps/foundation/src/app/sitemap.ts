import type { MetadataRoute } from 'next'

import { getSitemap } from '@/lib/cms'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await getSitemap().catch(() => [])
  return items.map((i) => ({ url: `${SITE_URL}${i.path}`, ...(i.lastmod ? { lastModified: i.lastmod } : {}) }))
}
