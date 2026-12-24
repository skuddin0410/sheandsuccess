import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { NOINDEX, SITE_NAME, SITE_URL } from '@/lib/seo'
import Behaviour from '@/design/Behaviour'

import '@/design/fonts.css'
import '@/design/generated/site.css'
import '@/design/extra.css'
import '@/design/herocard.css'
import '@/design/awards-hero.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: 'The She & Success Business Awards celebrate women entrepreneurs, leaders, and innovators across Canada.',
  icons: { icon: '/img/logo.png' },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.split(',').map((v) => v.trim()) } } : {}),
}

export const viewport: Viewport = { themeColor: '#1C1316', width: 'device-width', initialScale: 1 }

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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA">
      <head>
        <link rel="preload" href="/assets/fonts/hanken-grotesk-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        {children}
        <Behaviour gaId={GA_ID && !NOINDEX ? GA_ID : ''} />
      </body>
    </html>
  )
}
