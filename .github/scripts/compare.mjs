// Old vs new: screenshots of the same pages on the WordPress site and on the new site (running locally
// in the workflow), plus a status check of every address in the new sitemap and every WordPress address.
// Usage: node compare.mjs <oldBase> <newBase> <outDir>   (PW_DIR = folder with playwright installed)
import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const [OLD, NEW, OUT] = process.argv.slice(2)
const require = createRequire(path.join(process.env.PW_DIR || process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const PAGES = [
  ['home', '/'],
  ['article', '/the-courage-to-be-heard-julie-blue-on-voice-creativity-and-connection/'],
  ['category', '/category/email-interview/'],
  ['category-nested', '/category/industry/women-in-tech/'],
  ['author', '/author/sk-uddin/'],
  ['about', '/about-us/'],
  ['podcast', '/podcast/'],
  ['contact', '/contact-us/'],
  ['subscription', '/subscription/'],
  ['ontario', '/ontario/'],
  ['media-partners', '/media-partners/'],
  ['search', '/?s=women'],
  ['privacy', '/privacy-policy/'],
  ['not-found', '/this-page-does-not-exist-xyz/'],
]

async function shoot(browser, base, p, file, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  try {
    await page.goto(base + p, { waitUntil: 'networkidle', timeout: 120000 }).catch(() => page.goto(base + p, { waitUntil: 'load', timeout: 120000 }))
    for (const sel of ['button:has-text("Decline")', 'button:has-text("Reject")', 'button:has-text("Accept")']) {
      const b = page.locator(sel).first()
      if (await b.isVisible().catch(() => false)) await b.click().catch(() => {})
    }
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 100))
      }
      window.scrollTo(0, 0)
    })
    await sleep(1500)
    await page.screenshot({ path: file, fullPage: true })
  } catch (e) {
    console.log(`FAILED ${base}${p}: ${e.message}`)
  }
  await ctx.close()
}

await fs.mkdir(path.join(OUT, 'shots'), { recursive: true })
const browser = await chromium.launch()
for (const [key, p] of PAGES) {
  for (const [vp, w] of [['desktop', 1440], ['mobile', 390]]) {
    await shoot(browser, OLD, p, path.join(OUT, 'shots', `${key}--${vp}--old.png`), w)
    await shoot(browser, NEW, p, path.join(OUT, 'shots', `${key}--${vp}--new.png`), w)
    console.log(`shot ${key} ${vp}`)
  }
}
await browser.close()

// Every address: new sitemap + every WordPress article/page/category/author/tag address → status on the new site.
const wp = async (route) => {
  const all = []
  for (let page = 1; ; page++) {
    const r = await fetch(`${OLD}/wp-json/wp/v2/${route}?per_page=100&page=${page}&_fields=link`)
    if (!r.ok) break
    const items = await r.json()
    all.push(...items.map((i) => i.link))
    if (page >= Number(r.headers.get('x-wp-totalpages') || 1)) break
  }
  return all
}
const urls = new Set()
for (const route of ['posts', 'pages', 'categories', 'tags', 'users']) for (const l of await wp(route)) urls.add(new URL(l).pathname)
const results = []
const list = [...urls]
for (let i = 0; i < list.length; i += 8) {
  await Promise.all(
    list.slice(i, i + 8).map(async (p) => {
      try {
        const r = await fetch(NEW + p, { redirect: 'manual' })
        results.push({ path: p, status: r.status, location: r.headers.get('location') || '' })
      } catch (e) {
        results.push({ path: p, status: 0, location: e.message })
      }
    }),
  )
}
results.sort((a, b) => a.path.localeCompare(b.path))
const bad = results.filter((r) => r.status >= 400 || r.status === 0)
await fs.writeFile(path.join(OUT, 'urls.json'), JSON.stringify(results, null, 1))
await fs.writeFile(path.join(OUT, 'url-summary.txt'), `WordPress addresses checked: ${results.length}\nOK (200): ${results.filter((r) => r.status === 200).length}\nRedirect: ${results.filter((r) => r.status >= 300 && r.status < 400).length}\nBroken: ${bad.length}\n${bad.map((b) => `  ${b.status} ${b.path}`).join('\n')}\n`)
console.log(await fs.readFile(path.join(OUT, 'url-summary.txt'), 'utf8'))
