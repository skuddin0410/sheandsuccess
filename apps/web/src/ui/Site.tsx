import Link from 'next/link'
import type { ReactNode } from 'react'

import type { ChromeData } from '@sheandsuccess/shared'
import { SmallCard } from './Cards'
import { NavMain, OffCanvas, SearchToggle } from './Client'
import { Icon } from './Icons'

const LOGO = '/assets/she-and-success-logo.png'

export function Social({ s, round = false }: { s: ChromeData['social']; round?: boolean }) {
  const items = (['facebook', 'x', 'instagram', 'linkedin'] as const).filter((k) => s[k])
  return (
    <div className={`social${round ? ' social-round' : ''}`}>
      {items.map((k) => (
        <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer" aria-label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)}>
          <Icon name={k} size={round ? 14 : 15} />
        </a>
      ))}
    </div>
  )
}

function Logo({ c }: { c: ChromeData }) {
  return (
    <Link href="/" className="logo" aria-label={`${c.siteName} — home`}>
      <img src={c.logo?.src || LOGO} alt={c.siteName} width={800} height={300} />
    </Link>
  )
}

export function Header({ c }: { c: ChromeData }) {
  return (
    <header className="site-header">
      <div className="head-top">
        <div className="wrap head-top-in">
          <div className="head-mobile-left">
            <OffCanvas menu={c.menu} social={<Social s={c.social} />} />
          </div>
          <Logo c={c} />
          <div className="head-right">
            <Social s={c.social} />
            <Link href={c.subscribe.href} className="btn-subscribe">
              {c.subscribe.label}
            </Link>
            <div className="head-mobile-search">
              <SearchToggle />
            </div>
          </div>
        </div>
      </div>
      <div className="head-nav">
        <div className="wrap head-nav-in">
          <OffCanvas menu={c.menu} social={<Social s={c.social} />} />
          <NavMain menu={c.menu} />
          <SearchToggle />
        </div>
      </div>
    </header>
  )
}

export function Footer({ c }: { c: ChromeData }) {
  const col = (title: string, posts: ChromeData['footer']['picks']['posts']) => (
    <div className="foot-col">
      <h3 className="foot-title">{title}</h3>
      {posts.map((p) => (
        <SmallCard key={p.id} c={p} imageLeft />
      ))}
    </div>
  )
  return (
    <footer className="site-footer">
      <div className="wrap foot-cols">
        <div className="foot-col">
          <h3 className="foot-title">About Us</h3>
          <Link href="/" className="foot-logo" aria-label="Home">
            <img src={c.logo?.src || LOGO} alt={c.siteName} width={800} height={300} loading="lazy" />
          </Link>
          <p className="foot-about">{c.footer.about}</p>
          <Social s={c.social} round />
        </div>
        {col(c.footer.picks.title, c.footer.picks.posts)}
        {col(c.footer.popular.title, c.footer.popular.posts)}
      </div>
      <div className="foot-bottom">
        <div className="wrap">{c.footer.copyright}</div>
      </div>
    </footer>
  )
}

export const Wrap = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`wrap ${className}`}>{children}</div>

/** Breadcrumbs like AIOSEO: Home » Category » Title */
export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 ? <span className="crumb-sep">»</span> : null}
          {it.href ? <Link href={it.href}>{it.label}</Link> : <span>{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}
