'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export const OPEN_PALETTE_EVENT = 'blogram:palette'

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="Blogram home">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5l8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4z" />
        <path d="M8.5 12h7M12 8.5v7" strokeLinecap="round" />
      </svg>
      blogram<i>_</i>
    </Link>
  )
}

const LINKS = [
  { label: 'Feed', href: '/dashboard' },
  { label: 'Saved', href: '/saved' },
  { label: 'Studio', href: '/editor' },
]

export default function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  return (
    <header className="site-header">
      <div className="wrap">
        <div className="bar">
          <Logo href={user ? '/dashboard' : '/'} />
          {user && (
            <nav className="nav" aria-label="Primary">
              {LINKS.map(l => (
                <Link key={l.href} href={l.href} aria-current={pathname.startsWith(l.href) ? 'page' : undefined}>{l.label}</Link>
              ))}
            </nav>
          )}
          <div className="header-actions">
            <button type="button" className="cmd-trigger" aria-label="Open command palette"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
              <span className="hide-sm">Search</span>
              <span className="kbd hide-sm">⌘K</span>
            </button>
            <ThemeToggle />
            {user ? (
              <>
                <Link href="/profile" className="btn btn-line btn-sm" aria-label="Your profile">
                  <span className="hide-sm">{user.name.split(' ')[0]}</span>
                  <svg className="show-sm-only" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={() => { logout(); router.push('/') }}>Log out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
                <Link href="/register" className="btn btn-primary btn-sm">Get started</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
