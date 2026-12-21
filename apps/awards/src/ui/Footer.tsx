'use client'

import type { ChromeData } from '@sheandsuccess/shared/awards'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'

import { sx } from '@/lib/sx'

import { A } from './bits'
import { sendForm, validEmail } from './forms'

const SOCIAL: Record<string, React.ReactNode> = {
  facebook: <path d="M22 12.06C22 6.53 17.5 2.04 12 2.04S2 6.53 2 12.06c0 5 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12.06Z" />,
  instagram: (
    <path
      fillRule="evenodd"
      d="M16 3H8a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5V8a5 5 0 0 0-5-5Zm3.25 13A3.26 3.26 0 0 1 16 19.25H8A3.26 3.26 0 0 1 4.75 16V8A3.26 3.26 0 0 1 8 4.75h8A3.26 3.26 0 0 1 19.25 8v8ZM17 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-5-.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 7.25a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z"
    />
  ),
  x: <path d="M17.17 3h3.07l-6.71 7.67L21.43 21h-6.18l-4.84-6.33L4.87 21H1.8l7.18-8.2L1.42 3h6.34l4.37 5.79L17.17 3Zm-1.08 16.18h1.7L6.8 4.73H4.98l11.11 14.45Z" />,
  linkedin: (
    <path
      fillRule="evenodd"
      d="M4.5 3A1.5 1.5 0 0 0 3 4.5v15A1.5 1.5 0 0 0 4.5 21h15a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 19.5 3h-15Zm3.84 4.01a1.69 1.69 0 1 1-3.38 0 1.69 1.69 0 0 1 3.38 0Zm-.18 2.99H5.16v8.84h3V10Zm4.77 0H10v8.84h2.91v-4.64c0-2.58 3.37-2.78 3.37 0v4.64h2.92v-5.6c0-4.36-4.97-4.2-6.29-2.06V10Z"
    />
  ),
  youtube: <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3Z" />,
  tiktok: <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" />,
}

