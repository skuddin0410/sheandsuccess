import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Image hosts the site may load: Supabase Storage (CMS pictures) and the CMS itself (local uploads). */
const mediaHosts = [process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : '', process.env.CMS_URL ? new URL(process.env.CMS_URL).origin : ''].filter(Boolean)

/** Content-Security-Policy. Inline styles are part of the design; scripts are this site plus Google Analytics. */
const csp = [
  "default-src 'self'",
  `img-src 'self' data: blob: ${mediaHosts.join(' ')} https://*.supabase.co https://www.googletagmanager.com https://www.google-analytics.com`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  // Development only: Next's dev tools evaluate code (never in production builds).
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

/** CDN cache for pages: 30 s, then up to 30 s of a saved copy while a fresh one is fetched (as on CanadianSME). */
const PAGE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=30'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Same addresses as the Webflow site: no trailing slash (/about, /categories).
  trailingSlash: false,
  transpilePackages: ['@sheandsuccess/shared'],
  turbopack: { root: path.resolve(dirname, '../..') },
  images: { unoptimized: true },
  experimental: {
    // Keep visited and prefetched pages in the browser so switching between them is instant
    // (dynamic pages: 60 s, after which they are fetched again in the background on the next visit).
    staleTimes: { dynamic: 60, static: 300 },
  },
  async headers() {
    const staging = process.env.SITE_NOINDEX === 'true'
    return [
      { source: '/:path*', headers: staging ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : securityHeaders },
      { source: '/assets/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/:path((?!api/|_next/|assets/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
    ]
  },
  async redirects() {
    return [
      // www.sheandsuccessawards.ca -> sheandsuccessawards.ca (one address for Google), keeping the path.
      { source: '/:path*', has: [{ type: 'host', value: 'www.sheandsuccessawards.ca' }], destination: 'https://sheandsuccessawards.ca/:path*', permanent: true },
      // Safety-net redirects (docs/REDIRECTS.md of the static build).
      { source: '/:page(index|about|categories|sponsors-partners|judging-panel|faq|contact|nominate-now|privacy|terms-of-service).dc.html', destination: '/:page', permanent: true },
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/home', destination: '/', permanent: true },
      { source: '/apply-now', destination: '/categories', permanent: true },
      { source: '/apply', destination: '/categories', permanent: true },
      { source: '/sponsorship', destination: '/sponsors-partners', permanent: true },
      { source: '/sponsors', destination: '/sponsors-partners', permanent: true },
      { source: '/faqs', destination: '/faq', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms', destination: '/terms-of-service', permanent: true },
      { source: '/nominate', destination: '/nominate-now', permanent: true },
      { source: '/judges', destination: '/judging-panel', permanent: true },
    ]
  },
}

export default nextConfig
