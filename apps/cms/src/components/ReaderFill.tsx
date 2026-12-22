'use client'
/**
 * Top of the magazine issue editor: pick an issue from read.canadiansme.ca (or paste its link) and click
 * "Fill in". Fills the month, issue date, description, cover (saved to the media library), the cover
 * headline when the reader has one, and the next issue number (endpoints/readerFill.ts). Fields that
 * already have something are only replaced when empty, except the link itself. Nothing is saved until
 * the editor saves.
 */
import { useConfig, useField } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'

type Result = {
  readUrl: string
  month: string
  issueDate: string | null
  desc: string
  title: string
  coverId: number | string | null
  coverAlt: string
  number: number
  error?: string
}
type Option = { slug: string; title: string; month: string; url: string; added: boolean }

export const ReaderFill = () => {
  const { config } = useConfig()
  const api = `${config.serverURL || ''}${config.routes?.api || '/api'}`
  const readUrl = useField<string>({ path: 'readUrl' })
  const title = useField<string>({ path: 'title' })
  const month = useField<string>({ path: 'month' })
  const issueDate = useField<string>({ path: 'issueDate' })
  const desc = useField<string>({ path: 'desc' })
  const cover = useField<unknown>({ path: 'cover' })
  const coverAlt = useField<string>({ path: 'coverAlt' })
  const number = useField<number>({ path: 'number' })
  const [link, setLink] = useState<string>('')
  const [options, setOptions] = useState<Option[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    let alive = true
    fetch(`${api}/magazine-reader-issues`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : { issues: [] }))
      .then((d: { issues?: Option[] }) => alive && setOptions(d.issues || []))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [api])

  const value = link || readUrl.value || ''

  const fill = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`${api}/magazine-from-reader?url=${encodeURIComponent(value)}`, { credentials: 'include' })
      const r = (await res.json()) as Result
      if (!res.ok || r.error) throw new Error(r.error || `Error ${res.status}`)
      readUrl.setValue(r.readUrl)
      if (r.title && !title.value) title.setValue(r.title)
      if (r.month && !month.value) month.setValue(r.month)
      if (r.issueDate && !issueDate.value) issueDate.setValue(r.issueDate)
      if (r.desc && !desc.value) desc.setValue(r.desc)
      if (r.coverId && !cover.value) {
        cover.setValue(r.coverId)
        if (!coverAlt.value) coverAlt.setValue(r.coverAlt)
      }
      if (r.number && !number.value) number.setValue(r.number)
      const got = [r.month && 'month', r.desc && 'description', r.coverId && 'cover', r.number && `issue no. ${r.number}`].filter(Boolean).join(', ')
      setMsg({ ok: true, text: `Filled in: ${got || 'the link'}. ${r.title ? 'Check' : 'Add'} the cover story headline, check the rest, then save.` })
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message || 'Could not read that link. Fill in the issue by hand.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="csme-fill" aria-labelledby="csme-fill-h">
      <h3 id="csme-fill-h" className="csme-fill__title">
        Start with the issue on read.canadiansme.ca
      </h3>
      {options.length ? (
        <div className="csme-fill__row">
          <label className="csme-sr" htmlFor="csme-fill-pick">
            Pick an issue
          </label>
          <select id="csme-fill-pick" className="csme-fill__input" value="" onChange={(e) => e.target.value && setLink(e.target.value)}>
            <option value="">Pick a She & Success issue…</option>
            {options.map((o) => (
              <option key={o.slug} value={o.url}>
                {o.month || o.title}
                {o.added ? ' (already added)' : ''}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="csme-fill__row" style={{ marginTop: options.length ? 8 : 0 }}>
        <label className="csme-sr" htmlFor="csme-fill-url">
          read.canadiansme.ca link
        </label>
        <input
          id="csme-fill-url"
          className="csme-fill__input"
          type="url"
          placeholder="https://read.canadiansme.ca/read?issue=…"
          value={value}
          onChange={(e) => setLink(e.target.value)}
        />
        <button type="button" className="csme-btn csme-btn--primary" onClick={fill} disabled={busy || !value}>
          {busy ? 'Reading…' : 'Fill in'}
        </button>
      </div>
      {msg ? (
        <p className={`csme-fill__msg${msg.ok ? ' is-ok' : ' is-err'}`} role="status">
          {msg.text}
        </p>
      ) : (
        <p className="csme-fill__msg">
          Adds the cover, month, issue date, description and the next issue number. The homepage always shows the newest She & Success issue on
          read.canadiansme.ca by itself; adding it here is only for the issue list.
        </p>
      )}
    </section>
  )
}

export default ReaderFill
