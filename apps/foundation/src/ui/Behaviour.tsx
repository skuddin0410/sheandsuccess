'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { initHeader, initHeroCard } from './herocard'

/**
 * The site's small helper script (as on the old site): highlights the current page in the menus, opens the
 * mobile menu and the "Community" dropdown, and sends the e-mail sign-up boxes to the shared CMS Inbox.
 * Also turns clicks on links to other Foundation pages into instant in-site page switches.
 */
export default function Behaviour() {
  const path = usePathname() || '/'
  const router = useRouter()

  // Menu, dropdown and in-site links: set up once (header and footer stay on screen between pages).
  useEffect(() => {
    const cleanups: (() => void)[] = []
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Document | Window, ev: K | string, fn: (e: never) => void) => {
      el.addEventListener(ev as string, fn as EventListener)
      cleanups.push(() => el.removeEventListener(ev as string, fn as EventListener))
    }

    const nav = document.querySelector<HTMLElement>('.w-nav')
    const btn = nav?.querySelector<HTMLElement>('.w-nav-button')
    const menu = nav?.querySelector<HTMLElement>('.w-nav-menu')
    let toggle: ((force?: boolean) => void) | null = null
    if (btn && menu) {
      btn.setAttribute('role', 'button')
      btn.setAttribute('tabindex', '0')
      btn.setAttribute('aria-label', 'Menu')
      btn.setAttribute('aria-expanded', 'false')
      toggle = (force?: boolean) => {
        const open = btn.classList.toggle('w--open', force)
        if (open) menu.setAttribute('data-nav-menu-open', '')
        else menu.removeAttribute('data-nav-menu-open')
        menu.querySelectorAll('.w-nav-link').forEach((l) => l.classList.toggle('w--nav-link-open', open))
        menu.querySelectorAll('.w-dropdown').forEach((d) => {
          d.classList.toggle('w--nav-dropdown-open', open)
          d.querySelector('.w-dropdown-toggle')?.classList.toggle('w--nav-dropdown-toggle-open', open)
          d.querySelector('.w-dropdown-list')?.classList.toggle('w--nav-dropdown-list-open', open)
        })
        btn.setAttribute('aria-expanded', open ? 'true' : 'false')
      }
      on(btn, 'click', () => toggle!())
      on(btn, 'keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle!()
        }
      })
      on(window, 'resize', () => {
        if (window.innerWidth > 991 && btn.classList.contains('w--open')) toggle!(false)
      })
    }

    document.querySelectorAll<HTMLElement>('.w-dropdown').forEach((dd) => {
      const t = dd.querySelector<HTMLElement>('.w-dropdown-toggle')
      const list = dd.querySelector<HTMLElement>('.w-dropdown-list')
      if (!t || !list) return
      t.setAttribute('tabindex', '0')
      t.setAttribute('role', 'button')
      t.setAttribute('aria-haspopup', 'true')
      const set = (open: boolean) => {
        t.classList.toggle('w--open', open)
        list.classList.toggle('w--open', open)
        t.setAttribute('aria-expanded', open ? 'true' : 'false')
      }
      const hoverable = window.matchMedia('(hover: hover) and (min-width: 992px)')
      on(dd, 'mouseenter', () => hoverable.matches && set(true))
      on(dd, 'mouseleave', () => hoverable.matches && set(false))
      on(t, 'click', () => set(!list.classList.contains('w--open')))
      on(t, 'keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          set(!list.classList.contains('w--open'))
        }
      })
      on(document, 'click', (e: MouseEvent) => {
        if (!dd.contains(e.target as Node)) set(false)
      })
    })

    // Links to other pages of this site switch instantly (no full reload); menus close on the way.
    on(document, 'click', (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname.startsWith('/api/') || /\.\w+$/.test(url.pathname)) return
      if (url.pathname === location.pathname && url.hash) return
      e.preventDefault()
      if (toggle && btn?.classList.contains('w--open')) toggle(false)
      router.push(url.pathname + url.search + url.hash)
    })

    return () => cleanups.forEach((c) => c())
  }, [router])

  // New header (design PDF): phone menu, once.
  useEffect(() => {
    const xh = document.querySelector<HTMLElement>('.xh')
    return xh ? initHeader(xh) : undefined
  }, [])

  // Every page: current link in the new header, and the home page's hero card.
  useEffect(() => {
    const here = path.replace(/\/$/, '') || '/'
    document.querySelectorAll<HTMLAnchorElement>('.xh-nav a').forEach((a) => {
      const h = a.getAttribute('href') || ''
      if (h === here || (h !== '/' && here.startsWith(h + '/'))) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
    const hc = document.querySelector<HTMLElement>('[data-hero]')
    return hc ? initHeroCard(hc) : undefined
  }, [path])

  // Every page: current-page highlight and the sign-up forms on it.
  useEffect(() => {
    const here = path.replace(/\/$/, '') || '/'
    document.querySelectorAll<HTMLAnchorElement>('.navbar1_component a[href], .footer1_component a[href]').forEach((a) => {
      a.classList.toggle('w--current', a.getAttribute('href') === here)
    })

    const cleanups: (() => void)[] = []
    document.querySelectorAll<HTMLFormElement>('.w-form form').forEach((form) => {
      const wrap = form.closest('.w-form')
      const done = wrap?.querySelector<HTMLElement>('.w-form-done')
      const fail = wrap?.querySelector<HTMLElement>('.w-form-fail')
      const onSubmit = async (e: Event) => {
        e.preventDefault()
        const btn = form.querySelector<HTMLInputElement>('[type="submit"]')
        const label = btn?.value
        if (btn) btn.value = btn.getAttribute('data-wait') || 'Please wait...'
        const data = new FormData(form)
        const email = String(data.get('email') || [...data.values()].find((v) => typeof v === 'string' && v.includes('@')) || '')
        let ok = false
        try {
          const r = await fetch('/api/forms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, form: form.getAttribute('data-name') || 'Form', source: location.pathname, company_website: String(data.get('company_website') || '') }),
          })
          ok = r.ok
        } catch {
          ok = false
        }
        if (btn && label !== undefined) btn.value = label
        if (ok) {
          form.style.display = 'none'
          if (done) done.style.display = 'block'
          if (fail) fail.style.display = 'none'
        } else if (fail) fail.style.display = 'block'
      }
      form.addEventListener('submit', onSubmit)
      cleanups.push(() => form.removeEventListener('submit', onSubmit))
    })
    return () => cleanups.forEach((c) => c())
  }, [path])

  return null
}
