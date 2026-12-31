/** Counts what readers use (interview opens, calculator starts, guide opens, sign-ups, script copies) in Google Analytics, when it is on. */
export function track(event: string, params: Record<string, string> = {}) {
  try {
    ;(window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', event, params)
  } catch {}
}
