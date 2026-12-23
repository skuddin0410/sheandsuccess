import { NextResponse } from 'next/server'

/** A stable address for the sponsorship deck PDF. */
export async function GET(req: Request) {
  return NextResponse.redirect(new URL('/assets/docs/she-and-success-sponsorship-deck-2026.pdf', req.url), 307)
}
