import type { MetadataRoute } from 'next'

import { awardsPaths as paths } from '@sheandsuccess/shared/awards'
import { absolute } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return [paths.home, paths.about, paths.categories, paths.sponsor, paths.judging, paths.faq, paths.contact, paths.nominate, paths.privacy, paths.terms].map((p) => ({
    url: absolute(p),
    changeFrequency: 'monthly',
    priority: p === '/' ? 1 : 0.7,
  }))
}
