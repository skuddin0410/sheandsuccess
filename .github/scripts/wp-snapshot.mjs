// Read-only snapshot of sheandsuccess.ca (WordPress): every REST collection as JSON, plus the
// rendered HTML, stylesheets and full-page screenshots of the main page types.
// Usage: node wp-snapshot.mjs <outDir>   (PW_DIR = folder with playwright installed)
import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const BASE = process.env.WP_BASE_URL || 'https://sheandsuccess.ca'
const OUT = process.argv[2] || 'out'
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 SheSuccessMigration/1.0'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function get(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json,text/html,*/*' } })
      if (res.status >= 500 || res.status === 429) throw new Error(`HTTP ${res.status}`)
      return res
    } catch (e) {
      if (i >= tries) throw e
      await sleep(1500 * i)
    }
  }
}

const summary = { base: BASE, started: new Date().toISOString(), collections: {}, pages: [], errors: [] }

// ---------- 1. REST collections ----------
async function dumpCollection(name, route, params = {}) {
  const all = []
  let page = 1
  let total = null
  for (;;) {
    const qs = new URLSearchParams({ per_page: '100', page: String(page), ...params })
    const res = await get(`${BASE}/wp-json${route}?${qs}`)
    if (res.status === 400 && page > 1) break
    if (!res.ok) {
      summary.errors.push(`${route} page ${page}: HTTP ${res.status}`)
      break
    }
    total ??= Number(res.headers.get('x-wp-total') || 0)
    const items = await res.json()
    if (!Array.isArray(items) || items.length === 0) break
    all.push(...items)
    const pages = Number(res.headers.get('x-wp-totalpages') || 1)
    if (page >= pages) break
    page++
  }
  await fs.writeFile(path.join(OUT, 'wp', `${name}.json`), JSON.stringify(all, null, 1))
  summary.collections[name] = { total, saved: all.length }
  console.log(`${name}: ${all.length} saved (X-WP-Total ${total})`)
  return all
}

// ---------- 2. Page captures ----------
async function capturePages(urls) {
  const require = createRequire(path.join(process.env.PW_DIR || process.cwd(), 'package.json'))
  const { chromium } = require('playwright')
  const browser = await chromium.launch()
  const cssSeen = new Map()
  for (const { key, url } of urls) {
    for (const [vp, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, userAgent: UA, deviceScaleFactor: 1 })
      const page = await ctx.newPage()
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => page.goto(url, { waitUntil: 'load', timeout: 90000 }))
        // decline / close cookie banners if present
        for (const sel of ['button:has-text("Decline")', 'button:has-text("Reject")', 'button:has-text("Accept")', '[aria-label="Close"]']) {
          const b = page.locator(sel).first()
          if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await sleep(400) }
        }
        // scroll to load lazy images
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) }
          window.scrollTo(0, 0)
        })
        await sleep(1500)
        const file = path.join(OUT, 'screens', `${key}--${vp}.png`)
        await page.screenshot({ path: file, fullPage: true, type: 'png' })
        if (vp === 'desktop') {
          await fs.writeFile(path.join(OUT, 'html', `${key}.html`), await page.content())
          const info = await page.evaluate(() => ({
            title: document.title,
            height: document.body.scrollHeight,
            css: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href),
            fonts: [...new Set([...document.querySelectorAll('*')].slice(0, 4000).map((e) => getComputedStyle(e).fontFamily))].slice(0, 30),
            colors: [...new Set([...document.querySelectorAll('h1,h2,h3,a,button,header,footer,.elementor-button')].slice(0, 400).flatMap((e) => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]))].slice(0, 40),
          }))
          for (const c of info.css) cssSeen.set(c, true)
          summary.pages.push({ key, url, ...info, css: info.css.length })
        }
        console.log(`captured ${key} ${vp}`)
      } catch (e) {
        summary.errors.push(`capture ${key} ${vp}: ${e.message}`)
        console.log(`FAILED ${key} ${vp}: ${e.message}`)
      }
      await ctx.close()
    }
  }
  await browser.close()
  // save the stylesheets once
  let i = 0
  const index = []
  for (const href of cssSeen.keys()) {
    try {
      const res = await get(href)
      if (!res.ok) continue
      const name = `${String(++i).padStart(3, '0')}-${path.basename(new URL(href).pathname).replace(/[^\w.-]/g, '_')}`
      await fs.writeFile(path.join(OUT, 'css', name), await res.text())
      index.push({ name, href })
    } catch (e) { summary.errors.push(`css ${href}: ${e.message}`) }
  }
  await fs.writeFile(path.join(OUT, 'css', 'index.json'), JSON.stringify(index, null, 1))
}

// ---------- main ----------
for (const d of ['wp', 'screens', 'html', 'css']) await fs.mkdir(path.join(OUT, d), { recursive: true })

const root = await (await get(`${BASE}/wp-json/`)).json()
await fs.writeFile(path.join(OUT, 'wp', 'root.json'), JSON.stringify({ name: root.name, description: root.description, url: root.url, home: root.home, namespaces: root.namespaces, routes: Object.keys(root.routes || {}) }, null, 1))
const types = await (await get(`${BASE}/wp-json/wp/v2/types`)).json()
await fs.writeFile(path.join(OUT, 'wp', 'types.json'), JSON.stringify(types, null, 1))

const posts = await dumpCollection('posts', '/wp/v2/posts')
const pages = await dumpCollection('pages', '/wp/v2/pages')
const cats = await dumpCollection('categories', '/wp/v2/categories')
await dumpCollection('tags', '/wp/v2/tags')
const users = await dumpCollection('users', '/wp/v2/users')
await dumpCollection('media', '/wp/v2/media')
// any other public custom post types (podcasts, issues, etc.)
for (const [slug, t] of Object.entries(types)) {
  if (['post', 'page', 'attachment', 'nav_menu_item', 'wp_block', 'wp_template', 'wp_template_part', 'wp_navigation', 'wp_global_styles', 'wp_font_family', 'wp_font_face', 'elementor_library'].includes(slug)) continue
  if (t.rest_base && t.rest_namespace === 'wp/v2') await dumpCollection(`type-${slug}`, `/wp/v2/${t.rest_base}`).catch((e) => summary.errors.push(`${slug}: ${e.message}`))
}

// page list to capture: home, every published page, plus sample post / category / author / tag / search / 404
const urls = [{ key: 'home', url: `${BASE}/` }]
for (const p of pages) urls.push({ key: `page-${p.slug}`, url: p.link })
const byCount = [...cats].sort((a, b) => b.count - a.count)
if (posts[0]) urls.push({ key: 'post-latest', url: posts[0].link })
const interview = posts.find((p) => /interview/i.test(p.title?.rendered || ''))
if (interview) urls.push({ key: 'post-interview', url: interview.link })
for (const c of byCount.slice(0, 2)) urls.push({ key: `category-${c.slug}`, url: c.link })
const author = users.find((u) => u.slug === 'sk-uddin') || users[0]
if (author) urls.push({ key: `author-${author.slug}`, url: author.link })
urls.push({ key: 'search', url: `${BASE}/?s=women` })
urls.push({ key: 'not-found', url: `${BASE}/this-page-does-not-exist-xyz/` })
await fs.writeFile(path.join(OUT, 'capture-list.json'), JSON.stringify(urls, null, 1))
await capturePages(urls)

summary.finished = new Date().toISOString()
await fs.writeFile(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1))
console.log(JSON.stringify(summary.collections, null, 1))
console.log(`errors: ${summary.errors.length}`)
