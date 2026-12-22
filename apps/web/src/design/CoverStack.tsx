'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

export type StackIssue = { url: string; month: string; cover: string; title?: string }

/**
 * Homepage hero: the newest magazine issues as a fanned stack of covers. Every few seconds the front
 * cover lifts off to the side and slides to the back, bringing the next issue forward (like shuffling
 * a deck). Hovering pauses and opens the fan; clicking a back cover brings it forward; clicking the
 * front cover opens that issue on read.canadiansme.ca. No motion for visitors who ask for less.
 */
export function CoverStack({ issues }: { issues: StackIssue[] }) {
  const list = issues.slice(0, 3)
  const n = list.length
  const [order, setOrder] = useState(() => list.map((_, i) => i)) // order[0] is the front cover
  const [leaving, setLeaving] = useState(-1)
  const [hover, setHover] = useState(false)
  const reduced = useRef(false)
  const busy = useRef(false)
  const orderRef = useRef(order)
  orderRef.current = order

  useEffect(() => {
    reduced.current = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  }, [])

  /** Send the front cover to the back (two steps: lift out, then tuck behind). */
  const shuffle = useCallback(() => {
    if (busy.current || n < 2) return
    busy.current = true
    setLeaving(orderRef.current[0])
    window.setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]])
      window.setTimeout(() => {
        setLeaving(-1)
        busy.current = false
      }, 60)
    }, 520)
  }, [n])

  useEffect(() => {
    if (n < 2) return
    const t = window.setInterval(() => {
      if (!hover && !reduced.current && !document.hidden) shuffle()
    }, 3800)
    return () => window.clearInterval(t)
  }, [hover, n, shuffle])

  const bringForward = (i: number) => setOrder((o) => [i, ...o.filter((x) => x !== i)])

  if (!n) return null

  // Resting places by depth (0 = front). Hover fans the stack out a little further.
  const spread = hover ? 1.35 : 1
  const place = (depth: number): CSSProperties => {
    const x = [0, 30, -30][depth] * spread
    const r = [-3, 7, -11][depth] * (hover ? 1.15 : 1)
    const s = [1, 0.9, 0.84][depth]
    return { transform: `translateX(${x}%) rotate(${r}deg) scale(${s})`, zIndex: 10 - depth, filter: depth ? `brightness(${depth === 1 ? 0.78 : 0.62})` : 'none' }
  }
  const lifted: CSSProperties = { transform: `translate(-78%, -6%) rotate(-16deg) scale(0.96)`, zIndex: 20, filter: 'none' }

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      style={{ justifySelf: 'center', width: 'min(100%, 460px)', padding: '24px 0 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}
    >
      <div style={{ position: 'relative', width: 'min(72%, 320px)', aspectRatio: '773 / 1000' }}>
        {list.map((iss, i) => {
          const depth = order.indexOf(i)
          const front = depth === 0
          const style: CSSProperties = {
            position: 'absolute',
            inset: 0,
            display: 'block',
            borderRadius: 4,
            overflow: 'hidden',
            background: '#2a2620',
            boxShadow: front ? '0 34px 80px rgba(0,0,0,.6)' : '0 18px 44px rgba(0,0,0,.45)',
            transformOrigin: '50% 85%',
            transition: 'transform .55s cubic-bezier(.2,.75,.25,1), filter .55s ease, box-shadow .55s ease',
            cursor: 'pointer',
            ...(leaving === i ? lifted : place(depth)),
          }
          return (
            <a
              key={iss.cover}
              href={iss.url}
              target="_blank"
              rel="noopener"
              aria-label={`Read the ${iss.month} issue`}
              tabIndex={front ? 0 : -1}
              onClick={(e) => {
                if (!front) {
                  e.preventDefault()
                  bringForward(i)
                }
              }}
              style={style}
            >
              <img src={iss.cover} alt={`She & Success, ${iss.month} issue`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }} />
            </a>
          )
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 16, color: '#E3DACA' }}>
        {list.map((iss, i) => {
          const on = order[0] === i
          return (
            <button
              key={iss.cover}
              type="button"
              onClick={() => bringForward(i)}
              aria-pressed={on}
              style={{ border: 0, background: 'transparent', padding: '4px 2px', font: 'inherit', fontSize: 16, letterSpacing: '.16em', textTransform: 'uppercase', cursor: 'pointer', color: on ? '#E8C877' : 'rgba(227,218,202,.6)', borderBottom: `2px solid ${on ? '#E8C877' : 'transparent'}`, transition: 'color .3s, border-color .3s' }}
            >
              {iss.month.replace(/ \d{4}$/, '').slice(0, 3)}
            </button>
          )
        })}
        <span style={{ color: 'rgba(227,218,202,.6)' }}>· {list[order[0]]?.month}</span>
      </div>
    </div>
  )
}
