import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Image and media hosts (Supabase Storage, the CMS, the old WordPress uploads during the move). */
const mediaHosts = [
  process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : '',
  process.env.CMS_URL ? new URL(process.env.CMS_URL).origin : '',
  'https://sheandsuccess.ca',
  'https://i.ytimg.com',
  // Province guide photos (the design takes them from canadiansme.ca).
  'https://canadiansme.ca',
].filter(Boolean)

/**
 * Content-Security-Policy. Scripts: this site, Google tag (GA4), Meta Pixel and the Fillout form embed.
 * Frames: the magazine reader (read.canadiansme.ca), YouTube/Vimeo/Spotify in old articles, the Fillout contact form.
 */
const csp = [
  "default-src 'self'",
  // Images: any https host. Old articles embed pictures from PR Newswire, canadiansme.ca, wp.com and others.
  "img-src 'self' data: blob: https:",
  `media-src 'self' ${mediaHosts.join(' ')} https://*.supabase.co`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://connect.facebook.net https://server.fillout.com`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://www.facebook.com https://server.fillout.com https://forms.canadiansme.ca",
  'frame-src https://read.canadiansme.ca https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://open.spotify.com https://forms.canadiansme.ca https://forms.fillout.com https://*.fillout.com https://www.facebook.com https://www.podbean.com https://podbean.com https://w.soundcloud.com https://embed.podcasts.apple.com https://player.simplecast.com https://www.buzzsprout.com https://anchor.fm https://podcasters.spotify.com https://www.google.com https://maps.google.com https://docs.google.com https://www.linkedin.com https://platform.twitter.com https://www.instagram.com https://canadiansme.ca https://www.canadiansme.ca',
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
]

/** CDN cache: pages 30 s (+30 s stale) so a CMS edit shows within about a minute. */
const PAGE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=30'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // WordPress URLs end with a slash (/my-article/); keep exactly the same URLs.
  trailingSlash: true,
  transpilePackages: ['@sheandsuccess/shared'],
  turbopack: { root: path.resolve(dirname, '../..') },
  images: { unoptimized: true },
  async headers() {
    const staging = process.env.SITE_NOINDEX === 'true'
    return [
      { source: '/:path*', headers: staging ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : securityHeaders },
      { source: '/:path((?!api/|_next/|assets/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ]
  },
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.sheandsuccess.ca' }], destination: 'https://sheandsuccess.ca/:path*', permanent: true },
      // WordPress address shapes Google may still have.
      { source: '/homepage-2/', destination: '/', permanent: true },
      { source: '/home/', destination: '/', permanent: true },
      { source: '/feed/rss2/', destination: '/feed/', permanent: true },
      { source: '/comments/feed/', destination: '/feed/', permanent: true },
      { source: '/category/:path*/feed/', destination: '/feed/', permanent: true },
      { source: '/tag/:slug/feed/', destination: '/feed/', permanent: true },
      { source: '/author/:slug/feed/', destination: '/feed/', permanent: true },
      { source: '/:slug/amp/', destination: '/:slug/', permanent: true },
      { source: '/amp/:slug/', destination: '/:slug/', permanent: true },
      { source: '/:slug/feed/', destination: '/:slug/', permanent: true },
      { source: '/:slug/embed/', destination: '/:slug/', permanent: true },
      { source: '/page/:n(\\d+)/', destination: '/category/latest-news/', permanent: false },
      { source: '/:y(\\d{4})/:m(\\d{2})/:rest*', destination: '/', permanent: false },
      { source: '/wp-admin/:path*', destination: '/', permanent: false },
      { source: '/wp-login.php', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
