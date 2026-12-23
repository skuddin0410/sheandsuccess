import { NextResponse } from 'next/server'

import { SS_CONFIG } from '@/design/config'

/** A stable address for the sponsorship deck: sends the visitor to the current PDF. */
export async function GET(req: Request) {
  return NextResponse.redirect(new URL(SS_CONFIG.sponsorshipDeck, req.url), 307)
}
