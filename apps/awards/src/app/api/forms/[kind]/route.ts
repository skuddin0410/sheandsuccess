import { AWARDS_FORM_KINDS as FORM_KINDS } from '@sheandsuccess/shared/awards'
import { NextResponse, type NextRequest } from 'next/server'

import { postForm } from '@/lib/cms'

/** The website's forms post here; the message is handed to the shared CMS Inbox (server to server, never public). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params
  if (!(FORM_KINDS as readonly string[]).includes(kind)) return NextResponse.json({ message: 'Unknown form.' }, { status: 404 })
  // Only this website's own pages may post (blocks other sites from using the endpoint).
  const origin = req.headers.get('origin')
  if (origin && new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ message: 'Not allowed.' }, { status: 403 })
  const text = await req.text()
  if (text.length > 20_000) return NextResponse.json({ message: 'Message too long.' }, { status: 413 })
  let body: Record<string, unknown>
  try {
    body = JSON.parse(text)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object')
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 })
  }
  // Visitor IP for the CMS rate limit. CloudFront's viewer-address header can't be forged by the client.
  const viewer = req.headers.get('cloudfront-viewer-address') || ''
  const ip = (viewer ? viewer.replace(/:\d+$/, '').replace(/^\[|\]$/g, '') : '') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  try {
    const r = await postForm(kind, body, ip, (req.headers.get('user-agent') || '').slice(0, 300))
    return NextResponse.json(r.data, { status: r.status, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ message: 'We could not send your message right now. Please try again, or email info@sheandsuccess.ca.' }, { status: 502 })
  }
}
