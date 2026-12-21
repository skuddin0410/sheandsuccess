import { NextResponse, type NextRequest } from 'next/server'

import { postSignup } from '@/lib/cms'

/** The e-mail sign-up boxes post here; the entry is filed in the shared CMS Inbox (server to server). */
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ ok: false }, { status: 403 })
  const text = await req.text()
  if (text.length > 5_000) return NextResponse.json({ ok: false }, { status: 413 })
  let body: Record<string, unknown>
  try {
    body = JSON.parse(text)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object')
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const viewer = req.headers.get('cloudfront-viewer-address') || ''
  const ip = (viewer ? viewer.replace(/:\d+$/, '').replace(/^\[|\]$/g, '') : '') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  try {
    const r = await postSignup({ email: body.email, form: body.form, source: body.source, company_website: body.company_website }, ip, (req.headers.get('user-agent') || '').slice(0, 300))
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : r.status === 200 ? 400 : r.status, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 })
  }
}
