import React, { useEffect, useRef, useState } from 'react'

import { Arr } from './Arr'
import { TOPICS } from './pick'

/** Phone and tablet menu: search, seven choices (Tools, Topics and About open in place) and Subscribe. */
const ITEMS: { label: string; href?: string; items?: [string, string][] }[] = [
  { label: 'Latest', href: '/latest/' },
  { label: 'Interviews', href: '/category/email-interview/' },
  { label: 'Tools & local guides', items: [['Free calculators', '/#tools'], ['Find funding near you', '/#funding'], ['All 13 local guides', '/tools/#provinces']] },
  { label: 'Magazine', href: '/magazine/' },
  { label: 'Podcast', href: '/podcast/' },
  { label: 'Topics', items: [...TOPICS.map((t): [string, string] => [t.label, t.href]), ['Business Woman of the Month', '/category/business-woman-of-the-month/'], ['Latest news', '/category/latest-news/']] },
  { label: 'About', items: [['About She & Success', '/about-us/'], ['Meet the founders', '/meet-the-founders/'], ['Contact', '/contact-us/'], ['Pitch a story', '/contact-us/?topic=story'], ['Advertise', '/advertise-with-us/'], ['Partners', '/strategic-partners/'], ['Awards', 'https://sheandsuccessawards.ca/'], ['Foundation', 'https://sheandsuccessfoundation.ca/']] },
]

export function PhoneMenu({ onClose, onSearch, go }: { onClose: () => void; onSearch: (q: string) => void; go: (href: string) => void }) {
  const [open, setOpen] = useState('')
  const [q, setQ] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>('.pm-x')?.focus()
    const old = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = old
      back?.focus?.()
    }
  }, [])
  /** Keep the Tab key inside the open menu. */
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const f = [...(box.current?.querySelectorAll<HTMLElement>('a[href],button,input') || [])]
    const a = document.activeElement
    if (e.shiftKey && a === f[0]) (e.preventDefault(), f[f.length - 1].focus())
    else if (!e.shiftKey && a === f[f.length - 1]) (e.preventDefault(), f[0].focus())
  }
  const link = (href: string) => (e: React.MouseEvent) => {
    if (/^https?:/.test(href)) return onClose()
    e.preventDefault()
    onClose()
    go(href)
  }
  return (
    <div className="pm" role="dialog" aria-modal="true" aria-label="Menu" ref={box} onKeyDown={trap}>
      <div className="pm-top">
        <a href="/" onClick={link('/')} aria-label="She & Success Magazine, home">
          <img src="/design/logo-light.png" alt="" width={184} height={69} />
        </a>
        <button type="button" className="pm-x" onClick={onClose} aria-label="Close menu">
          ×
        </button>
      </div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) onSearch(q.trim())
        }}
      >
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the magazine" aria-label="Search the magazine" enterKeyHint="search" />
      </form>
      <nav aria-label="Menu">
        {ITEMS.map((m) =>
          m.items ? (
            <div key={m.label}>
              <button type="button" aria-expanded={open === m.label} onClick={() => setOpen(open === m.label ? '' : m.label)}>
                {m.label} <span aria-hidden="true">{open === m.label ? '–' : '+'}</span>
              </button>
              {open === m.label ? (
                <div className="pm-sub">
                  {m.items.map(([t, href]) => (
                    <a key={t} href={href} onClick={link(href)}>
                      {t}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <a key={m.label} href={m.href} onClick={link(m.href!)}>
              {m.label} <span aria-hidden="true">→</span>
            </a>
          ),
        )}
      </nav>
      <a className="hm-btn pm-cta" href="/newsletter/" onClick={link('/newsletter/')}>
        Subscribe free <Arr />
      </a>
    </div>
  )
}
