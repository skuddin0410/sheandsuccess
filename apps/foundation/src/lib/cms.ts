import 'server-only'

import type { FoundationChrome, FoundationPage, FoundationStory, SitemapItem } from '@sheandsuccess/shared/foundation'
import { cache } from 'react'

/**
 * Everything the website shows comes from the shared CMS's /api/foundation/* endpoints (apps/cms/src/sites/foundation).
 *
 * Speed: answers are kept in this server's memory. For 30 seconds an answer is served straight from
 * memory; after that the stored answer is still served instantly while a fresh copy is fetched in the
 * background; only an answer older than 10 minutes is waited for. So a page never waits on the CMS
 * except on a cold start, and a publish in the CMS shows within about a minute. If the CMS is down, the
 * last good answer keeps being served.
 */
const CMS_URL = (process.env.CMS_URL || 'http://localhost:3000').replace(/\/$/, '')
const FRESH_MS = 30_000
const MAX_STALE_MS = 10 * 60_000

export class CmsNotFound extends Error {}

type Answer = { notFound: true } | { notFound: false; data: unknown }
type Entry = { at: number; answer?: Answer; pending?: Promise<Answer> }
const memory = new Map<string, Entry>()

/**
 * Tries up to three times, so a CMS that is waking up or redeploying doesn't crash a page. The whole
 * try stays inside a 24-second budget, so a slow answer (a cold CMS is the usual case) still gets a page out before the host's own time limit.
 */
async function fetchAnswer(url: string): Promise<Answer> {
  const deadline = Date.now() + (process.env.NODE_ENV === 'production' ? 24_000 : 120_000)
  let last: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, attempt * 1000))
    const left = deadline - Date.now()
    if (left < 2_000) break
    try {
      return await fetchOnce(url, left)
    } catch (err) {
      last = err
    }
  }
  throw last ?? new Error(`CMS timed out for ${new URL(url).pathname}`)
}

async function fetchOnce(url: string, timeoutMs: number): Promise<Answer> {
  const res = await fetch(url, {
    headers: { accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (res.status === 404) return { notFound: true }
  if (!res.ok) throw new Error(`CMS ${res.status} for ${new URL(url).pathname}`)
  const text = await res.text()
  return { notFound: false, data: JSON.parse(text) }
}

function refresh(url: string): Promise<Answer> {
  const entry = memory.get(url) || { at: 0 }
  if (entry.pending) return entry.pending
  entry.pending = fetchAnswer(url)
    .then((answer) => {
      memory.set(url, { at: Date.now(), answer })
      return answer
    })
    .finally(() => {
      const e = memory.get(url)
      if (e) delete e.pending
    })
  memory.set(url, entry)
  return entry.pending
}

async function site<T>(path: string, params: Record<string, string | undefined> = {}): Promise<T> {
  const u = new URL(`${CMS_URL}/api/foundation/${path}`)
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v)
  const url = u.toString()
  const entry = memory.get(url)
  const age = entry?.answer ? Date.now() - entry.at : Infinity
  let answer: Answer
  if (entry?.answer && age < FRESH_MS) answer = entry.answer
  else if (entry?.answer && age < MAX_STALE_MS) {
    refresh(url).catch(() => {}) // in the background; keep serving the stored answer
    answer = entry.answer
  } else {
    try {
      answer = await refresh(url)
    } catch (err) {
      if (!entry?.answer) throw err
      answer = entry.answer // CMS unreachable: keep the last good answer
    }
  }
  if (answer.notFound) throw new CmsNotFound(u.pathname)
  return answer.data as T
}

/** Returns null instead of throwing when the CMS says 404. */
async function maybe<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p
  } catch (e) {
    if (e instanceof CmsNotFound) return null
    throw e
  }
}

export const getChrome = cache(() => site<FoundationChrome>('chrome'))
export const getPage = cache((path: string) => maybe(site<FoundationPage>('page', { path })))
export const getStory = cache((slug: string) => maybe(site<FoundationStory>('story', { slug })))
export const getSitemap = cache(() => site<SitemapItem[]>('sitemap'))

/** Files a sign-up box entry in the shared CMS Inbox (server to server, with the shared FORMS_SECRET). */
export async function postSignup(body: Record<string, unknown>, visitorIp: string, userAgent: string): Promise<{ status: number; ok: boolean }> {
  const secret = process.env.FORMS_SECRET || ''
  if (!secret) return { status: 503, ok: false }
  const res = await fetch(`${CMS_URL}/api/forms/foundation-signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', 'x-forms-secret': secret, 'x-client-ip': visitorIp, 'x-client-ua': userAgent },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean }
  return { status: res.status, ok: res.ok && Boolean(data.ok) }
}
