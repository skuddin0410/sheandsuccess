import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { getChrome } from '@/lib/cms'
import { NOINDEX, SITE_URL } from '@/lib/seo'
import Behaviour from '@/ui/Behaviour'
import Raw from '@/ui/Raw'
import { globalStyles } from '@/ui/globalStyles'
import { HEADER } from '@/ui/hero'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [{ url: '/images/69e6fb9532a736d9825baf63-697abf11d2ab4d6bdf07a150-she-and-success-1.png', type: 'image/png', sizes: '32x32' }],
    apple: '/images/69e6fbacb1646917219bff34-697abf11d2ab4d6bdf07a150-she-and-success.png',
  },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

const GA_ID = (process.env.GA_ID || '').trim()

/** Webflow's own class switch (the site's CSS uses it), set before the first paint. */
const modJs = `document.documentElement.className+=" w-mod-js"+(("ontouchstart" in window)?" w-mod-touch":"");`

export default async function RootLayout({ children }: { children: ReactNode }) {
  const chrome = await getChrome()
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modJs }} />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link href="/css/site.css" rel="stylesheet" type="text/css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond&family=Lora&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: '*{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-o-font-smoothing:antialiased}' }} />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link href="/css/extra.css" rel="stylesheet" type="text/css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link href="/css/herocard.css" rel="stylesheet" type="text/css" />
      </head>
      <body>
        <div className="page-wrapper">
          <Raw html={globalStyles} />
          {/* New header from the design PDF (the CMS header menu is no longer shown). */}
          <Raw html={HEADER} />
          {children}
          <Raw html={chrome.footer} />
        </div>
        <Behaviour />
        {GA_ID && !NOINDEX ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
            <Script id="ga4" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
          </>
        ) : null}
      </body>
    </html>
  )
}
