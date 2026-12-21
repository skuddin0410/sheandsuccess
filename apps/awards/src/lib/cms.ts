import 'server-only'

import type {
  AboutData,
  CategoriesData,
  ChromeData,
  ContactData,
  FaqPageData,
  HomeData,
  JudgingData,
  LegalData,
  NominateData,
  SponsorshipData,
} from '@sheandsuccess/shared/awards'
import { cache } from 'react'

/**
 * Everything the website shows comes from the shared CMS's /api/awards/* endpoints (apps/cms/src/sites/awards).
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
  const u = new URL(`${CMS_URL}/api/awards/${path}`)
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

export const getChrome = cache(() => site<ChromeData>('chrome'))
export const getHome = cache(() => site<HomeData>('home'))
export const getAbout = cache(() => site<AboutData>('about'))
export const getCategories = cache(() => site<CategoriesData>('categories'))
export const getSponsorship = cache(() => site<SponsorshipData>('sponsorship'))
export const getJudging = cache(() => site<JudgingData>('judging'))
export const getFaqPage = cache(() => site<FaqPageData>('faq'))
export const getContact = cache(() => site<ContactData>('contact'))
export const getNominate = cache(() => site<NominateData>('nominate'))
export const getLegal = cache((slug: string) => maybe(site<LegalData>('legal', { slug })))

/**
 * Sends a form to the shared CMS Inbox (server to server, with the shared FORMS_SECRET), as awards-<kind>.
 * Answers in this website's shape: { ok } or { message, fields } (field → message shown under the box).
 */
export async function postForm(kind: string, body: Record<string, unknown>, visitorIp: string, userAgent: string): Promise<{ status: number; data: unknown }> {
  const secret = process.env.FORMS_SECRET || ''
  if (!secret) return { status: 503, data: { message: 'Forms are not set up yet. Please email info@sheandsuccess.ca.' } }
  const res = await fetch(`${CMS_URL}/api/forms/awards-${encodeURIComponent(kind)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', 'x-forms-secret': secret, 'x-client-ip': visitorIp, 'x-client-ua': userAgent },
    body: JSON.stringify({ ...body, source: body.page }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  let data: { ok?: boolean; error?: string; fields?: Record<string, string> } = {}
  try {
    data = await res.json()
  } catch {
    data = {}
  }
  if (res.ok && data.ok) return { status: 200, data: { ok: true } }
  return { status: res.status === 200 ? 400 : res.status, data: { message: data.error || 'Something went wrong on our side. Please try again, or email us.', fields: data.fields || {} } }
}
