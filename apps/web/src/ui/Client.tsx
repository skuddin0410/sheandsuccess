'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import type { Link as NavLink } from '@sheandsuccess/shared'
import { Icon } from './Icons'

/** ☰ button + slide-out menu (all menu items, sub-items expandable). Also the mobile menu. */
export function OffCanvas({ menu, social }: { menu: NavLink[]; social: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState<number | null>(null)
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button type="button" className="offcanvas-toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
        <Icon name="menu" size={22} />
      </button>
      <div className={`offcanvas-backdrop${open ? ' is-open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`offcanvas${open ? ' is-open' : ''}`} aria-hidden={!open} aria-label="Menu">
        <button type="button" className="offcanvas-close" aria-label="Close menu" onClick={() => setOpen(false)}>
          <Icon name="close" size={22} />
        </button>
        <nav>
          <ul>
            {menu.map((m, i) => (
              <li key={m.label}>
                <div className="oc-row">
                  <Link href={m.href} onClick={() => setOpen(false)}>
                    {m.label}
                  </Link>
                  {m.children?.length ? (
                    <button type="button" aria-label={`${m.label} sub-menu`} aria-expanded={sub === i} onClick={() => setSub(sub === i ? null : i)}>
                      <Icon name="chevron" />
                    </button>
                  ) : null}
                </div>
                {m.children?.length && sub === i ? (
                  <ul>
                    {m.children.map((c) => (
                      <li key={c.label}>
                        <Link href={c.href} onClick={() => setOpen(false)}>
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
        <div className="oc-social">{social}</div>
      </aside>
    </>
  )
}

/** Search icon: opens a search box; searches the site with WordPress's address shape /?s=… */
export function SearchToggle() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (open) ref.current?.focus()
  }, [open])
  return (
    <div className="search-toggle">
      <button type="button" aria-label="Search" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'search'} size={16} />
      </button>
      {open ? (
        <form action="/" method="get" className="search-drop" role="search">
          <input ref={ref} type="search" name="s" placeholder="Search..." aria-label="Search" required />
          <button type="submit" aria-label="Search">
            <Icon name="search" size={16} />
          </button>
        </form>
      ) : null}
    </div>
  )
}

/** Horizontal slider, 3 cards visible on desktop, dots below (Leadership, Artificial Intelligence). */
export function Slider({ children, count }: { children: ReactNode; count: number }) {
  const track = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const [per, setPer] = useState(3)
  useEffect(() => {
    const set = () => setPer(window.innerWidth < 760 ? 1 : window.innerWidth < 1000 ? 2 : 3)
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [])
  const pages = Math.max(1, Math.ceil(count / per))
  const go = (p: number) => {
    const el = track.current
    if (!el) return
    const next = (p + pages) % pages
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setPage(next)
  }
  return (
    <div className="slider">
      <div
        className="slider-track"
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          setPage(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
        }}
      >
        {children}
      </div>
      {pages > 1 ? (
        <div className="slider-dots" role="tablist">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" role="tab" aria-label={`Slide ${i + 1}`} aria-selected={i === page} className={i === page ? 'is-active' : ''} onClick={() => go(i)} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** "Copy link" share button. */
export function CopyLink({ url, label = '' }: { url: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="share-btn s-link"
      aria-label="Copy link"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url)
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        } catch {
          /* clipboard not available */
        }
      }}
    >
      <Icon name="link" size={15} />
      {label ? <span>{done ? 'Copied' : label}</span> : null}
    </button>
  )
}

/** Newsletter form (Subscription page): email, first and last name → CMS → Mailchimp. */
export function SubscribeForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  return (
    <form
      className="subscribe-form"
      onSubmit={async (e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        setState('busy')
        try {
          const r = await fetch('/api/forms/newsletter/', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: f.get('email'), first: f.get('first'), last: f.get('last'), company_website: f.get('company_website'), source: location.pathname }),
          })
          const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string }
          if (r.ok && j.ok) {
            setState('ok')
            setMsg('Thank you! Please check your inbox to confirm your subscription.')
          } else {
            setState('error')
            setMsg(j.error || 'Something went wrong. Please try again.')
          }
        } catch {
          setState('error')
          setMsg('Something went wrong. Please try again.')
        }
      }}
    >
      <input type="email" name="email" placeholder="Email" required aria-label="Email" />
      <input type="text" name="first" placeholder="First Name" required aria-label="First Name" />
      <input type="text" name="last" placeholder="Last Name" aria-label="Last Name" />
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button type="submit" disabled={state === 'busy'}>
        {state === 'busy' ? 'Sending…' : 'Subscribe'}
      </button>
      {msg ? (
        <p className={`form-msg ${state}`} role="status">
          {msg}
        </p>
      ) : null}
    </form>
  )
}

/** Fillout form embed (Contact page): same form as on the WordPress site. */
export function FilloutEmbed({ url }: { url: string }) {
  const m = /\/t\/([A-Za-z0-9]+)/.exec(url)
  const domain = (() => {
    try {
      return new URL(url).hostname
    } catch {
      return 'forms.fillout.com'
    }
  })()
  useEffect(() => {
    if (!m) return
    const s = document.createElement('script')
    s.src = 'https://server.fillout.com/embed/v1/'
    s.async = true
    document.body.appendChild(s)
    return () => {
      s.remove()
    }
  }, [m])
  if (!m) return null
  return <div style={{ width: '100%', minHeight: 500 }} data-fillout-id={m[1]} data-fillout-embed-type="standard" data-fillout-inherit-parameters data-fillout-dynamic-resize data-fillout-domain={domain} />
}

/** Main menu with drop-downs; the current section is shown in gold. */
export function NavMain({ menu }: { menu: NavLink[] }) {
  const path = usePathname() || '/'
  const active = (m: NavLink) => (m.href === '/' ? path === '/' : path.startsWith(m.href) || Boolean(m.children?.some((c) => path.startsWith(c.href))))
  return (
    <nav className="nav-main" aria-label="Main">
      <ul>
        {menu.map((m) => (
          <li key={m.label} className={`${m.children?.length ? 'has-sub' : ''}${active(m) ? ' is-current' : ''}`}>
            <Link href={m.href}>
              {m.label}
              {m.children?.length ? <Icon name="chevron" size={12} className="caret" /> : null}
            </Link>
            {m.children?.length ? (
              <ul className="sub-menu">
                {m.children.map((s) => (
                  <li key={s.label}>
                    <Link href={s.href}>{s.label}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  )
}
