'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export function Logo({ href = '/' }: { href?: string }) {
  return <Link href={href} className="logo" aria-label="Blogram home">Blogram<i>.</i></Link>
}

const LINKS = [
  { label: 'Read', href: '/dashboard' },
  { label: 'Saved', href: '/saved' },
  { label: 'Write', href: '/editor' },
]

export default function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  return (
    <header className="site-header">
      <div className="wrap bar">
        <Logo href={user ? '/dashboard' : '/'} />
        {user && (
          <nav className="nav" aria-label="Primary">
            {LINKS.map(l => (
              <Link key={l.href} href={l.href} aria-current={pathname.startsWith(l.href) ? 'page' : undefined}>{l.label}</Link>
            ))}
          </nav>
        )}
        <div className="header-actions">
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/profile" className="btn btn-line btn-sm" aria-label="Your profile">
                <span className="hide-sm">{user.name.split(' ')[0]}</span>
                <span className="sr-only">Profile</span>
                <svg className="show-sm-only" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); router.push('/') }}>Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link href="/register" className="btn btn-ink btn-sm">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
