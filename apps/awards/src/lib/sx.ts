import type { CSSProperties } from 'react'

/**
 * Inline styles written exactly as in the design file ("display:flex;gap:12px"), turned into a React
 * style object. Keeping the design's CSS text verbatim is what keeps the pages pixel-identical to it.
 * Later declarations win, as in CSS ("font-size:13px;font-size:16px" -> 16px).
 */
const memo = new Map<string, CSSProperties>()

const camel = (prop: string) =>
  prop.startsWith('--') ? prop : prop.replace(/^-(webkit|moz|ms)-/, (_, v: string) => v[0].toUpperCase() + v.slice(1) + '-').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())

export function sx(css: string, extra?: CSSProperties): CSSProperties {
  let base = memo.get(css)
  if (!base) {
    base = {}
    // Split on ; that are not inside parentheses (gradients, rgba(), cubic-bezier()).
    let depth = 0
    let cur = ''
    const decls: string[] = []
    for (const ch of css) {
      if (ch === '(') depth++
      if (ch === ')') depth--
      if (ch === ';' && depth === 0) {
        decls.push(cur)
        cur = ''
      } else cur += ch
    }
    decls.push(cur)
    for (const d of decls) {
      const i = d.indexOf(':')
      if (i < 0) continue
      const k = d.slice(0, i).trim()
      const v = d.slice(i + 1).trim()
      if (k && v) (base as Record<string, string>)[camel(k)] = v
    }
    memo.set(css, base)
  }
  return extra ? { ...base, ...extra } : base
}
