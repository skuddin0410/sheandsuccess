/**
 * Builds a Foundation section's final HTML: the fixed layout with its editable texts, links and pictures
 * filled in. Pure function (no Payload), unit-tested in ../__tests__/sites.test.ts.
 *
 * Markers in a template: ⟦n⟧ text · ⟦n:href⟧ link · ⟦n:src⟧ / ⟦n:srcset⟧ / ⟦n:alt⟧ picture.
 * Every value is HTML-escaped; links must be https://, a site path, mailto: or tel:.
 */
import { imgOf, obj, rows, srcsetOf, str, type Doc } from '../common'

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const SAFE_URL = /^(https?:\/\/|\/|#|mailto:|tel:)/i

export function renderSection(section: Doc, base: string): string {
  const template = str(section?.template)
  if (!template) return ''
  const slots = new Map(rows<Doc>(section.slots).map((s) => [str(s.key), s]))
  return template.replace(/⟦([\w-]+)(?::(href|src|srcset|alt))?⟧/g, (_m, key: string, part?: string) => {
    const s = slots.get(key)
    if (!s) return ''
    if (!part) return esc(str(s.text))
    if (part === 'href') {
      const u = str(s.href).trim()
      return esc(SAFE_URL.test(u) ? u : '#')
    }
    const media = obj(s.image)
    if (part === 'alt') return esc(str(s.alt) || str(media?.alt))
    if (part === 'src') return esc(imgOf(media, base)?.src || '')
    return esc(srcsetOf(media, base))
  })
}

/** Removes the part between <!--ss:name--> and <!--/ss:name--> (markers included), or replaces its inside. */
export function replaceMarked(html: string, name: string, inner: string | null): string {
  const re = new RegExp(`<!--ss:${name}-->[\\s\\S]*?<!--/ss:${name}-->`, 'g')
  return html.replace(re, inner === null ? '' : `<!--ss:${name}-->${inner}<!--/ss:${name}-->`)
}

export type StoryCard = { slug: string; title: string; summary: string; category: string; minutes: number; image: string; alt: string }

const ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M6 3L11 8L6 13" stroke="CurrentColor" stroke-width="1.5"/>\n</svg>'
const meta = (s: StoryCard, cls: string) =>
  `<div class="${cls}">${s.category ? `<div class="tag"><div>${esc(s.category)}</div></div>` : ''}<div class="text-size-small">${s.minutes} min read</div></div>`
const readMore = `<div class="button-group"><div class="button is-link is-icon"><div>Read more</div><div class="icon-embed-xxsmall w-embed">${ARROW}</div></div></div>`

/** Same markup as the site's story cards (Eleventy macros card12 / card44). */
export const card12 = (s: StoryCard) =>
  `<div class="blog12_item"><a href="/stories/${esc(s.slug)}" class="blog12_item-link w-inline-block"><div class="margin-bottom margin-small"><div class="blog12_image-wrapper"><img alt="${esc(s.alt)}" src="${esc(s.image || '/images/69dac9730b3a08d1624a7583-relume-883893.jpeg')}" loading="lazy" class="blog12_image"/></div></div><div class="margin-bottom margin-xsmall">${meta(s, 'blog12_meta-wrapper')}</div><div class="margin-bottom margin-xxsmall"><h3 class="heading-style-h5">${esc(s.title)}</h3></div><div class="text-size-regular">${esc(s.summary)}</div><div class="margin-top margin-small">${readMore}</div></a></div>`
export const card44 = (s: StoryCard) =>
  `<div class="blog44_item"><a href="/stories/${esc(s.slug)}" class="blog44_item-link w-inline-block"><div class="blog44_image-wrapper"><img alt="${esc(s.alt)}" src="${esc(s.image || '/images/69dac970e7a99463b736a4ed-relume-883898.jpeg')}" loading="lazy" class="blog44_image"/></div><div class="blog44_item-content"><div class="blog44_item-content-top"><div class="margin-bottom margin-xsmall">${meta(s, 'blog44_meta-wrapper')}</div><div class="margin-bottom margin-xxsmall"><h3 class="heading-style-h5">${esc(s.title)}</h3></div><div class="text-size-regular">${esc(s.summary)}</div></div><div class="margin-top margin-small">${readMore}</div></div></a></div>`

/** Stories page: with real stories, they replace the sample cards (first four on top, the rest below). */
export function withStories(sectionsHtml: string[], stories: StoryCard[]): string[] {
  if (!stories.length) return sectionsHtml
  return sectionsHtml
    .map((h) => {
      let out = replaceMarked(h, 'filter', null)
      out = replaceMarked(out, 'list12', stories.slice(0, 4).map(card12).join(''))
      if (stories.length <= 4) out = replaceMarked(out, 'blog44', null)
      else out = replaceMarked(out, 'list44', stories.slice(4).map(card44).join(''))
      return out
    })
    .filter(Boolean)
}

/** Reading time like the old site: words / 220, at least 1 minute. */
export const readMinutes = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220))
