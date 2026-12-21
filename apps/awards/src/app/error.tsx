'use client'

import { useRouter } from 'next/navigation'
import { startTransition, useEffect, useState } from 'react'

/**
 * Shown instead of Next's bare "Application error" screen when a page can't load (usually the CMS
 * waking up or being redeployed). It quietly tries again a few times before asking the visitor.
 */
export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter()
  const [tries, setTries] = useState(0)

  const retry = () =>
    startTransition(() => {
      router.refresh()
      reset()
    })

  useEffect(() => {
    if (tries >= 3) return
    const t = setTimeout(
      () => {
        setTries((n) => n + 1)
        retry()
      },
      2500 * (tries + 1),
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tries])

  const waiting = tries < 3
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#070806',
        color: '#fff',
        display: 'grid',
        placeItems: 'center',
        padding: '48px 24px',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ maxWidth: 520, textAlign: 'center' }}>
        <a href="/" aria-label="She & Success Business Awards home">
          <img
            src="/assets/brand/logo.png"
            alt="She & Success Business Awards"
            width={171}
            height={64}
            style={{
              height: 64,
              width: 'auto',
              margin: '0 auto 32px',
              display: 'block',
            }}
          />
        </a>
        <h1
          style={{
            fontSize: 'clamp(26px,4vw,36px)',
            lineHeight: 1.15,
            margin: '0 0 14px',
            fontWeight: 700,
          }}
        >
          {waiting ? 'Loading this page…' : 'This page is taking longer than usual.'}
        </h1>
        <p
          style={{
            color: 'rgba(255,255,255,.72)',
            fontSize: 16,
            lineHeight: 1.6,
            margin: '0 0 28px',
          }}
          role="status"
          aria-live="polite"
        >
          {waiting ? 'One moment while we fetch the latest awards information.' : 'Please try again in a moment, or head back to the homepage.'}
        </p>
        <div
          style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setTries(0)
              retry()
            }}
            style={{
              minHeight: 48,
              padding: '13px 24px',
              borderRadius: 2,
              border: 0,
              background: '#C1911A',
              color: '#070806',
              fontWeight: 700,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
          <a
            href="/"
            style={{
              minHeight: 48,
              padding: '13px 24px',
              borderRadius: 2,
              border: '1px solid rgba(255,255,255,.35)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 15,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Go to homepage
          </a>
        </div>
      </div>
    </main>
  )
}
