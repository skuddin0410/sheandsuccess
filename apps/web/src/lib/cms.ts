import 'server-only'

import type { ChromeData, ContactData, DirectoryData, HomeData, IndexData, ListData, PageData, PostData, Resolved, SitemapEntry } from '@sheandsuccess/shared'
import { cache } from 'react'

/**
 * Everything the website shows comes from the CMS's /api/site/* endpoints (apps/cms/src/site).
 * Pages are rendered on request and kept by the CDN for ~30 s (next.config.ts), so a publish in the
 * CMS shows on the site within about a minute.
 */
export const cmsUrl = () => (process.env.CMS_URL || 'http://localhost:3000').replace(/\/$/, '')

export class CmsNotFound extends Error {}

async function site<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${cmsUrl()}/api/site/${path}`)
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  const load = () => fetch(url, {
    headers: { accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(process.env.NODE_ENV === 'production' ? 15_000 : 120_000),
  })
  // One more try after a server error or a dropped connection (the CMS may be starting up).
  const began = Date.now()
  let res = await load().catch((e) => {
    if (Date.now() - began > 8_000) throw e // it was a timeout: do not keep the reader waiting twice
    return null
  })
  if (!res || res.status >= 500) {
    await new Promise((r) => setTimeout(r, 600))
    res = await load()
  }
  if (res.status === 404) throw new CmsNotFound(url.pathname)
  if (!res.ok) throw new Error(`CMS ${res.status} for ${url.pathname}`)
  return (await res.json()) as T
}

async function maybe<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p
  } catch (e) {
    if (e instanceof CmsNotFound) return null
    throw e
  }
}

export const getChrome = cache(() => site<ChromeData>('chrome'))
export const getHome = cache(() => site<HomeData>('home'))
export const getPost = cache((slug: string) => maybe(site<PostData>('post', { slug })))
export const getPage = cache((slug: string) => maybe(site<PageData>('page', { slug })))
export const getDirectory = cache((slug: string) => maybe(site<DirectoryData>('directory', { slug })))
export const getList = cache((kind: ListData['kind'], slug: string, page: number, s?: string) => maybe(site<ListData>('list', { kind, slug, page, s })))
export const getContact = cache(() => site<ContactData>('contact'))
export const resolve = cache((slug: string) => site<Resolved>('resolve', { slug, path: `/${slug}/` }))
export const getSitemap = cache(() => site<{ entries: SitemapEntry[] }>('sitemap'))

/**
 * Every published article in a light form (/api/site/index), for the homepage sections, topic pages and
 * search. Kept in memory for 60 s so a burst of page views makes one CMS request.
 */
let indexCache: { at: number; p: Promise<IndexData> } | null = null
export const getIndex = (): Promise<IndexData> => {
  if (indexCache && Date.now() - indexCache.at < 60_000) return indexCache.p
  const p = site<IndexData>('index')
  indexCache = { at: Date.now(), p }
  p.catch(() => {
    if (indexCache?.p === p) indexCache = null
  })
  return p
}
