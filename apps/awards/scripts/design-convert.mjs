// Converts the She & Success Awards design (design-src/*.html, the "dc" template format: sc-if / sc-for /
// {{ }} with a DCLogic class per page) into React components in src/design/generated/.
// Usage: pnpm --filter @sheandsuccess/awards design:convert
// Each page keeps the design's own logic class (renderVals etc.) word for word; only the markup is turned into JSX.
import fs from 'fs'
import path from 'path'
import { parseFragment } from 'parse5'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const SRC = path.join(ROOT, 'design-src')
const OUT = path.join(ROOT, 'src/design/generated')
fs.mkdirSync(OUT, { recursive: true })

// page file -> [component name, route, header "current" key]
const PAGES = {
  'index.html': ['Home', '/', 'home'],
  'about.html': ['About', '/about', 'about'],
  'categories.html': ['Categories', '/categories', 'categories'],
  'sponsors-partners.html': ['Sponsorship', '/sponsors-partners', 'sponsorship'],
  'judging-panel.html': ['Judging', '/judging-panel', 'judging'],
  'faq.html': ['Faq', '/faq', 'faq'],
  'contact.html': ['Contact', '/contact', 'contact'],
  'nominate-now.html': ['Nominate', '/nominate-now', ''],
  'privacy.html': ['Privacy', '/privacy', ''],
  'terms-of-service.html': ['Terms', '/terms-of-service', ''],
  '404.html': ['NotFound', '', ''],
  'siteheader.dc.html': ['SiteHeader', null, null],
  'sitefooter.dc.html': ['SiteFooter', null, null],
}

let html = ''
const hovers = new Map()
const hoverClass = (css) => {
  if (!hovers.has(css)) hovers.set(css, 'h' + hovers.size.toString(36))
  return hovers.get(css)
}
const focuses = new Map()
const focusClass = (css) => {
  if (!focuses.has(css)) focuses.set(css, 'f' + focuses.size.toString(36))
  return focuses.get(css)
}
// Relative design links ("about", "./", "assets/…") -> site-absolute ones, so they work from any address.
const absolutize = (s) =>
  s.replace(/\b(href|src)="(?!https?:|mailto:|tel:|#|\/|\{\{|data:)([^"]*)"/g, (_, a, u) => `${a}="${u === './' || u === '' ? '/' : '/' + u.replace(/^\.\//, '')}"`)

const EVENT = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onsubmit: 'onSubmit', onkeydown: 'onKeyDown', onmousedown: 'onMouseDown', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onfocus: 'onFocus', onblur: 'onBlur' }
const RENAME = { class: 'className', for: 'htmlFor', novalidate: 'noValidate', allowfullscreen: 'allowFullScreen', autocomplete: 'autoComplete', inputmode: 'inputMode', autofocus: 'autoFocus', readonly: 'readOnly', tabindex: 'tabIndex', maxlength: 'maxLength', viewbox: 'viewBox', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin', 'text-anchor': 'textAnchor', 'font-family': 'fontFamily', 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule' }
const BOOL = new Set(['noValidate', 'allowFullScreen', 'autoFocus', 'readOnly', 'disabled', 'required', 'checked', 'hidden'])
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'col', 'embed', 'wbr'])
const NO_WS = new Set(['select', 'svg', 'ol', 'ul', 'tr', 'tbody', 'thead', 'table', 'option', 'textarea'])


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
    if (rawName === 'style-focus') {
      classes.push(JSON.stringify(focusClass(value)))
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


const meta = {}
const styles = new Set()
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
for (const [file, [name, route]] of Object.entries(PAGES)) {
  const src = fs.readFileSync(path.join(SRC, file), 'utf8')
  const xs = src.indexOf('<x-dc>') + '<x-dc>'.length
  const xe = src.indexOf('</x-dc>')
  let body = src.slice(xs, xe)
  // <helmet>: page title and meta tags -> Next metadata; <style> -> one shared stylesheet.
  const helmet = (body.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1]
  body = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '')
  for (const st of helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)) for (const l of st[1].split('\n')) if (l.trim()) styles.add(l.trim())
  if (route !== null) {
    const m = (re) => { const x = helmet.match(re); return x ? decode(x[1]) : '' }
    meta[name] = {
      route,
      title: m(/<title>([\s\S]*?)<\/title>/),
      description: m(/<meta name="description" content="([^"]*)"/),
      ogImage: m(/<meta property="og:image" content="([^"]*)"/).replace('https://sheandsuccessawards.ca', ''),
      canonical: m(/<link rel="canonical" href="([^"]*)"/).replace('https://sheandsuccessawards.ca', ''),
      robots: m(/<meta name="robots" content="([^"]*)"/),
    }
  }
  // The header and footer are drawn by the site layout on every page.
  body = body.replace(/<dc-import name="Site(Header|Footer)"[^>]*><\/dc-import>/g, '')
  if (/<dc-import/.test(body)) throw new Error('Unexpected dc-import in ' + file)
  html = absolutize(body.replace(/<(\/?)select\b/g, '<$1sc-raw-select')).trim()

  const scriptM = src.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/)
  let logic = scriptM ? scriptM[1].trim() : 'class Component extends DCLogic {}'
  if (!/^class Component extends DCLogic \{/.test(logic)) throw new Error('Unexpected logic in ' + file)
  // Browser globals go through W (the real window in the browser, a safe stand-in while rendering on the server).
  logic = logic.replace(/\bwindow\b/g, 'W').replace(/(['"])assets\//g, '$1/assets/')

  const frag = parseFragment(html, { sourceCodeLocationInfo: true })
  const jsx = kids(frag, [], 3, 'div')
  const tsx = `// @ts-nocheck
'use client'
/* eslint-disable */
// GENERATED by scripts/design-convert.mjs from design-src/${file}. Do not edit by hand:
// change the design file and run \`pnpm --filter @sheandsuccess/awards design:convert\`.
import React, { Fragment } from 'react'

import { cx, DCLogic, L, Q, S, T, V, W } from '../runtime'

${logic}

function View({ v }: { v: any }) {
  return (
    <>
${jsx.join('\n')}
    </>
  )
}

Component.View = View
export default Component
`
  fs.writeFileSync(path.join(OUT, name + '.tsx'), tsx)
}
fs.writeFileSync(path.join(OUT, 'meta.ts'), `// GENERATED by scripts/design-convert.mjs: each page's title and meta tags from the design.\nexport const META = ${JSON.stringify(meta, null, 2)} as const\n`)
const imp = (d) => (/!important$/.test(d) ? d : d + ' !important')
const rules = (c) => c.split(';').map((d) => d.trim()).filter(Boolean).map(imp).join(';')
const css = [
  '/* GENERATED by scripts/design-convert.mjs: the design pages\' shared styles, hover and focus states. */',
  ...styles,
  ...[...hovers].map(([c, cls]) => `.${cls}:hover{${rules(c)}}`),
  ...[...focuses].map(([c, cls]) => `.${cls}:focus,.${cls}:focus-within{${rules(c)}}`),
].join('\n')
fs.writeFileSync(path.join(OUT, 'design.css'), css + '\n')
console.log('ok', Object.keys(PAGES).length, 'files,', hovers.size, 'hover,', focuses.size, 'focus classes')