export default function Footer({ chrome }: { chrome: ChromeData }) {
  const [email, setEmail] = useState('')
  const [hp, setHp] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)
  const [invalid, setInvalid] = useState(false)
  const [cookiesOpen, setCookiesOpen] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<Element | null>(null)

  const openCookies = useCallback(() => {
    lastFocus.current = document.activeElement
    setCookiesOpen(true)
  }, [])
  const closeCookies = useCallback(() => {
    setCookiesOpen(false)
    const el = lastFocus.current as HTMLElement | null
    el?.focus?.()
  }, [])

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem('ss_cookie_prefs') || 'null')
      if (p) setAnalytics(Boolean(p.analytics))
    } catch {}
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCookies()
    const onOpen = () => openCookies()
    window.addEventListener('keydown', onKey)
    window.addEventListener('ss:open-cookies', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('ss:open-cookies', onOpen)
    }
  }, [openCookies, closeCookies])
  useEffect(() => {
    if (cookiesOpen) dialogRef.current?.focus()
  }, [cookiesOpen])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validEmail(email)) {
      setInvalid(true)
      setOk(false)
      setStatus('Enter a valid email address, like name@example.com.')
      return
    }
    if (!consent) {
      setInvalid(false)
      setOk(false)
      setStatus('Please check the consent box so we can email you.')
      return
    }
    setBusy(true)
    setStatus('Subscribing…')
    setOk(null)
    setInvalid(false)
    try {
      await sendForm('newsletter', { email: email.trim(), consent: true, consentText: chrome.consentText, company_website: hp })
      setBusy(false)
      setOk(true)
      setEmail('')
      setConsent(false)
      setStatus('Thank you for subscribing to She & Success Business Awards updates.')
    } catch (err) {
      setBusy(false)
      setOk(false)
      setStatus((err as Error).message || 'Something went wrong. Please try again.')
    }
  }

  const saveCookies = () => {
    try {
      localStorage.setItem('ss_cookie_prefs', JSON.stringify({ analytics, savedAt: new Date().toISOString() }))
    } catch {}
    window.dispatchEvent(new CustomEvent('ss:cookie-prefs', { detail: { analytics } }))
    closeCookies()
  }

  return (
    <footer className="foot">
      <div className="pg">
        <div className="container">
          <div style={sx('padding:80px 0')}>
            <div className="foot-top">
              <div>
                <Link href="/" className="foot-logo" aria-label="She & Success Business Awards — home" style={sx('display:inline-block;margin-bottom:24px')}>
                  <img src={chrome.logo?.full || chrome.logo?.sm || '/assets/brand/logo.png'} alt={chrome.logoAlt} width={376} height={141} loading="lazy" />
                </Link>
                <p style={sx('margin-bottom:24px')}>{chrome.newsletterText}</p>
                <form onSubmit={submit} noValidate aria-describedby="nl-status">
                  <div className="foot-form">
                    <label htmlFor="nl-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="nl-email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setInvalid(false)
                      }}
                      aria-invalid={invalid}
                      style={{ borderColor: invalid ? '#FF8A8F' : 'rgba(255,255,255,0.2)' }}
                    />
                    <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={sx('position:absolute;left:-9999px;width:1px;height:1px')} />
                    <button type="submit" disabled={busy}>
                      {busy ? 'Sending…' : 'Subscribe'}
                    </button>
                  </div>
                  <label style={sx('display:flex;gap:10px;align-items:flex-start;font-size:12px;line-height:1.5;cursor:pointer;max-width:560px')}>
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={sx('width:16px;height:16px;margin:1px 0 0;accent-color:#C1911A;flex-shrink:0')} />
                    <span>{chrome.consentText}</span>
                  </label>
                  <p id="nl-status" role="status" aria-live="polite" style={{ ...sx('margin-top:8px;min-height:21px;font-size:14px'), color: ok === false ? '#FFB3B6' : ok ? '#E3C46F' : 'rgba(255,255,255,.7)' }}>
                    {status}
                  </p>
                </form>
              </div>
              <div className="foot-cols">
                {chrome.footerColumns.map((col, i) => (
                  <nav key={i} className="foot-col" aria-label={col.title}>
                    <h2>{col.title}</h2>
                    {col.links.map((l, j) => (
                      <A key={j} href={l.href} newTab={l.newTab} download={l.download}>
                        {l.label}
                      </A>
                    ))}
                  </nav>
                ))}
                {chrome.socials.length ? (
                  <nav className="foot-col" aria-label="Follow us">
                    <h2>Follow us</h2>
                    {chrome.socials.map((s, i) => (
                      <a key={i} href={s.href} target="_blank" rel="noopener">
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          {SOCIAL[s.network]}
                        </svg>
                        {s.label}
                      </a>
                    ))}
                  </nav>
                ) : null}
              </div>
            </div>
            <div className="foot-line"></div>
            <div className="foot-bot">
              <span>{chrome.copyright}</span>
              <div className="foot-legal">
                <Link href="/terms-of-service">Terms of service</Link>
                <button type="button" onClick={openCookies}>
                  Cookies settings
                </button>
                <Link href="/privacy">Privacy policy</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      {cookiesOpen ? (
        <div style={sx('position:fixed;inset:0;background:rgba(20,12,15,0.6);z-index:100;display:flex;align-items:flex-end;justify-content:center;padding:16px')} onClick={(e) => e.target === e.currentTarget && closeCookies()}>
          <div role="dialog" aria-modal="true" aria-labelledby="ck-title" ref={dialogRef} tabIndex={-1} style={sx('background:#fff;color:#070806;max-width:560px;width:100%;padding:32px;border-radius:0;display:flex;flex-direction:column;gap:18px;outline:none')}>
            <h2 id="ck-title" style={sx("margin:0;font:400 32px/1.2 'Cormorant Garamond',serif")}>
              Cookie settings
            </h2>
            <p style={sx('margin:0;font-size:16px;line-height:1.6;color:#070806')}>
              This site uses only essential storage needed to remember your choices (such as this preference). No analytics or advertising cookies are set unless you allow them below and the organization enables an analytics service.
            </p>
            <label style={sx('display:flex;gap:12px;align-items:flex-start;font-size:16px;line-height:1.5')}>
              <input type="checkbox" checked disabled style={sx('width:20px;height:20px;margin-top:2px;accent-color:#C1911A')} />
              <span>
                <strong>Essential</strong> — always on. Required for the site to work.
              </span>
            </label>
            <label style={sx('display:flex;gap:12px;align-items:flex-start;font-size:16px;line-height:1.5;cursor:pointer')}>
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} style={sx('width:20px;height:20px;margin-top:2px;accent-color:#C1911A')} />
              <span>
                <strong>Analytics</strong> — anonymous usage statistics that help us improve the site.
              </span>
            </label>
            <div style={sx('display:flex;flex-wrap:wrap;gap:12px;margin-top:6px')}>
              <button type="button" onClick={saveCookies} style={sx("min-height:48px;padding:0 22px;background:#C1911A;color:#fff;border:1px solid #C1911A;font:500 16px/1 'Lora',serif;cursor:pointer;border-radius:0")}>
                Save preferences
              </button>
              <button type="button" onClick={closeCookies} style={sx("min-height:48px;padding:0 22px;color:#070806;border:1px solid rgba(7,8,6,.15);background:#F0E7CC;font:500 16px/1 'Lora',serif;cursor:pointer;border-radius:0")}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </footer>
  )
}
