'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { initHeader, initHeroCard } from './herocard'

/**
 * The design's site.js (menu, slideshow, finalist search, cookie settings), run again after every page change,
 * plus: fast page changes for links inside the site, the forms sending to the CMS Inbox through /api/forms/<kind>,
 * and Google Analytics loaded only when the visitor has said yes in Cookie settings.
 */
export default function Behaviour({ gaId }: { gaId: string }) {
  const path = usePathname()
  const router = useRouter()

  // Links to other pages of this site change page without a full reload.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const href = a.getAttribute('href') || ''
      if (!href || href.startsWith('#') || /^(mailto|tel):/.test(href)) return
      const url = new URL(href, location.href)
      if (url.origin !== location.origin || /^\/(img|judges|assets|api|_next)\//.test(url.pathname) || /\.[a-z0-9]{2,4}$/i.test(url.pathname) || url.pathname === '/sponsorship-deck') return
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return
      e.preventDefault()
      router.push(url.pathname + url.search + url.hash)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [router])

  // Analytics only after consent (the privacy page promises this).
  useEffect(() => {
    const load = () => {
      if (!gaId || (window as any).__ga) return
      let ok = false
      try {
        ok = localStorage.getItem('ss_analytics') === '1'
      } catch {}
      if (!ok) return
      ;(window as any).__ga = true
      const s = document.createElement('script')
      s.async = true
      s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
      document.head.appendChild(s)
      const w = window as any
      w.dataLayer = w.dataLayer || []
      w.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer.push(arguments)
      }
      w.gtag('js', new Date())
      w.gtag('config', gaId)
    }
    load()
    window.addEventListener('ss-consent', load)
    return () => window.removeEventListener('ss-consent', load)
  }, [gaId])

  useEffect(() => {
    const off: (() => void)[] = []
    const on = (el: EventTarget | null | undefined, type: string, fn: any) => {
      if (!el) return
      el.addEventListener(type, fn)
      off.push(() => el.removeEventListener(type, fn))
    }
    const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null
    const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]

    // New header and hero card (design PDF)
    const xh = $('.xh')
    if (xh) off.push(initHeader(xh))
    const hc = $('[data-hero]')
    if (hc) off.push(initHeroCard(hc))

    // Menu (phone, old design header — kept for safety)
    const m = $('.menu')
    const nav = $('#nav')
    const setMenu = (o: boolean) => {
      if (!m || !nav) return
      nav.classList.toggle('open', o)
      m.setAttribute('aria-expanded', String(o))
      m.textContent = o ? 'Close' : 'Menu'
    }
    on(m, 'click', () => setMenu(!nav?.classList.contains('open')))
    on(window, 'keydown', (ev: KeyboardEvent) => ev.key === 'Escape' && setMenu(false))

    // Slideshow
    const sl = $('.sl')
    let timer: ReturnType<typeof setInterval> | null = null
    if (sl) {
      const im = $$<HTMLImageElement>('.sl-v img', sl)
      const dt = $$('[data-i]', sl)
      const z = $('[data-z]', sl)
      let i = 0
      const go = (n: number) => {
        i = (n + im.length) % im.length
        im.forEach((x, k) => {
          x.classList.toggle('on', k === i)
          if (k === i || k === (i + 1) % im.length) x.loading = 'eager'
        })
        dt.forEach((x, k) => x.classList.toggle('on', k === i))
      }
      const play = (p: boolean) => {
        if (timer) clearInterval(timer)
        timer = p ? setInterval(() => go(i + 1), 5000) : null
        if (z) z.textContent = p ? 'Pause slideshow' : 'Play slideshow'
      }
      on($('[data-p]', sl), 'click', () => (go(i - 1), play(false)))
      on($('[data-n]', sl), 'click', () => (go(i + 1), play(false)))
      dt.forEach((b, k) => on(b, 'click', () => (go(k), play(false))))
      on(z, 'click', () => play(!timer))
      on(sl, 'keydown', (ev: KeyboardEvent) => {
        if (ev.key === 'ArrowLeft') (go(i - 1), play(false))
        if (ev.key === 'ArrowRight') (go(i + 1), play(false))
      })
      go(0)
      play(!matchMedia('(prefers-reduced-motion:reduce)').matches)
    }

    // Finalist search
    const q = $<HTMLInputElement>('#fq')
    if (q) {
      const c = $<HTMLSelectElement>('#fc')
      const run = () => {
        const s = q.value.trim().toLowerCase()
        let n = 0
        $$<HTMLElement>('.fg').forEach((g) => {
          let k = 0
          $$<HTMLElement>('li', g).forEach((l) => {
            const ok = (!c?.value || g.dataset.c === c.value) && (l.dataset.s || '').includes(s)
            l.hidden = !ok
            k += ok ? 1 : 0
          })
          g.hidden = !k
          n += k
        })
        const fs = $('#fs')
        if (fs) fs.textContent = n + (n === 1 ? ' finalist entry' : ' finalist entries')
        const fn = $('#fn')
        if (fn) fn.hidden = n > 0
      }
      on(q, 'input', run)
      on(c, 'change', run)
      run()
    }

    // Forms: the design's checks, then sent to the CMS Inbox.
    $$<HTMLFormElement>('[data-form]').forEach((f) => {
      on(f, 'submit', async (ev: Event) => {
        ev.preventDefault()
        const st = $('.st', f)
        const say = (t: string) => st && (st.textContent = t)
        let bad: HTMLElement | null = null
        $$<HTMLInputElement>('input,textarea', f).forEach((x) => {
          const ok = x.checkValidity() && !(x.required && x.type !== 'checkbox' && !x.value.trim())
          x.classList.toggle('bad', !ok)
          if (!ok && !bad) bad = x
        })
        const need = $('[data-need]', f)
        if (!bad && need && !$('input:checked', need)) bad = $('input', need)
        if (bad) {
          say('Please complete the required fields.')
          ;(bad as HTMLElement).focus()
          return
        }
        const val = (id: string) => ($<HTMLInputElement>('#' + id, f)?.value || '').trim()
        const checked = (id: string) => !!$<HTMLInputElement>('#' + id, f)?.checked
        let kind = 'newsletter'
        let body: Record<string, unknown>
        if (f.id === 'newsletter') {
          body = { email: val('nl-email'), consent: checked('nl-ok'), consentText: $('label.ck span', f)?.textContent || '', source: 'footer' }
        } else if ($('#in-email', f)) {
          const wants = $$<HTMLInputElement>('input[type=checkbox][value]:checked', f).map((x) => x.value)
          body = {
            email: val('in-email'),
            consent: checked('in-ok'),
            consentText: ($('#in-ok', f)?.closest('label')?.textContent || '').replace(/\s*\*\s*$/, '').trim(),
            source: ['2027 awards updates', val('in-name'), wants.join(', ')].filter(Boolean).join(' · '),
          }
        } else if ($('#ct-email', f)) {
          kind = 'contact'
          const tp = $<HTMLInputElement>('input[name=topic]:checked', f)
          body = {
            firstName: val('ct-first'), lastName: val('ct-last'), email: val('ct-email'), phone: val('ct-phone'),
            topic: tp?.closest('label')?.textContent?.trim() || '', message: val('ct-msg'), privacyConsent: checked('agree'),
          }
        } else {
          kind = 'sponsorship'
          const sel = $<HTMLSelectElement>('#sp-int', f)
          body = {
            firstName: val('sp-first'), lastName: val('sp-last'), email: val('sp-email'), phone: val('sp-phone'), company: val('sp-org'),
            tier: sel?.selectedOptions[0]?.textContent?.trim() || '', message: val('sp-msg'), privacyConsent: checked('agree'),
          }
        }
        const btn = $<HTMLButtonElement>('button[type=submit],button:not([type])', f)
        if (btn) btn.disabled = true
        say('Sending…')
        try {
          const res = await fetch(`/api/forms/${kind}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ page: location.pathname, ...body }),
          })
          const data = await res.json().catch(() => ({}) as any)
          if (!res.ok) {
            const ids: Record<string, string> = { email: 'email', firstName: 'first', lastName: 'last', phone: 'phone', message: 'msg', company: 'org', agree: 'agree', consent: 'ok', topic: 'tp-0' }
            Object.keys(data.fields || {}).forEach((k) => {
              const el = $(`[id$="${ids[k] || k}"]`, f)
              el?.classList.add('bad')
            })
            say(data.message || 'Something went wrong. Please try again, or email info@sheandsuccess.ca.')
            return
          }
          f.reset()
          say(kind === 'newsletter' ? 'Thank you. You are on the list.' : 'Thank you. Your message has been sent, and we will reply soon.')
        } catch {
          say('We could not reach the server. Check your connection and try again.')
        } finally {
          if (btn) btn.disabled = false
        }
      })
    })

    // Cookie settings
    const ck = $<HTMLDialogElement>('#ck')
    const an = $<HTMLInputElement>('#ck-an')
    $$('[data-ck]').forEach((b) =>
      on(b, 'click', () => {
        try {
          if (an) an.checked = localStorage.getItem('ss_analytics') === '1'
        } catch {}
        ck?.showModal()
      }),
    )
    on($('#ck-no'), 'click', () => ck?.close())
    on($('#ck-save'), 'click', () => {
      try {
        localStorage.setItem('ss_analytics', an?.checked ? '1' : '0')
      } catch {}
      ck?.close()
      window.dispatchEvent(new Event('ss-consent'))
    })

    return () => {
      if (timer) clearInterval(timer)
      off.forEach((f) => f())
    }
  }, [path])

  return null
}
