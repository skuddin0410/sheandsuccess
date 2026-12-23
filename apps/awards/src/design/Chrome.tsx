'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import SiteFooter from './generated/SiteFooter'
import SiteHeader from './generated/SiteHeader'

/** Which header link is marked as the current page (the design's "current" values). */
const CURRENT: Record<string, string> = {
  '/': 'home',
  '/about': 'about',
  '/categories': 'categories',
  '/sponsors-partners': 'sponsorship',
  '/judging-panel': 'judging',
  '/faq': 'faq',
  '/contact': 'contact',
}

/**
 * The design's header, plus fast page changes: clicks on links to other pages of this site are handled by
 * Next's router (no full reload). Files (PDFs, images), other sites, new-tab and modified clicks are left alone.
 */
export function Header() {
  const path = usePathname()
  const router = useRouter()
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const href = a.getAttribute('href') || ''
      if (!href || href.startsWith('#') || /^(mailto|tel):/.test(href)) return
      const url = new URL(href, location.href)
      if (url.origin !== location.origin || /^\/(assets|api|_next)\//.test(url.pathname) || /\.[a-z0-9]{2,4}$/i.test(url.pathname) || url.pathname === '/sponsorship-deck') return
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return
      e.preventDefault()
      router.push(url.pathname + url.search + url.hash)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [router])
  // Keyed by address so the phone menu closes after moving to another page.
  return <SiteHeader key={path} current={CURRENT[path.replace(/\/$/, '') || '/'] || ''} />
}

export function Footer() {
  return <SiteFooter />
}
