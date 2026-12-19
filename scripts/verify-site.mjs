#!/usr/bin/env node
/**
 * End-to-end check of the new website against WordPress and Google's index. Read-only everywhere.
 *
 *   SITE=https://main.d27a02b6qfwbl2.amplifyapp.com node scripts/verify-site.mjs
 *
 * 1. Lists every published WordPress article, category and tag (REST API, GET only), plus every URL
 *    Google Search Console has shown (scripts/data/gsc-urls.txt).
 * 2. Requests each of those addresses on the new site, following redirects: the final page must be 200.
 * 3. For every article page: title, featured image, body text, leftover WordPress shortcodes or markup,
 *    images still pointing at WordPress, Q&A headings on interviews.
 * 4. Every image used in an article body or as its featured image must load (200, an image type).
 * 5. Every internal link inside an article body must lead to a page that loads.
 *
 * Writes out/verify-report.json (everything) and out/verify-summary.md (counts and examples).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

const SITE = (process.env.SITE || 'https://main.d27a02b6qfwbl2.amplifyapp.com').replace(/\/$/, '')
const WP = (process.env.WP || 'https://canadiansme.ca').replace(/\/$/, '')
const CONC = Number(process.env.CONCURRENCY || 12)
const ONLY_LIMIT = Number(process.env.LIMIT || 0)
const started = Date.now()
mkdirSync('out', { recursive: true })
const log = (...a) => {
  const line = `[${((Date.now() - started) / 60000).toFixed(1)}m] ${a.join(' ')}`
  console.log(line)
  try {
    writeFileSync('out/progress.log', line + '\n', { flag: 'a' })
  } catch {}
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function get(url, opts = {}, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try {
      return await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(opts.timeout || 45000), headers: { 'User-Agent': 'CanadianSME-migration-check/1.0', ...(opts.headers || {}) }, method: opts.method || 'GET' })
    } catch (e) {
      if (i === tries) throw e
      await sleep(1000 * i)
    }
  }
}
async function pool(items, n, fn) {
  let i = 0
  let done = 0
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const it = items[i++]
        await fn(it)
        if (++done % 500 === 0) log(`  ${done}/${items.length}`)
      }
    }),
  )
}
async function wpAll(route, fields, perPage = 100) {
  const out = []
  for (let page = 1; ; page++) {
    let r
    for (let k = 1; k <= 6; k++) {
      r = await get(`${WP}/wp-json/wp/v2/${route}?per_page=${perPage}&page=${page}&_fields=${fields}`, { timeout: 120000 }, 6)
      if (r.status < 500 && r.status !== 429) break
      log(`  WordPress ${r.status} on ${route} page ${page}, retrying`)
      await sleep(5000 * k)
    }
    if (r.status === 400) break
    if (!r.ok) throw new Error(`${route} page ${page}: ${r.status}`)
    const items = await r.json()
    out.push(...items)
    const pages = Number(r.headers.get('x-wp-totalpages') || 1)
    if (page >= pages) break
  }
  return out
}
const pathOf = (u) => {
  try {
    const x = new URL(u, WP)
    return decodeURI(x.pathname)
  } catch {
    return null
  }
}
const ent = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
const norm = (s) => ent(String(s || '').replace(/<[^>]+>/g, '')).toLowerCase().replace(/[^a-z0-9]+/g, '')

// Follow redirects ourselves so the report shows where an old address ends up.
const pageCache = new Map()
async function visit(path) {
  if (pageCache.has(path)) return pageCache.get(path)
  const p = (async () => {
    let url = SITE + path
    const chain = []
    for (let hop = 0; hop < 6; hop++) {
      let r
      try {
        r = await get(url)
      } catch (e) {
        return { path, status: 0, error: String(e.message || e), chain }
      }
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        const to = new URL(r.headers.get('location'), url)
        chain.push(`${r.status} ${to.pathname}${to.host !== new URL(SITE).host ? ` (${to.host})` : ''}`)
        if (to.host !== new URL(SITE).host) {
          // Off-site redirect (Supabase file): check the file itself.
          const f = await get(to.href, { method: 'GET', headers: { Range: 'bytes=0-0' } }).catch(() => null)
          return { path, status: f ? f.status : 0, final: to.href, chain }
        }
        url = to.href
        continue
      }
      const html = r.status === 200 && /html/.test(r.headers.get('content-type') || '') ? await r.text() : ''
      return { path, status: r.status, final: new URL(url).pathname, chain, html }
    }
    return { path, status: 'loop', chain }
  })()
  pageCache.set(path, p)
  return p
}

const SHORTCODE = /\[(\/?)(caption|vc_\w+|et_pb\w*|embed|audio|video|gallery|contact-form[\w-]*|wpforms|elementor[\w-]*|su_\w+|button|row|column|fusion_\w+)\b/i
function checkArticle(html, wpPost) {
  const issues = []
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g) || []).map((x) => x.replace(/<[^>]+>/g, '')).filter((t) => t.trim())
  const title = h1.length > 1 ? h1[1] : h1[0] || ''
  if (wpPost && norm(title) !== norm(wpPost.title?.rendered)) issues.push(['title-differs', `${ent(title).slice(0, 90)} | WP: ${ent(wpPost.title?.rendered || '').slice(0, 90)}`])
  const hero = html.match(/data-preview-hero[^>]*>\s*<img\b[^>]*\ssrc="([^"]+)"/)
  if (!hero && wpPost?.featured_media) issues.push(['no-featured-image', ''])
  const a = html.indexOf('class="csme-prose"')
  const b = a >= 0 ? html.indexOf('data-csme-noread=""', a) : -1 // the author box after the text
  const body = a >= 0 ? html.slice(a, b > a ? b : a + 400000) : ''
  const text = ent(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
  if (!body) issues.push(['no-body', ''])
  else if (wpPost?.textLen > 200 && text.length < wpPost.textLen * 0.85) issues.push(['text-shorter-than-wordpress', `${text.length} vs ${wpPost.textLen} chars`])
  else if (text.length < 300) issues.push(['short-body', `${text.length} chars`])
  const sc = text.match(SHORTCODE)
  if (sc) issues.push(['shortcode-left', sc[0]])
  if (/&lt;\/?(p|div|span|strong|img|a)\b/i.test(body)) issues.push(['escaped-html', ''])
  if (/elementor|wp-block-[a-z-]+__inner|et_pb_/i.test(body) && /class="[^"]*(elementor|et_pb)/i.test(body)) issues.push(['builder-markup', ''])
  if (/\{\{|\}\}|undefined|\[object Object\]|NaN min read/.test(text)) issues.push(['template-junk', (text.match(/\{\{|\}\}|undefined|\[object Object\]|NaN min read/) || [''])[0]])
  const imgs = [...body.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)].map((m) => ent(m[1]))
  for (const s of imgs) if (/canadiansme\.ca\/wp-content\/uploads/.test(s)) issues.push(['img-still-on-wordpress', s])
  const empties = (body.match(/<p[^>]*>(\s|&nbsp;|<br\s*\/?>)*<\/p>/g) || []).length
  if (empties > 3) issues.push(['empty-paragraphs', String(empties)])
  const links = [...body.matchAll(/<a\b[^>]*\shref="([^"#][^"]*)"/g)].map((m) => ent(m[1]))
  const qs = (body.match(/class="csme-q[ "]/g) || []).length
  const h2 = (body.match(/<h2\b/g) || []).length
  return { issues, imgs: [...(hero ? [ent(hero[1])] : []), ...imgs], links, qs, h2, words: text.split(' ').length, title }
}

async function main() {
  mkdirSync('out', { recursive: true })
  log('WordPress lists')
  // One after the other, to go easy on the live WordPress server.
  const seq = async (...fns) => { const out = []; for (const f of fns) out.push(await f()); return out }
  const [wpPosts, wpCats, wpTags] = await seq(
    () => wpAll('posts', 'id,slug,link,title,featured_media,categories,content', 25).then((ps) =>
      ps.map(({ content, ...p }) => ({ ...p, textLen: ent(String(content?.rendered || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().length })),
    ),
    () => wpAll('categories', 'id,slug,link,count,name'),
    () => wpAll('tags', 'id,slug,link,count'),
  )
  log(`  ${wpPosts.length} articles, ${wpCats.length} categories, ${wpTags.length} tags`)
  const interviewCats = new Set(wpCats.filter((c) => /interview/i.test(c.slug + c.name)).map((c) => c.id))
  const byPath = new Map(wpPosts.map((p) => [pathOf(p.link), p]))

  const gscFile = new URL('./data/gsc-urls.txt', import.meta.url)
  const gsc = existsSync(gscFile) ? readFileSync(gscFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean) : []
  const urls = new Map() // path -> source
  for (const p of wpPosts) urls.set(pathOf(p.link), 'wp-article')
  for (const c of wpCats) if (c.count > 0) urls.set(pathOf(c.link), 'wp-category')
  for (const t of wpTags) if (t.count > 0) urls.set(pathOf(t.link), 'wp-tag')
  for (const g of gsc) {
    const u = new URL(g, WP)
    if (!/canadiansme\.ca$/.test(u.host)) continue
    const p = decodeURI(u.pathname)
    if (!urls.has(p)) urls.set(p, 'google')
  }
  let list = [...urls.keys()].filter(Boolean)
  if (ONLY_LIMIT) list = list.slice(0, ONLY_LIMIT)
  log(`Checking ${list.length} addresses on ${SITE}`)

  const results = []
  const images = new Map() // src -> [paths]
  const links = new Map() // internal path -> [paths]
  const interviews = []
  await pool(list, CONC, async (path) => {
    const r = await visit(path)
    const row = { path, source: urls.get(path), status: r.status, final: r.final, chain: r.chain, error: r.error }
    if (r.status === 200 && r.html && byPath.has(path)) {
      const wp = byPath.get(path)
      const c = checkArticle(r.html, wp)
      row.issues = c.issues
      row.words = c.words
      for (const s of c.imgs) {
        const abs = new URL(s, SITE).href
        if (!images.has(abs)) images.set(abs, [])
        images.get(abs).push(path)
      }
      for (const l of c.links) {
        let u
        try {
          u = new URL(l, SITE + path)
        } catch {
          continue
        }
        const internal = u.host === new URL(SITE).host || /(^|\.)canadiansme\.ca$/.test(u.host)
        if (!internal) continue
        const p = decodeURI(u.pathname)
        if (p === '/' || /^\/(wp-admin|wp-login)/.test(p)) continue
        if (!links.has(p)) links.set(p, [])
        links.get(p).push(path)
      }
      if ((wp.categories || []).some((id) => interviewCats.has(id))) interviews.push({ path, qs: c.qs, h2: c.h2 })
    }
    results.push(row)
  })

  log(`Checking ${images.size} images`)
  const badImages = []
  await pool([...images.keys()], 24, async (src) => {
    let ok = false
    let info = ''
    try {
      const r = await fetch(src, { headers: { Range: 'bytes=0-0' }, redirect: 'follow', signal: AbortSignal.timeout(30000) })
      const ct = r.headers.get('content-type') || ''
      ok = (r.status === 200 || r.status === 206) && /^image\//.test(ct)
      info = `${r.status} ${ct}`
    } catch (e) {
      info = String(e.message || e)
    }
    if (!ok) badImages.push({ src, info, pages: images.get(src).slice(0, 5), count: images.get(src).length })
  })

  const todo = [...links.keys()].filter((p) => !urls.has(p))
  log(`Checking ${todo.length} internal links found in articles`)
  const badLinks = []
  await pool(todo, CONC, async (p) => {
    const r = await visit(p)
    if (r.status !== 200 && r.status !== 206) badLinks.push({ link: p, status: r.status, chain: r.chain, pages: links.get(p).slice(0, 5), count: links.get(p).length })
  })
  // Internal links to addresses also in the main list: reuse those results.
  for (const p of links.keys()) {
    if (!urls.has(p)) continue
    const r = await visit(p)
    if (r.status !== 200 && r.status !== 206) badLinks.push({ link: p, status: r.status, chain: r.chain, pages: links.get(p).slice(0, 5), count: links.get(p).length })
  }

  const notOk = results.filter((r) => r.status !== 200 && r.status !== 206)
  const issueCounts = {}
  const issueExamples = {}
  for (const r of results)
    for (const [k, v] of r.issues || []) {
      issueCounts[k] = (issueCounts[k] || 0) + 1
      ;(issueExamples[k] ||= []).length < 40 && issueExamples[k].push(`${r.path} ${v}`)
    }
  const noQa = interviews.filter((i) => i.qs === 0)
  const report = { site: SITE, at: new Date().toISOString(), checked: results.length, notOk, issueCounts, issueExamples, badImages, badLinks, interviews: { total: interviews.length, withoutQuestions: noQa }, results: results.map(({ html, ...r }) => r) }
  writeFileSync('out/verify-report.json', JSON.stringify(report, null, 1))

  const bySource = {}
  for (const r of notOk) (bySource[r.source] ||= []).push(r)
  const md = [
    `# Site check — ${SITE}`,
    `${new Date().toISOString()} · ${((Date.now() - started) / 60000).toFixed(0)} min`,
    '',
    `- Addresses checked: **${results.length}** (WordPress articles ${wpPosts.length}, categories, tags, and every URL Google has shown)`,
    `- Not loading (after redirects): **${notOk.length}**`,
    ...Object.entries(bySource).map(([s, rs]) => `  - ${s}: ${rs.length}`),
    `- Images checked: **${images.size}**, broken: **${badImages.length}**`,
    `- Internal links in articles: **${links.size}**, broken: **${badLinks.length}**`,
    `- Interviews: ${interviews.length}, without question headings: ${noQa.length}`,
    '',
    '## Article issues',
    ...Object.entries(issueCounts).map(([k, n]) => `- ${k}: ${n}`),
    '',
    '## Not loading (first 150)',
    ...notOk.slice(0, 150).map((r) => `- ${r.status} ${r.path} [${r.source}] ${(r.chain || []).join(' → ')} ${r.error || ''}`),
    '',
    '## Broken images (first 80)',
    ...badImages.slice(0, 80).map((b) => `- ${b.info} ${b.src} (on ${b.count}: ${b.pages[0]})`),
    '',
    '## Broken internal links (first 120)',
    ...badLinks.sort((a, b) => b.count - a.count).slice(0, 120).map((b) => `- ${b.status} ${b.link} (×${b.count}, e.g. ${b.pages[0]}) ${(b.chain || []).join(' → ')}`),
    '',
    '## Issue examples',
    ...Object.entries(issueExamples).flatMap(([k, ex]) => [`### ${k}`, ...ex.map((e) => `- ${e}`)]),
    '',
    '## Interviews without question headings (first 60)',
    ...noQa.slice(0, 60).map((i) => `- ${i.path} (h2: ${i.h2})`),
  ].join('\n')
  writeFileSync('out/verify-summary.md', md)
  log('Done')
  console.log(md.split('\n').slice(0, 30).join('\n'))
}

main().catch((e) => {
  console.error(e)
  log('FAILED', String(e && e.stack || e))
  process.exit(1)
})
