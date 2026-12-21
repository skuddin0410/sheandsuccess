import { NextResponse } from 'next/server'

import { getChrome } from '@/lib/cms'

/** A stable address for the sponsorship deck: sends the visitor to the PDF currently chosen in the CMS. */
export async function GET(req: Request) {
  const chrome = await getChrome().catch(() => null)
  const url = chrome?.deckUrl || new URL('/sponsors-partners', req.url).toString()
  return NextResponse.redirect(url, 307)
}
