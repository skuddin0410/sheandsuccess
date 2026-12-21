'use client'

import type { Img, Link as L, NominationStatus } from '@sheandsuccess/shared/awards'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { A, NOMINATE, statusLabel } from './bits'

/** Black sticky header with the menu, the status button and the mobile menu. */
export default function Header({ logo, logoAlt, nav, status }: { logo: Img | null; logoAlt: string; nav: L[]; status: NominationStatus }) {
  const [open, setOpen] = useState(false)
  const path = usePathname() || '/'

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    const onResize = () => window.innerWidth > 991 && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const current = (href?: string) => (href && (href === '/' ? path === '/' : path === href || path.startsWith(href + '/')) ? ('page' as const) : undefined)
  const links = nav.map((l, i) => (
    <A key={i} className="nl" href={l.href} newTab={l.newTab} aria-current={current(l.href)}>
      {l.label}
    </A>
  ))
  const label = statusLabel(status)

  return (
    <header className="nav">
      <a href="#main" className="skip">
        Skip to main content
      </a>
      <div className="pg">
        <div className="nav-in">
          <Link href="/" className="nav-logo" aria-label="She & Success Business Awards — home">
            <img src={logo?.full || logo?.sm || '/assets/brand/logo.png'} alt={logoAlt} width={264} height={99} />
          </Link>
          <nav className="nav-links" aria-label="Primary">
            {links}
            <A className="btn btn-sm" href={NOMINATE}>
              {label}
            </A>
          </nav>
          <button
            type="button"
            className={'nav-burger' + (open ? ' open' : '')}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className={'nav-mobile' + (open ? ' open' : '')} aria-label="Primary mobile">
        {links}
        <A className="btn btn-sm" href={NOMINATE}>
          {label}
        </A>
      </nav>
    </header>
  )
}
