/**
 * Server-side validation for the website forms. Same rules as the design prototype's
 * client-side checks (so the visitor sees the same messages), plus length limits.
 * Pure functions: unit-tested in src/site/__tests__/forms.test.ts.
 */
import type { FormType } from '@sheandsuccess/shared'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Clean = {
  email: string
  name: string
  data: Record<string, unknown>
  consentGiven: boolean
  consentText: string
  /** Join the mailing list (Mailchimp), only with express consent. */
  subscribe: boolean
  tags: string[]
}
export type Result = { ok: true; value: Clean } | { ok: false; error: string; fields?: Record<string, string> }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const WEBSITE = /^(https?:\/\/)?[^\s./]+(\.[^\s./]+)+(\/\S*)?$/i

export const CONSENT = {
  awardsNewsletter: 'I agree to receive email updates from She & Success Business Awards. We respect your inbox. Unsubscribe anytime.',
  newsletter:
    'I agree to receive the She & Success Business Magazine and related communications from Cmarketing Inc., Mississauga, Ontario. I can unsubscribe at any time.',
}

/** Trim, drop control characters, cap length. */
const s = (v: unknown, max = 200): string =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
        .slice(0, max)
    : ''
const yes = (v: unknown) => v === true || v === 'true' || v === 'on' || v === 1 || v === '1'
const list = (v: unknown, max = 12) => (Array.isArray(v) ? v.map((x) => s(x, 120)).filter(Boolean).slice(0, max) : [])

/**
 * Honeypot: a hidden field people never see. Browsers' autofill sometimes copies the visitor's own
 * email or name into it, so a value that matches another field on the same form is not spam.
 */
export function isSpam(body: Record<string, any>): boolean {
  const hp = s(body.company_website, 300).toLowerCase()
  if (!hp) return false
  const own = ['email', 'first', 'last', 'name', 'company', 'business', 'website', 'phone'].map((k) => s(body[k], 300).toLowerCase()).filter(Boolean)
  return !own.includes(hp)
}

export function validate(type: FormType, body: Record<string, any>): Result {
  if (isSpam(body)) return { ok: false, error: 'Spam check failed.' } // honeypot
  const email = s(body.email, 254).toLowerCase()
  const source = s(body.source, 300)

  switch (type) {
    case 'newsletter': {
      // Subscription page: email, first name, last name (same fields as the WordPress form).
      // The homepage Briefing form also asks for province and business stage (both optional) and has
      // its own consent box; the Subscription page has neither (signing up there is the consent).
      const first = s(body.first, 80)
      const last = s(body.last, 80)
      const province = s(body.province, 60)
      const stage = s(body.stage, 80)
      if (!EMAIL.test(email)) return { ok: false, error: 'Please enter a valid email address.', fields: { email: 'invalid' } }
      if ('consent' in body && !yes(body.consent)) return { ok: false, error: 'Please confirm you agree to receive the Briefing.', fields: { consent: 'required' } }
      if (first.length < 1 && !('consent' in body)) return { ok: false, error: 'Please enter your first name.', fields: { first: 'required' } }
      const data: Record<string, unknown> = { first, last, source }
      if (province) data.province = province
      if (stage) data.stage = stage
      return ok(email, [first, last].filter(Boolean).join(' '), data, true, s(body.consentText, 400) || CONSENT.newsletter, true, ['newsletter', 'she-and-success'])
    }
    case 'contact': {
      const name = s(body.name, 120)
      const subject = s(body.subject, 200)
      const topic = s(body.topic, 60)
      const message = s(body.message, 5000)
      if (name.length < 2) return { ok: false, error: 'Please enter your name.', fields: { name: 'required' } }
      if (!EMAIL.test(email)) return { ok: false, error: 'Please enter a valid email address.', fields: { email: 'invalid' } }
      if (message.length < 10) return { ok: false, error: 'Please add a little more detail to your message.', fields: { message: 'short' } }
      return ok(email, name, { name, ...(topic ? { topic } : {}), ...(subject ? { subject } : {}), message, source }, false, '', false, ['contact', ...(topic ? [topic.toLowerCase().replace(/[^a-z]+/g, '-')] : [])])
    }
    case 'advertise': {
      // "Advertise With Us" page: media kit / partnership request.
      const name = s(body.name, 120)
      const company = s(body.company, 200)
      const interest = s(body.interest, 120)
      const message = s(body.message, 5000)
      const f: Record<string, string> = {}
      if (name.length < 2) f.name = 'Full name is required.'
      if (!company) f.company = 'Company is required.'
      if (!EMAIL.test(email)) f.email = 'Enter a valid email address.'
      if (Object.keys(f).length) return { ok: false, error: 'Please fix the highlighted fields.', fields: f }
      return ok(email, name, { name, company, interest, message, source }, false, '', false, ['advertise'])
    }
    /* ---- Awards website (sheandsuccessawards.ca): field messages are shown to the visitor as they are. ---- */
    case 'awards-newsletter': {
      if (!EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address, like name@example.com.', fields: { email: 'Enter a valid email address, like name@example.com.' } }
      if (!yes(body.consent)) return { ok: false, error: 'Please check the consent box so we can email you.', fields: { consent: 'Please check the consent box so we can email you.' } }
      const consentText = s(body.consentText, 400) || CONSENT.awardsNewsletter
      return ok(email, '', { source }, true, consentText, true, ['newsletter', 'she-and-success-awards'])
    }
    case 'awards-contact':
    case 'awards-sponsorship': {
      const f: Record<string, string> = {}
      const firstName = s(body.firstName, 100)
      const lastName = s(body.lastName, 100)
      const phone = s(body.phone, 30)
      const message = s(body.message, 5000)
      const company = s(body.company, 200)
      const topic = s(body.topic, 100)
      const tier = s(body.tier, 100)
      if (!firstName) f.firstName = 'Enter your first name.'
      if (!lastName) f.lastName = 'Enter your last name.'
      if (!EMAIL.test(email)) f.email = 'Enter a valid email address, like name@example.com.'
      if (phone && !/^[+()\d\s.-]{7,20}$/.test(phone)) f.phone = 'Enter a valid phone number or leave it blank.'
      if (message.length < 10) f.message = 'Tell us a little more (at least 10 characters).'
      if (!yes(body.privacyConsent)) f.agree = 'Please agree to the privacy policy.'
      if (type === 'awards-sponsorship' && !company) f.company = 'Enter your organization.'
      if (type === 'awards-contact' && !topic) f.topic = 'Choose what you are interested in.'
      if (Object.keys(f).length) return { ok: false, error: 'Please fix the highlighted fields.', fields: f }
      const name = `${firstName} ${lastName}`
      const data = type === 'awards-sponsorship' ? { firstName, lastName, phone, company, package: tier, message, source } : { firstName, lastName, phone, topic, message, source }
      return ok(email, name, data, false, '', false, [type])
    }
    /* ---- Foundation website (sheandsuccessfoundation.ca): the e-mail sign-up boxes. ---- */
    case 'foundation-signup': {
      if (!EMAIL.test(email)) return { ok: false, error: 'Please enter a valid email address.', fields: { email: 'invalid' } }
      const form = s(body.form, 80)
      return ok(email, '', { form, source }, false, '', false, ['foundation'])
    }
    default:
      return { ok: false, error: 'Unknown form' }
  }
}

function ok(
  email: string,
  name: string,
  data: Record<string, unknown>,
  consentGiven: boolean,
  consentText: string,
  subscribe: boolean,
  tags: string[],
): Result {
  return { ok: true, value: { email, name, data, consentGiven, consentText, subscribe, tags } }
}
