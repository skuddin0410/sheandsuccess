import { createElement } from 'react'

/**
 * Shows a ready-made HTML element (built and escaped by the CMS) with its own outer tag, so the page keeps
 * exactly the structure the design's CSS expects (no extra wrapper element).
 */
export default function Raw({ html }: { html: string }) {
  const m = /^\s*<([a-z][a-z0-9]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*>([\s\S]*)<\/\1>\s*$/i.exec(html || '')
  if (!m) return <div dangerouslySetInnerHTML={{ __html: html || '' }} />
  const [, tag, attrText, inner] = m
  const props: Record<string, unknown> = { dangerouslySetInnerHTML: { __html: inner } }
  for (const a of attrText.matchAll(/([^\s=>]+)(?:="([^"]*)")?/g)) {
    const name = a[1]
    const value = (a[2] ?? '').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    if (name === 'class') props.className = value
    else if (name === 'style') continue // none of the design's outer elements use inline style
    else if (name === 'for') props.htmlFor = value
    else props[name] = value
  }
  return createElement(tag.toLowerCase(), props)
}
