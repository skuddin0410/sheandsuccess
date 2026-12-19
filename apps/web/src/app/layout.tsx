import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import Script from 'next/script'

import { getChrome } from '@/lib/cms'
import { NOINDEX, SITE_NAME, SITE_URL } from '@/lib/seo'
import { Footer, Header } from '@/ui/Site'

import '@fontsource/lora/400.css'
import '@fontsource/lora/400-italic.css'
import '@fontsource/lora/500.css'
import '@fontsource/lora/600.css'
import '@fontsource/lora/700.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/700.css'
import '@fontsource/jost/400.css'
import '@fontsource/jost/500.css'
import '@fontsource/jost/600.css'
import './site.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'She & Success | Empowering Women Entrepreneurs & Leaders', template: `%s - ${SITE_NAME}` },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
  alternates: { types: { 'application/rss+xml': `${SITE_URL}/feed/` } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.split(',').map((v) => v.trim()) } } : {}),
  icons: { icon: [{ url: '/assets/favicon-32.png', sizes: '32x32' }, { url: '/assets/favicon-192.png', sizes: '192x192' }], apple: '/assets/favicon-192.png' },
}

export const viewport: Viewport = { themeColor: '#000000', width: 'device-width', initialScale: 1 }

/** Google tag (same one the WordPress site used, via Site Kit) and the Meta Pixel. Only on the live, indexable site. */
const GA_ID = (process.env.GA_ID || 'GT-PZX3LJH9').trim()
const PIXEL_ID = (process.env.META_PIXEL_ID || '1635108561442016').trim()

const ORG = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/assets/she-and-success-logo.png`, sameAs: ['https://www.facebook.com/sheandsuccessbusinessmagazine/', 'https://x.com/shesuccessmag', 'https://www.instagram.com/sheandsuccess_businessmagazine/', 'https://www.linkedin.com/company/she-and-success-business-magazine'] },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, inLanguage: 'en-US', publisher: { '@id': `${SITE_URL}/#organization` }, potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/?s={search_term_string}`, 'query-input': 'required name=search_term_string' } },
  ],
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const chrome = await getChrome()
  return (
    <html lang="en-US">
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
        <Header c={chrome} />
        <main id="content">{children}</main>
        <Footer c={chrome} />
        {!NOINDEX && GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
          </>
        ) : null}
        {!NOINDEX && PIXEL_ID ? (
          <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}</Script>
        ) : null}
      </body>
    </html>
  )
}
