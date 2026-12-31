import React from 'react'

import { Arr } from './Arr'

export type FormVals = {
  email: string
  emailError: string
  consent: boolean
  consentError: string
  subscribed: boolean
  sendingNl: boolean
  onEmail: React.ChangeEventHandler<HTMLInputElement>
  onConsent: React.ChangeEventHandler<HTMLInputElement>
  onSubscribe: React.FormEventHandler<HTMLFormElement>
}

/** The one newsletter offer and form, used on the homepage and on /newsletter/. */
export function BriefingForm({ v, h1 = false }: { v: FormVals; h1?: boolean }) {
  const H = h1 ? 'h1' : 'h2'
  return (
    <div className="hm-brief">
      <p className="hm-k">The She &amp; Success Briefing / Free</p>
      <H className="hm-h2">
        Worth <em>forwarding.</em>
      </H>
      <p className="hm-body">One interview, one tool and a Canadian opportunity to share with someone you know.</p>
      {v.subscribed ? (
        <div role="status" className="hm-done">
          <strong>Thank you. One more step.</strong>
          <span>Check your inbox and confirm your address to start receiving the Briefing.</span>
        </div>
      ) : (
        <form onSubmit={v.onSubscribe} noValidate>
          <label htmlFor="nl-email">Email address</label>
          <input id="nl-email" type="email" value={v.email} onChange={v.onEmail} placeholder="you@example.ca" autoComplete="email" aria-invalid={!!v.emailError} aria-describedby="nl-msg" />
          <div className="hm-consent">
            <input id="nl-consent" type="checkbox" checked={v.consent} onChange={v.onConsent} aria-invalid={!!v.consentError} aria-describedby="nl-msg" />
            <span>
              <label htmlFor="nl-consent">I agree to receive the Briefing. Unsubscribe anytime.</label> <a href="/privacy-policy/">Privacy policy</a>
            </span>
          </div>
          <button type="submit" className="hm-btn" disabled={v.sendingNl}>
            {v.sendingNl ? 'Sending…' : 'Get the Briefing'} <Arr />
          </button>
          <p id="nl-msg" role="alert" className="hm-err">
            {[v.emailError, v.consentError].filter(Boolean).join(' ')}
          </p>
        </form>
      )}
    </div>
  )
}
