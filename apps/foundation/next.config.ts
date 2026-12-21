import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Image hosts the site may load: Supabase Storage (CMS pictures) and the CMS itself (local uploads). */
const mediaHosts = [process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : '', process.env.CMS_URL ? new URL(process.env.CMS_URL).origin : ''].filter(Boolean)

/** Content-Security-Policy. Inline styles are part of the design; scripts: this site, Google Analytics and the Fillout form embed (contact, advertise). */
const csp = [
  "default-src 'self'",
  `img-src 'self' data: blob: ${mediaHosts.join(' ')} https://*.supabase.co https://www.googletagmanager.com https://www.google-analytics.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "frame-src https://forms.canadiansme.ca https://*.fillout.com",
  // Development only: Next's dev tools evaluate code (never in production builds).
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://server.fillout.com`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://*.fillout.com https://forms.canadiansme.ca",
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
  // Same addresses as before: no trailing slash (/about, /programs-2).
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
      { source: '/(css|images)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      { source: '/:path((?!api/|_next/|css/|images/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
    ]
  },
  async redirects() {
    return [
      // www.sheandsuccessfoundation.ca -> sheandsuccessfoundation.ca (one address for Google), keeping the path.
      { source: '/:path*', has: [{ type: 'host', value: 'www.sheandsuccessfoundation.ca' }], destination: 'https://sheandsuccessfoundation.ca/:path*', permanent: true },
      // The Eleventy build answered at both /about and /about.html: keep the .html links working.
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/:path((?!api/|_next/|css/|images/).+)\\.html', destination: '/:path', permanent: true },
      { source: '/stories', destination: '/blog-stories-2', permanent: true },
      { source: '/programs', destination: '/programs-2', permanent: true },
      { source: '/blog', destination: '/blog-stories-2', permanent: true },
    ]
  },
}

export default nextConfig
