import { isValidElement, type CSSProperties, type ReactNode } from 'react'

/**
 * The few helpers the generated View.tsx needs. They copy what the design's template runtime did
 * (support.js), so the converted page behaves the same: missing values render as nothing, inline
 * style strings become style objects, and so on.
 */

const kebabToCamel = (p: string) => p.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
const cache = new Map<string, CSSProperties>()

/** "color:red;font-size:16px" -> { color: 'red', fontSize: '16px' } (a style object is passed through). */
export function S(css: unknown): CSSProperties | undefined {
  if (css == null) return undefined
  if (typeof css !== 'string') return css as CSSProperties
  const hit = cache.get(css)
  if (hit) return hit
  const o: Record<string, string> = {}
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':')
    if (i < 0) continue
    const prop = decl.slice(0, i).trim()
    o[prop.startsWith('--') ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim()
  }
  if (cache.size > 2000) cache.clear()
  cache.set(css, o)
  return o
}

/** Text for {{ value }}: elements and lists as they are, null/undefined/true/false as nothing. */
export function T(v: unknown): ReactNode {
  if (v === undefined || v === null || typeof v === 'boolean') return null
  if (isValidElement(v) || Array.isArray(v)) return v as ReactNode
  return String(v)
}

/** Value inside an attribute with other text around it. */
export const Q = (v: unknown) => (v === undefined || v === null ? '' : String(v))

/** Form field value (never undefined, so inputs stay controlled). */
export const V = (v: unknown) => (v === undefined || v === null ? '' : (v as string))

/** A list for sc-for (anything else renders nothing). */
export const L = (v: unknown): any[] => (Array.isArray(v) ? v : [])

export const cx = (...c: unknown[]) => c.filter((x) => typeof x === 'string' && x).join(' ') || undefined
