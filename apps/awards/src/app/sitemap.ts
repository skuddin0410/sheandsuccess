import type { MetadataRoute } from 'next'

import { PAGES } from '@/design/generated/pages'
import { absolute } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(PAGES).map((p) => ({ url: absolute(p), changeFrequency: 'monthly', priority: p === '/' ? 1 : 0.7 }))
}
