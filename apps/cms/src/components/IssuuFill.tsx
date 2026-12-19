'use client'
/**
 * Top of the magazine issue editor: paste the Issuu link, click "Fill in from Issuu".
 * Fills the month, description, cover (saved to the media library) and the next issue number from the
 * Issuu page (endpoints/issuuFill.ts). Fields that already have something are only replaced when empty,
 * except the link itself. Nothing is saved until the editor saves.
 */
import { useConfig, useField } from '@payloadcms/ui'
import React, { useState } from 'react'

type Result = { readUrl: string; month: string; desc: string; coverId: number | string | null; coverAlt: string; number: number; error?: string }

export const IssuuFill = () => {
  const { config } = useConfig()
  const api = `${config.serverURL || ''}${config.routes?.api || '/api'}`
  const readUrl = useField<string>({ path: 'readUrl' })
  const month = useField<string>({ path: 'month' })
  const desc = useField<string>({ path: 'desc' })
  const cover = useField<unknown>({ path: 'cover' })
  const coverAlt = useField<string>({ path: 'coverAlt' })
  const number = useField<number>({ path: 'number' })
  const [link, setLink] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const value = link || readUrl.value || ''

  const fill = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`${api}/magazine-from-issuu?url=${encodeURIComponent(value)}`, { credentials: 'include' })
      const r = (await res.json()) as Result
      if (!res.ok || r.error) throw new Error(r.error || `Error ${res.status}`)
      readUrl.setValue(r.readUrl)
      if (r.month && !month.value) month.setValue(r.month)
      if (r.desc && !desc.value) desc.setValue(r.desc)
      if (r.coverId && !cover.value) {
        cover.setValue(r.coverId)
        if (!coverAlt.value) coverAlt.setValue(r.coverAlt)
      }
      if (r.number && !number.value) number.setValue(r.number)
      const got = [r.month && 'month', r.desc && 'description', r.coverId && 'cover', r.number && `issue no. ${r.number}`].filter(Boolean).join(', ')
      setMsg({ ok: true, text: `Filled in: ${got || 'the link'}. Add the cover story headline, check the rest, then save.` })
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message || 'Could not read that link. Fill in the issue by hand.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="csme-fill" aria-labelledby="csme-fill-h">
      <h3 id="csme-fill-h" className="csme-fill__title">
        Start with the Issuu link
      </h3>
      <div className="csme-fill__row">
        <label className="csme-sr" htmlFor="csme-fill-url">
          Issuu link
        </label>
        <input
          id="csme-fill-url"
          className="csme-fill__input"
          type="url"
          placeholder="https://issuu.com/canadiansme/docs/…"
          value={value}
          onChange={(e) => setLink(e.target.value)}
        />
        <button type="button" className="csme-btn csme-btn--primary" onClick={fill} disabled={busy || !value}>
          {busy ? 'Reading…' : 'Fill in from Issuu'}
        </button>
      </div>
      {msg ? (
        <p className={`csme-fill__msg${msg.ok ? ' is-ok' : ' is-err'}`} role="status">
          {msg.text}
        </p>
      ) : (
        <p className="csme-fill__msg">Adds the cover, month, description and the next issue number. No embed code needed.</p>
      )}
    </section>
  )
}

export default IssuuFill
