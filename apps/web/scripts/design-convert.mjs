// Converts the design's index.html template (sc-if / sc-for / {{ }} runtime) into a React view.
// Usage: node convert.mjs <index.html> <out View.tsx> <out hover.css>
import fs from 'fs'
import { parseFragment } from 'parse5'

const [, , inFile, outTsx, outCss] = process.argv
const src = fs.readFileSync(inFile, 'utf8')
// The page markup: from the first <div ...min-height:100vh...> to just before </x-dc>.
const start = src.indexOf('<div style="min-height:100vh')
const end = src.indexOf('</x-dc>')
// Small, named edits to the design before converting (live data instead of fixed text, real asset paths).
const PATCHES = [
  ['<span style="font-weight:600;color:#fff">Friday, December 4, 2026</span>', '<span style="font-weight:600;color:#fff">{{ today }}</span>'],
  ['>November 2026 issue</h3>', '>{{ issueMonth }} issue</h3>'],
  ['>Read on Issuu</a>', '>Read the issue</a>'],
  // Article "About the author" box: the article's own author (the design showed Kripa Anand's for one story).
  ['<img src="https://sheandsuccess.ca/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-08-at-12.46.32-PM-1-300x300.jpeg" alt="Kripa Anand"', '<img src="{{ art.authorImg }}" alt="{{ art.author }}"'],
  ['<strong style="font-size:18px;font-weight:600">Kripa Anand</strong>', '<strong style="font-size:18px;font-weight:600">{{ art.author }}</strong>'],
  [/>Kripa Anand is the Founder &amp; Editor of She &amp; Success Business Magazine, an entrepreneur[^<]*<\/p>/, '>{{ art.authorBio }}</p>'],
  // Added view (not in the design): other CMS pages such as the privacy policy, in the article's styles.
  ['<sc-if value="{{ showList }}"', `<sc-if value="{{ showDoc }}" hint-placeholder-val="{{ false }}">
  <article data-screen-label="Page" style="max-width:1240px;margin:0 auto;padding:28px 20px 96px;display:flex;flex-direction:column;gap:22px">
    <nav aria-label="Breadcrumb" style="font-size:16px;color:#6E675C;display:flex;gap:8px;flex-wrap:wrap"><a href="#" onClick="{{ goHome }}" style="color:#6E675C">Home</a><span>/</span><span style="color:#3E3C3D">{{ doc.title }}</span></nav>
    <h1 style="font-family:'Cormorant Garamond',Georgia,serif;margin:0;font-size:clamp(38px,4.2vw,60px);line-height:1.08;font-weight:600;letter-spacing:-.01em;color:#3E3C3D;text-wrap:balance;border-bottom:1px solid #E3DACA;padding-bottom:22px">{{ doc.title }}</h1>
    <div style="max-width:720px;display:flex;flex-direction:column;gap:18px;font-family:Lora,Georgia,serif;font-size:19px;line-height:1.7;color:#3E3C3D">{{ docHtml }}</div>
  </article>
</sc-if>

<sc-if value="{{ showList }}"`],
]
let html = src.slice(start, end)
for (const [a, b] of PATCHES) {
  if (typeof a === 'string' ? !html.includes(a) : !a.test(html)) throw new Error('Patch target missing: ' + a)
  html = typeof a === 'string' ? html.split(a).join(b) : html.replace(a, b)
}
// WordPress images -> the same files in the CMS media library (see RENAMED in src/design/data.ts).
const MEDIA = 'https://hnspmjkodhlefntvsvrw.supabase.co/storage/v1/object/public/media/'
const RENAMED = { 'WhatsApp-Image-2025-10-08-at-12.46.32-PM-1-300x300.jpeg': 'WhatsApp-Image-2025-10-08-at-12.46.32-PM-1.jpeg' }
html = html.replace(/https:\/\/sheandsuccess\.ca\/wp-content\/uploads\/\d{4}\/\d{2}\/([^"'\s)]+)/g, (_, f) => MEDIA + (RENAMED[f] || f))
html = html.replace(/(src|href)="assets\//g, '$1="/design/').replace(/\/design\/(cover-[a-z]+-\d+)\.png/g, '/design/$1.webp').replace(/<(\/?)select\b/g, '<$1sc-raw-select')

const frag = parseFragment(html, { sourceCodeLocationInfo: true })

const EVENT = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onsubmit: 'onSubmit', onkeydown: 'onKeyDown', onmousedown: 'onMouseDown', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onfocus: 'onFocus', onblur: 'onBlur' }
const RENAME = { class: 'className', for: 'htmlFor', novalidate: 'noValidate', allowfullscreen: 'allowFullScreen', autocomplete: 'autoComplete', inputmode: 'inputMode', autofocus: 'autoFocus', readonly: 'readOnly', tabindex: 'tabIndex', maxlength: 'maxLength', viewbox: 'viewBox', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'text-anchor': 'textAnchor', 'font-family': 'fontFamily', 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule' }
const BOOL = new Set(['noValidate', 'allowFullScreen', 'autoFocus', 'readOnly', 'disabled', 'required', 'checked', 'hidden'])
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'col', 'embed', 'wbr'])
const NO_WS = new Set(['select', 'svg', 'ol', 'ul', 'tr', 'tbody', 'thead', 'table', 'option', 'textarea'])

const hovers = new Map()
const hoverClass = (css) => {
  if (!hovers.has(css)) hovers.set(css, 'h' + hovers.size.toString(36))
  return hovers.get(css)
}

const kebabToCamel = (p) => p.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
const cssToObj = (css) => {
  const o = {}
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':')
    if (i < 0) continue
    const prop = decl.slice(0, i).trim()
    o[prop.startsWith('--') ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim()
  }
  return o
}

// Expression for a {{ path }} in the current loop scope.
const expr = (raw, scope) => {
  const p = raw.trim()
  if (p === 'true' || p === 'false') return p
  if (/^-?\d+(\.\d+)?$/.test(p)) return p
  if (!/^[A-Za-z_$][\w$]*(\.[\w$]+)*$/.test(p)) throw new Error('Unsupported expression: ' + p)
  const segs = p.split('.')
  const head = scope.includes(segs[0]) ? segs[0] : 'v.' + segs[0]
  return [head, ...segs.slice(1)].join('?.')
}
const whole = (s) => s.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/)
const interp = (s, scope) => {
  if (!s.includes('{{')) return null
  const parts = s.split(/\{\{([\s\S]+?)\}\}/g)
  return '`' + parts.map((x, i) => (i & 1 ? '${Q(' + expr(x, scope) + ')}' : x.replace(/[`\\$]/g, (c) => '\\' + c))).join('') + '`'
}

// Original attribute names (parse5 lowercases them).
const origAttrs = (node) => {
  const loc = node.sourceCodeLocation
  if (!loc || !loc.attrs) return node.attrs.map((a) => ({ name: a.name, value: a.value }))
  return node.attrs.map((a) => {
    const l = loc.attrs[a.name]
    const text = l ? html.slice(l.startOffset, l.endOffset) : a.name
    const name = text.split('=')[0].trim()
    return { name, value: a.value }
  })
}

const ind = (n) => '  '.repeat(n)

function attrsOf(node, scope) {
  const tag = node.tagName
  const out = []
  const classes = []
  for (const { name: rawName, value } of origAttrs(node)) {
    if (rawName.startsWith('hint-')) continue
    if (rawName === 'style-hover') {
      classes.push(JSON.stringify(hoverClass(value)))
      continue
    }
    if (rawName.startsWith('style-')) throw new Error('Unsupported pseudo ' + rawName)
    let key = rawName
    const low = rawName.toLowerCase()
    if (low.startsWith('on')) key = EVENT[low] || 'on' + rawName[2].toUpperCase() + rawName.slice(3)
    else if (RENAME[low]) key = RENAME[low]
    if (key === 'onInput' && (tag === 'input' || tag === 'textarea')) key = 'onChange'
    if (key === 'className') {
      classes.push(whole(value) ? expr(whole(value)[1], scope) : interp(value, scope) || JSON.stringify(value))
      continue
    }
    let js
    const w = whole(value)
    // <a href="#..." onClick="{{ fn }}">: use the real address the handler carries (fn.href), for crawlers and new tabs.
    if (key === 'href' && tag === 'a' && value.startsWith('#')) {
      const oc = origAttrs(node).find((x) => x.name.toLowerCase() === 'onclick')
      if (oc && whole(oc.value)) {
        out.push(`href={(${expr(whole(oc.value)[1], scope)} as any)?.href || ${JSON.stringify(value)}}`)
        continue
      }
    }
    if (key === 'style') {
      if (w) js = `S(${expr(w[1], scope)})`
      else if (value.includes('{{')) js = `S(${interp(value, scope)})`
      else js = JSON.stringify(cssToObj(value))
    } else if (w) {
      js = expr(w[1], scope)
      if (key === 'value') js = `V(${js})`
      if (key === 'checked') js = `!!(${js})`
    } else if (value.includes('{{')) js = interp(value, scope)
    else if (value === '' && BOOL.has(key)) js = 'true'
    else if (['rows', 'cols', 'tabIndex', 'maxLength'].includes(key) && /^\d+$/.test(value)) js = value
    else js = JSON.stringify(value)
    out.push(`${key}={${js}}`)
  }
  if (classes.length) out.push(`className={cx(${classes.join(', ')})}`)
  return out
}

function kids(node, scope, depth, parentTag) {
  const res = []
  for (const c of node.childNodes || []) {
    const r = walk(c, scope, depth, parentTag)
    if (r) res.push(r)
  }
  return res
}

function walk(node, scope, depth, parentTag) {
  if (node.nodeName === '#comment') return null
  if (node.nodeName === '#text') {
    const t = node.value
    if (!t.includes('{{')) {
      if (!t.trim()) {
        if (!t.includes(' ') || NO_WS.has(parentTag)) return null
        return ind(depth) + '{" "}'
      }
      return ind(depth) + '{' + JSON.stringify(t.replace(/\s+/g, ' ')) + '}'
    }
    const parts = t.split(/\{\{([\s\S]+?)\}\}/g)
    return parts
      .map((p, i) => (i & 1 ? ind(depth) + `{T(${expr(p, scope)})}` : p.trim() || (p.includes(' ') && !NO_WS.has(parentTag)) ? ind(depth) + '{' + JSON.stringify(p.replace(/\s+/g, ' ')) + '}' : null))
      .filter(Boolean)
      .join('\n')
  }
  const tag = node.tagName === 'sc-raw-select' ? 'select' : node.tagName
  if (tag === 'sc-if') {
    const val = node.attrs.find((a) => a.name === 'value').value
    const e = expr(whole(val)[1], scope)
    const body = kids(node, scope, depth + 2, parentTag)
    // Header variants for wide/narrow screens: both are rendered and CSS picks one (no flash on phones).
    if (e === 'v.wide' || e === 'v.narrow') {
      return `${ind(depth)}<div className="${e === 'v.wide' ? 'ss-wide' : 'ss-narrow'}">\n${body.join('\n')}\n${ind(depth)}</div>`
    }
    return `${ind(depth)}{${e} ? (\n${ind(depth + 1)}<>\n${body.join('\n')}\n${ind(depth + 1)}</>\n${ind(depth)}) : null}`
  }
  if (tag === 'sc-for') {
    const list = expr(whole(node.attrs.find((a) => a.name === 'list').value)[1], scope)
    const as = (node.attrs.find((a) => a.name === 'as') || { value: 'item' }).value
    const iv = 'i' + depth
    const body = kids(node, [...scope, as], depth + 2, parentTag)
    return `${ind(depth)}{L(${list}).map((${as}: any, ${iv}: number) => (\n${ind(depth + 1)}<Fragment key={${iv}}>\n${body.join('\n')}\n${ind(depth + 1)}</Fragment>\n${ind(depth)}))}`
  }
  if (tag.includes('-')) throw new Error('Unknown custom tag ' + tag)
  const a = attrsOf(node, scope)
  const open = `${ind(depth)}<${tag}${a.length ? ' ' + a.join(' ') : ''}`
  if (VOID.has(tag)) return open + ' />'
  const inner = kids(node.content || node, scope, depth + 1, tag)
  if (!inner.length) return open + `></${tag}>`
  return `${open}>\n${inner.join('\n')}\n${ind(depth)}</${tag}>`
}

const body = kids(frag, [], 3, 'div')
const tsx = `/* eslint-disable */
// GENERATED by scripts/design-convert.mjs from the She & Success design (index.html). Do not edit by hand:
// change the design template and run \`pnpm --filter @sheandsuccess/web design:convert\`.
import { Fragment } from 'react'

import { cx, L, Q, S, T, V } from './runtime'

export function View({ v }: { v: any }) {
  return (
    <>
${body.join('\n')}
    </>
  )
}
`
fs.writeFileSync(outTsx, tsx)
const css = [...hovers].map(([c, cls]) => `.${cls}:hover{${c.split(';').map((d) => d.trim()).filter(Boolean).map((d) => (/!important$/.test(d) ? d : d + ' !important')).join(';')}}`).join('\n')
fs.writeFileSync(outCss, `/* GENERATED hover styles from the design (style-hover). */\n${css}\n`)
console.log('ok', hovers.size, 'hover classes,', tsx.length, 'bytes')
