/**
 * Public, non-secret settings (from the design's site-config.js). Never put credentials here.
 * Forms post to this website's /api/forms/<kind>, which hands them to the shared CMS Inbox.
 */
export const SS_CONFIG = {
  apiBase: '/api',
  formsProvider: '',
  // 'upcoming' | 'open' | 'closed' — drives every nomination button and the /nominate-now page.
  nominationStatus: 'closed' as 'upcoming' | 'open' | 'closed',
  nominationYear: 2026,
  // Nominations are collected by the organization's existing external form (not stored by this site).
  nominationFormUrl: 'https://forms.canadiansme.ca/sheandsuccess2026-nominate-a-small-business',
  contactEmail: 'info@sheandsuccess.ca',
  sponsorshipDeck: '/assets/docs/she-and-success-sponsorship-deck-2026.pdf',
  mediaKitUrl: 'https://docsend.com/v/yzwq9/sheandsuccess-media-kit',
}

type FormError = Error & { fields?: Record<string, string>; code?: unknown }

export const SSForms = {
  validEmail: (v: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()),
  validPhone: (v: unknown) => !v || /^[+()\d\s.-]{7,20}$/.test(String(v).trim()),
  /** Sends a form to /api/forms/<kind>. Never fakes success: any problem is thrown with a message for the visitor. */
  async submit(kind: string, payload: Record<string, unknown>) {
    let res: Response
    try {
      res = await fetch(`${SS_CONFIG.apiBase}/forms/${kind}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: location.pathname, ...payload }),
      })
    } catch {
      const n: FormError = new Error('We could not reach the server. Check your connection and try again.')
      n.code = 'network'
      throw n
    }
    let body: { message?: string; fields?: Record<string, string> } = {}
    try {
      body = await res.json()
    } catch {}
    if (!res.ok) {
      const f: FormError = new Error(body.message || 'Something went wrong. Please try again.')
      f.fields = body.fields || {}
      f.code = res.status
      throw f
    }
    return body
  },
}
