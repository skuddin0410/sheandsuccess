#!/usr/bin/env node
/**
 * Re-checks only the addresses that failed in the last full site check (verify-results branch), on
 * both the new site and WordPress (GET only), so real regressions are separated from addresses that
 * are broken on WordPress too (typos, deleted categories, junk links Google once saw).
 *
 *   SITE=... node scripts/recheck-failures.mjs out-prev/verify-report.json
 * Writes out/recheck.md and out/recheck.json.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = (process.env.SITE || 'https://main.d27a02b6qfwbl2.amplifyapp.com').replace(/\/$/, '')
const WP = 'https://canadiansme.ca'
const prev = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const paths = prev.notOk.map((r) => r.path)

async function final(base, path) {
  let url = base + encodeURI(path)
  const chain = []
  for (let hop = 0; hop < 8; hop++) {
    let r
    try {
      r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60000), headers: { 'User-Agent': 'CanadianSME-migration-check/1.0' } })
    } catch (e) {
      return { status: 0, chain, error: String(e.message || e) }
    }
    const loc = r.headers.get('location')
    if (r.status >= 300 && r.status < 400 && loc) {
      const to = new URL(loc, url)
      chain.push(to.host === new URL(url).host ? to.pathname : to.href)
      url = to.href
      continue
    }
    return { status: r.status, final: new URL(url).pathname, host: new URL(url).host, chain }
  }
  return { status: 'loop', chain }
}

async function pool(items, n, fn) {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]) }))
}

const rows = []
await pool(paths, 3, async (p) => {
  const [site, wp] = [await final(SITE, p), await final(WP, p)]
  rows.push({ path: p, site, wp, regression: site.status !== 200 && wp.status === 200 })
})
mkdirSync('out', { recursive: true })
writeFileSync('out/recheck.json', JSON.stringify(rows, null, 1))
const reg = rows.filter((r) => r.regression)
const fixed = rows.filter((r) => r.site.status === 200)
const both = rows.filter((r) => r.site.status !== 200 && r.wp.status !== 200)
const md = [
  `# Re-check of ${rows.length} failing addresses`,
  `- Now loading on the new site: ${fixed.length}`,
  `- Broken on WordPress too (not a migration problem): ${both.length}`,
  `- **Load on WordPress but not on the new site: ${reg.length}**`,
  '',
  ...reg.map((r) => `- ${r.path} | site ${r.site.status} ${(r.site.chain || []).join(' → ')} | WP 200 at ${r.wp.final}${r.wp.chain.length ? ' via ' + r.wp.chain.join(' → ') : ''}`),
].join('\n')
writeFileSync('out/recheck.md', md)
console.log(md)
