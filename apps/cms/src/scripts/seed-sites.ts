/**
 * Loads the Awards and Foundation websites' current content into the shared CMS: every page, menu,
 * category, judge, package, FAQ, legal page and story, word for word, with all pictures
 * (from apps/cms/seed-files/<site>). The magazine's content comes from WordPress (pnpm import:wp) instead.
 *
 *   pnpm seed:sites                     fills only what is empty (safe to run again)
 *   pnpm seed:sites --only=awards       one website (awards | foundation)
 *   pnpm seed:sites --reset             replaces everything this seed manages (local/staging only!)
 *
 * Uploaded pictures are marked (Media › "Original WordPress URL" = seed:<site>/<file>) so a second run
 * reuses them instead of uploading them again.
 */
import { readFileSync } from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import { fileURLToPath } from 'url'

import config from '../payload.config'
import * as A from '../sites/awards/seed/content'
import { foundationSeed } from '../sites/foundation/seedData'

/* eslint-disable @typescript-eslint/no-explicit-any */
const dirname = path.dirname(fileURLToPath(import.meta.url))
const FILES = path.resolve(dirname, '../../seed-files')
const RESET = process.argv.includes('--reset')
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || ''

/** A new context object for every call (the storage plugin keeps a per-call flag on it). */
const ctx = () => ({ context: { seeding: true, disableRevalidate: true } })
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', pdf: 'application/pdf' }

const cache = new Map<string, number>()
/** Uploads seed-files/<site>/<file> once and returns its media id. */
export async function mediaFor(payload: Payload, site: string, file: string, alt: string): Promise<number> {
  const marker = `seed:${site}/${file}`
  const hit = cache.get(marker)
  if (hit) return hit
  const existing = await payload.find({ collection: 'media', where: { wpUrl: { equals: marker } }, limit: 1, depth: 0, pagination: false, overrideAccess: true })
  let id = existing.docs[0]?.id as number | undefined
  if (!id) {
    const name = file.split('/').pop() as string
    const data = readFileSync(path.join(FILES, site, file))
    const doc = await payload.create({
      collection: 'media',
      data: { alt, wpUrl: marker } as any,
      file: { data, mimetype: MIME[name.split('.').pop()!.toLowerCase()] || 'application/octet-stream', name, size: data.length },
      overrideAccess: true,
      ...ctx(),
    })
    id = doc.id as number
    console.log(`  + ${site}/${file}`)
  }
  cache.set(marker, id)
  return id
}

/** Replaces every { __img } in the data with the id of its uploaded picture (one at a time). */
async function withMedia(payload: Payload, site: string, v: any): Promise<any> {
  if (Array.isArray(v)) {
    const out: any[] = []
    for (const x of v) out.push(await withMedia(payload, site, x))
    return out
  }
  if (v && typeof v === 'object') {
    if ('__img' in v) return mediaFor(payload, site, v.__img, v.alt || '')
    const out: any = {}
    for (const [k, x] of Object.entries(v)) out[k] = await withMedia(payload, site, x)
    return out
  }
  return v
}

async function seedGlobal(payload: Payload, site: string, slug: string, data: any) {
  const current = (await payload.findGlobal({ slug: slug as never, depth: 0, overrideAccess: true })) as any
  if (current?.updatedAt && !RESET) {
    console.log(`= ${slug} (already saved, kept)`)
    return
  }
  await payload.updateGlobal({ slug: slug as never, data: await withMedia(payload, site, data), overrideAccess: true, ...ctx() })
  console.log(`✓ ${slug}`)
}

async function seedCollection(payload: Payload, site: string, collection: string, docs: any[]) {
  const { totalDocs } = await payload.count({ collection: collection as never, overrideAccess: true })
  if (totalDocs && !RESET) {
    console.log(`= ${collection} (${totalDocs} already, kept)`)
    return
  }
  if (RESET && totalDocs) await payload.delete({ collection: collection as never, where: { id: { exists: true } }, overrideAccess: true, ...ctx() })
  for (const d of docs) await (payload.create as any)({ collection, data: await withMedia(payload, site, d), overrideAccess: true, ...ctx() })
  console.log(`✓ ${collection} (${docs.length})`)
}

async function seedAwards(payload: Payload) {
  console.log('— Awards website')
  const deck = await mediaFor(payload, 'awards', 'she-and-success-sponsorship-deck-2026.pdf', 'She & Success Business Awards — sponsorship deck 2026')
  await seedGlobal(payload, 'awards', 'awards-settings', { ...A.siteSettings, sponsorshipDeck: deck })
  await seedGlobal(payload, 'awards', 'awards-menus', A.navigation)
  await seedGlobal(payload, 'awards', 'awards-homepage', A.homepage)
  await seedGlobal(payload, 'awards', 'awards-about', A.aboutPage)
  await seedGlobal(payload, 'awards', 'awards-categories-page', A.categoriesPage)
  await seedGlobal(payload, 'awards', 'awards-sponsorship', A.sponsorshipPage)
  await seedGlobal(payload, 'awards', 'awards-judging', A.judgingPage)
  await seedGlobal(payload, 'awards', 'awards-faq', A.faqPage)
  await seedGlobal(payload, 'awards', 'awards-contact', A.contactPage)
  await seedGlobal(payload, 'awards', 'awards-nominate', A.nominatePage)
  await seedCollection(payload, 'awards', 'awards-categories', A.categories)
  await seedCollection(payload, 'awards', 'awards-judges', A.judges)
  await seedCollection(payload, 'awards', 'awards-packages', A.packages)
  await seedCollection(payload, 'awards', 'awards-team', A.team)
  await seedCollection(payload, 'awards', 'awards-faqs', A.faqs)
  await seedCollection(payload, 'awards', 'awards-legal-pages', A.legalPages)
}

async function seedFoundation(payload: Payload) {
  console.log('— Foundation website')
  const f = foundationSeed()
  await seedGlobal(payload, 'foundation', 'foundation-chrome', f.chrome)
  await seedCollection(payload, 'foundation', 'foundation-pages', f.pages)
  await seedCollection(payload, 'foundation', 'foundation-stories', f.stories)
}

async function main() {
  const payload = await getPayload({ config })
  if (!ONLY || ONLY === 'awards') await seedAwards(payload)
  if (!ONLY || ONLY === 'foundation') await seedFoundation(payload)
  console.log('Seed finished.')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
