/**
 * Hero card behaviour (same file on the three She & Success websites): one slide at a time, arrows,
 * "01 — 03" counter, keyboard arrows, auto-advance every 7 s that pauses on hover, focus or a hidden tab
 * (and never runs for people who ask for less motion), and the header colour following the slide
 * (html[data-hero-theme] = light | dark | gold).
 */
export function initHeroCard(root: HTMLElement): () => void {
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')]
  if (!slides.length) return () => {}
  const now = root.querySelector<HTMLElement>('[data-now]')
  const bar = root.querySelector<HTMLElement>('[data-bar]')
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-pause]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let i = Math.max(0, slides.findIndex((s) => s.classList.contains('on')))
  let timer: ReturnType<typeof setInterval> | null = null
  let stopped = reduced
  let hold = false
  const pad = (n: number) => String(n).padStart(2, '0')
  const show = (n: number) => {
    i = (n + slides.length) % slides.length
    slides.forEach((s, k) => {
      const on = k === i
      s.classList.toggle('on', on)
      s.setAttribute('aria-hidden', String(!on))
      if (on) s.removeAttribute('inert')
      else s.setAttribute('inert', '')
      if (on || k === (i + 1) % slides.length) s.querySelectorAll<HTMLImageElement>('img[loading=lazy]').forEach((im) => (im.loading = 'eager'))
    })
    const theme = slides[i].dataset.theme || 'light'
    root.dataset.theme = theme
    root.dataset.slide = String(i)
    document.documentElement.dataset.heroTheme = theme
    if (now) now.textContent = pad(i + 1)
    if (bar) bar.style.setProperty('--p', ((i + 1) / slides.length) * 100 + '%')
  }
  const tick = () => {
    if (timer) clearInterval(timer)
    timer = stopped ? null : setInterval(() => !hold && !document.hidden && show(i + 1), 7000)
    if (pauseBtn) pauseBtn.textContent = stopped ? 'Play' : 'Pause'
  }
  const user = (n: number) => {
    show(n)
    tick()
  }
  const off: (() => void)[] = []
  const on = (el: EventTarget | null, t: string, fn: any) => {
    if (!el) return
    el.addEventListener(t, fn)
    off.push(() => el.removeEventListener(t, fn))
  }
  on(root.querySelector('[data-prev]'), 'click', () => user(i - 1))
  on(root.querySelector('[data-next]'), 'click', () => user(i + 1))
  on(pauseBtn, 'click', () => {
    stopped = !stopped
    tick()
  })
  on(root, 'keydown', (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input,textarea,select')) return
    if (e.key === 'ArrowLeft') user(i - 1)
    if (e.key === 'ArrowRight') user(i + 1)
  })
  on(root, 'mouseenter', () => (hold = true))
  on(root, 'mouseleave', () => (hold = false))
  on(root, 'focusin', () => (hold = true))
  on(root, 'focusout', () => (hold = false))
  // Swipe on touch screens
  let x0 = 0
  on(root, 'touchstart', (e: TouchEvent) => (x0 = e.touches[0].clientX))
  on(root, 'touchend', (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - x0
    if (Math.abs(dx) > 50) user(dx < 0 ? i + 1 : i - 1)
  })
  show(i)
  tick()
  return () => {
    if (timer) clearInterval(timer)
    off.forEach((f) => f())
    delete document.documentElement.dataset.heroTheme
  }
}

/** Header: phone menu, and a flag once the page is scrolled past the hero (header goes back to light). */
export function initHeader(head: HTMLElement): () => void {
  const btn = head.querySelector<HTMLButtonElement>('[data-burger]')
  const nav = head.querySelector<HTMLElement>('[data-xnav]')
  const off: (() => void)[] = []
  const set = (o: boolean) => {
    if (!btn || !nav) return
    nav.classList.toggle('open', o)
    btn.setAttribute('aria-expanded', String(o))
    btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu')
    document.documentElement.style.overflow = o ? 'hidden' : ''
  }
  const toggle = () => set(!nav?.classList.contains('open'))
  const esc = (e: KeyboardEvent) => e.key === 'Escape' && set(false)
  const navClick = (e: Event) => (e.target as Element).closest('a') && set(false)
  const scroll = () => head.classList.toggle("xh-scrolled", scrollY > 480)
  btn?.addEventListener('click', toggle)
  nav?.addEventListener('click', navClick)
  addEventListener('keydown', esc)
  addEventListener('scroll', scroll, { passive: true })
  scroll()
  off.push(() => btn?.removeEventListener('click', toggle), () => nav?.removeEventListener('click', navClick), () => removeEventListener('keydown', esc), () => removeEventListener('scroll', scroll))
  return () => {
    set(false)
    off.forEach((f) => f())
  }
}
