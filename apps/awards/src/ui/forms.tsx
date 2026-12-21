'use client'

import { useEffect, useState, type FormEvent } from 'react'

import { sx } from '@/lib/sx'

import { A } from './bits'

export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim())
export const validPhone = (v: string) => !v || /^[+()\d\s.-]{7,20}$/.test(String(v).trim())

type FormError = Error & { fields?: Record<string, string> }

/** Posts a form to this website's /api/forms/<kind>, which hands it to the CMS Inbox. Never fakes success. */
export async function sendForm(kind: string, payload: Record<string, unknown>) {
  let res: Response
  try {
    res = await fetch(`/api/forms/${kind}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: location.pathname, ...payload }),
    })
  } catch {
    throw new Error('We could not reach the server. Check your connection and try again.')
  }
  let body: { message?: string; fields?: Record<string, string> } = {}
  try {
    body = await res.json()
  } catch {}
  if (!res.ok) {
    const f = new Error(body.message || 'Something went wrong. Please try again.') as FormError
    f.fields = body.fields || {}
    throw f
  }
  return body
}

const RED = '#B3261E'
const border = (bad: boolean) => (bad ? RED : 'rgba(7,8,6,.15)')

type Field = [name: string, label: string, type: string, autoComplete: string, required: boolean]

/* ------------------------------------------------------------------ contact */

export function ContactForm({ topics }: { topics: string[] }) {
  const [v, setV] = useState<Record<string, string>>({ firstName: '', lastName: '', email: '', phone: '' })
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')
  const [agree, setAgree] = useState(false)
  const [hp, setHp] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)

  // /contact?topic=judge|sponsor|media pre-fills the form (links from other pages).
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('topic')
    if (t === 'judge') {
      setTopic('Other')
      setMessage("I'm interested in joining the judging panel.")
    }
    if (t === 'sponsor') setTopic('Sponsoring the awards')
    if (t === 'media') setTopic('Media partnership')
  }, [])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!v.firstName.trim()) e.firstName = 'Enter your first name.'
    if (!v.lastName.trim()) e.lastName = 'Enter your last name.'
    if (!validEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.'
    if (!validPhone(v.phone)) e.phone = 'Enter a valid phone number or leave it blank.'
    if (!topic) e.topic = 'Choose what you are interested in.'
    if (message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).'
    if (!agree) e.agree = 'Please agree to the privacy policy.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) {
      setErrors(e)
      setOk(false)
      setStatus('Please fix the highlighted fields. ' + (e.agree || ''))
      const k = Object.keys(e)[0]
      if (k !== 'topic') document.getElementById(k === 'agree' ? 'ct-agree' : 'ct-' + k)?.focus()
      return
    }
    setBusy(true)
    setErrors({})
    setStatus('Sending…')
    setOk(null)
    try {
      await sendForm('contact', { ...v, topic, message, privacyConsent: true, company_website: hp })
      setBusy(false)
      setOk(true)
      setStatus("Message received. We'll be in touch soon.")
      setV({ firstName: '', lastName: '', email: '', phone: '' })
      setTopic('')
      setMessage('')
      setAgree(false)
    } catch (err) {
      setBusy(false)
      setOk(false)
      setErrors((err as FormError).fields || {})
      setStatus((err as Error).message || 'Something went wrong. Please try again.')
    }
  }

  const F: Field[] = [
    ['firstName', 'First name', 'text', 'given-name', true],
    ['lastName', 'Last name', 'text', 'family-name', true],
    ['email', 'Email', 'email', 'email', true],
    ['phone', 'Phone number', 'tel', 'tel', false],
  ]

  return (
    <form onSubmit={submit} noValidate aria-labelledby="form-title" style={sx('display:grid;grid-template-columns:1fr 1fr;gap:24px')} className="contact-form">
      {F.map(([name, label, type, ac, req]) => (
        <div key={name} style={sx('display:flex;flex-direction:column;gap:8px')}>
          <label htmlFor={'ct-' + name} style={sx('font-size:16px')}>
            {label}
            <span style={{ color: RED }}>{req ? ' *' : ' (optional)'}</span>
          </label>
          <input
            id={'ct-' + name}
            type={type}
            autoComplete={ac}
            value={v[name]}
            onChange={(e) => {
              const val = e.target.value
              setV((x) => ({ ...x, [name]: val }))
              setErrors((x) => ({ ...x, [name]: '' }))
            }}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={'ct-' + name + '-err'}
            style={{ ...sx("min-height:44px;padding:8px 12px;background:rgba(7,8,6,.05);font:400 16px/1 'Lora',serif;color:#070806;border-radius:0"), border: `1px solid ${border(Boolean(errors[name]))}` }}
          />
          <span id={'ct-' + name + '-err'} style={sx('font-size:14px;color:#B3261E')}>
            {errors[name] || ''}
          </span>
        </div>
      ))}
      <fieldset style={sx('grid-column:1/-1;border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:10px')}>
        <legend style={sx('font-size:16px;margin-bottom:10px;padding:0')}>
          I&apos;m interested in<span style={{ color: RED }}> *</span>
        </legend>
        <div style={sx('display:grid;grid-template-columns:1fr 1fr;gap:14px 24px')}>
          {topics.map((label) => (
            <label key={label} style={sx('display:flex;gap:10px;align-items:center;min-height:32px;padding:0;border:0;background:transparent;cursor:pointer;font-size:16px')}>
              <input
                type="radio"
                name="topic"
                value={label}
                checked={topic === label}
                onChange={() => {
                  setTopic(label)
                  setErrors((x) => ({ ...x, topic: '' }))
                }}
                style={sx('width:18px;height:18px;accent-color:#070806;margin:0')}
              />
              {label}
            </label>
          ))}
        </div>
        <span id="ct-topic-err" style={sx('font-size:14px;color:#B3261E')}>
          {errors.topic || ''}
        </span>
      </fieldset>
      <div style={sx('display:flex;flex-direction:column;gap:8px;grid-column:1/-1')}>
        <label htmlFor="ct-message" style={sx('font-size:16px')}>
          Message<span style={{ color: RED }}> *</span>
        </label>
        <textarea
          id="ct-message"
          rows={6}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value)
            setErrors((x) => ({ ...x, message: '' }))
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby="ct-message-err"
          style={{ ...sx("padding:12px;min-height:180px;background:rgba(7,8,6,.05);font:400 16px/1.5 'Lora',serif;color:#070806;resize:vertical;border-radius:0"), border: `1px solid ${border(Boolean(errors.message))}` }}
        />
        <span id="ct-message-err" style={sx('font-size:14px;color:#B3261E')}>
          {errors.message || ''}
        </span>
      </div>
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={sx('position:absolute;left:-9999px;width:1px;height:1px')} />
      <label style={sx('grid-column:1/-1;display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.5;cursor:pointer')}>
        <input id="ct-agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={Boolean(errors.agree)} style={sx('width:20px;height:20px;margin-top:1px;accent-color:#070806;flex-shrink:0')} />
        <span>
          I agree to the <A href="/privacy">privacy policy</A>
          <span style={{ color: RED }}> *</span>
        </span>
      </label>
      <div style={sx('grid-column:1/-1;display:flex;flex-wrap:wrap;gap:16px;align-items:center')}>
        <button type="submit" disabled={busy} className="btn">
          {busy ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" style={{ ...sx('margin:0;font-size:15px;line-height:1.5;flex:1 1 240px'), color: ok === false ? RED : ok ? '#2E6B3A' : '#070806' }}>
          {status}
        </p>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ sponsorship */

/** Clicking "Connect Now" on a package picks it in this form (see PickPackage). */
export const PICK_EVENT = 'ss:pick-package'

export function PickPackage({ name }: { name: string }) {
  return (
    <a
      className="btn"
      href="#inquiry"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: name }))
      }}
    >
      Connect Now
    </a>
  )
}

export function SponsorForm({ packages }: { packages: string[] }) {
  const [v, setV] = useState<Record<string, string>>({ firstName: '', lastName: '', email: '', phone: '', company: '' })
  const [message, setMessage] = useState('')
  const [tier, setTier] = useState('Not sure yet')
  const [agree, setAgree] = useState(false)
  const [hp, setHp] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)

  useEffect(() => {
    const onPick = (e: Event) => setTier(String((e as CustomEvent).detail || 'Not sure yet'))
    window.addEventListener(PICK_EVENT, onPick)
    return () => window.removeEventListener(PICK_EVENT, onPick)
  }, [])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!v.firstName.trim()) e.firstName = 'Enter your first name.'
    if (!v.lastName.trim()) e.lastName = 'Enter your last name.'
    if (!validEmail(v.email)) e.email = 'Enter a valid email address, like name@example.com.'
    if (!validPhone(v.phone)) e.phone = 'Enter a valid phone number or leave it blank.'
    if (!v.company.trim()) e.company = 'Enter your organization.'
    if (message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).'
    if (!agree) e.agree = 'Please agree to the privacy policy.'
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) {
      setErrors(e)
      setOk(false)
      setStatus('Please fix the highlighted fields. ' + (e.agree || ''))
      const k = Object.keys(e)[0]
      document.getElementById(k === 'message' ? 'sp-msg' : 'sp-' + k)?.focus()
      return
    }
    setBusy(true)
    setErrors({})
    setStatus('Sending…')
    setOk(null)
    try {
      await sendForm('sponsorship', { ...v, tier, message, privacyConsent: true, company_website: hp })
      setBusy(false)
      setOk(true)
      setStatus("Message received. We'll be in touch soon.")
      setV({ firstName: '', lastName: '', email: '', phone: '', company: '' })
      setMessage('')
      setAgree(false)
    } catch (err) {
      setBusy(false)
      setOk(false)
      setErrors((err as FormError).fields || {})
      setStatus((err as Error).message || 'Something went wrong. Please try again.')
    }
  }

  const F: Field[] = [
    ['firstName', 'First name', 'text', 'given-name', true],
    ['lastName', 'Last name', 'text', 'family-name', true],
    ['email', 'Email', 'email', 'email', true],
    ['phone', 'Phone number', 'tel', 'tel', false],
    ['company', 'Organization', 'text', 'organization', true],
  ]

  return (
    <form onSubmit={submit} noValidate aria-labelledby="inq-title" className="form-card">
      {F.map(([name, label, type, ac, req]) => (
        <div key={name} style={{ ...sx('display:flex;flex-direction:column;gap:8px;margin-bottom:20px'), gridColumn: name === 'company' ? '1/-1' : 'auto' }}>
          <label htmlFor={'sp-' + name} style={sx('font-size:16px')}>
            {label}
            <span style={{ color: RED }}>{req ? ' *' : ' (optional)'}</span>
          </label>
          <input
            id={'sp-' + name}
            name={name}
            type={type}
            autoComplete={ac}
            value={v[name]}
            onChange={(e) => {
              const val = e.target.value
              setV((x) => ({ ...x, [name]: val }))
              setErrors((x) => ({ ...x, [name]: '' }))
            }}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={'sp-' + name + '-err'}
            style={{ ...sx("min-height:44px;padding:8px 12px;background:#FFFFFF;font:400 16px/1 'Lora',serif;color:#070806;border-radius:0"), border: `1px solid ${border(Boolean(errors[name]))}` }}
          />
          <span id={'sp-' + name + '-err'} style={sx('font-size:14px;color:#B3261E;min-height:0')}>
            {errors[name] || ''}
          </span>
        </div>
      ))}
      <div style={sx('display:flex;flex-direction:column;gap:8px;margin-bottom:20px;grid-column:1/-1')}>
        <label htmlFor="sp-tier" style={sx('font-size:16px')}>
          Package of interest
        </label>
        <select id="sp-tier" value={tier} onChange={(e) => setTier(e.target.value)} style={sx("min-height:48px;padding:0 12px;border:1px solid rgba(7,8,6,.15);background:#FFFFFF;font:400 16px 'Lora',serif;color:#070806;border-radius:0")}>
          {['Not sure yet', ...packages].map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div style={sx('display:flex;flex-direction:column;gap:8px;margin-bottom:20px;grid-column:1/-1')}>
        <label htmlFor="sp-msg" style={sx('font-size:16px')}>
          Message<span style={{ color: RED }}> *</span>
        </label>
        <textarea
          id="sp-msg"
          rows={5}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value)
            setErrors((x) => ({ ...x, message: '' }))
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby="sp-msg-err"
          style={{ ...sx("padding:12px 14px;font:400 16px/1.5 'Lora',serif;color:#070806;resize:vertical;border-radius:0"), border: `1px solid ${border(Boolean(errors.message))}` }}
        />
        <span id="sp-msg-err" style={sx('font-size:14px;color:#B3261E')}>
          {errors.message || ''}
        </span>
      </div>
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={sx('position:absolute;left:-9999px;width:1px;height:1px')} />
      <label style={sx('grid-column:1/-1;display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.5;cursor:pointer')}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={Boolean(errors.agree)} style={sx('width:20px;height:20px;margin-top:1px;accent-color:#070806;flex-shrink:0')} />
        <span>
          I agree to the <A href="/privacy">privacy policy</A>
          <span style={{ color: RED }}> *</span>
        </span>
      </label>
      <div style={sx('grid-column:1/-1;display:flex;flex-wrap:wrap;gap:16px;align-items:center')}>
        <button type="submit" disabled={busy} className="btn">
          {busy ? 'Sending…' : 'Send inquiry'}
        </button>
        <p role="status" aria-live="polite" style={{ ...sx('margin:0;font-size:15px;line-height:1.5;flex:1 1 240px'), color: ok === false ? RED : ok ? '#2E6B3A' : '#070806' }}>
          {status}
        </p>
      </div>
    </form>
  )
}

/** "Open cookie settings for this site" (privacy page): opens the footer's dialog. */
export function CookieButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event('ss:open-cookies'))}>
      Open cookie settings for this site
    </button>
  )
}
