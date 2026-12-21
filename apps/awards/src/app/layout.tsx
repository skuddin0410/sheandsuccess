import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { getChrome } from '@/lib/cms'
import { NOINDEX, SITE_NAME, SITE_URL } from '@/lib/seo'
import Footer from '@/ui/Footer'
import Header from '@/ui/Header'

import './site.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: 'The She & Success Business Awards celebrate women entrepreneurs, leaders, and innovators across Canada.',
  icons: { icon: '/assets/brand/logo.png' },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.split(',').map((v) => v.trim()) } } : {}),
}

export const viewport: Viewport = { themeColor: '#070806', width: 'device-width', initialScale: 1 }

export const dynamic = 'force-dynamic'

const GA_ID = (process.env.GA_ID || '').trim()

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'She & Success Business Awards',
  url: SITE_URL + '/',
  parentOrganization: {
    '@type': 'Organization',
    name: 'Cmarketing Inc.',
    address: { '@type': 'PostalAddress', streetAddress: 'Unit 202 - 6345 Dixie Rd', addressLocality: 'Mississauga', postalCode: 'L5T 1M9', addressRegion: 'ON', addressCountry: 'CA' },
  },
  sameAs: ['https://sheandsuccess.ca', 'https://www.instagram.com/sheandsuccess_businessmagazine/', 'https://linkedin.com/company/she-and-success-business-magazine'],
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const chrome = await getChrome()
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/assets/fonts/lora-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/cormorant-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <Header logo={chrome.logo} logoAlt={chrome.logoAlt} nav={chrome.nav} status={chrome.status} />
        {children}
        <Footer chrome={chrome} />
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
