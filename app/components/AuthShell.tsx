import type { ReactNode } from 'react'
import { Logo } from './SiteHeader'
import ThemeToggle from './ThemeToggle'

export default function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="auth-split">
      <aside className="auth-aside" aria-hidden="true">
        <Logo />
        <blockquote>
          <p>“Writing is thinking made visible.”</p>
          <footer>Write it down. Let the rest of the world find it.</footer>
        </blockquote>
        <span className="faint" style={{ fontSize: 13 }}>Markdown editor · AI categories · Dark mode</span>
      </aside>
      <main id="main" className="auth-main">
        <div style={{ position: 'absolute', top: 16, right: 16 }}><ThemeToggle /></div>
        <div style={{ width: '100%', maxWidth: 400 }} className="fade-up">
          <div className="auth-mobile-logo"><Logo /></div>
          <h1 style={{ fontSize: 34 }}>{title}</h1>
          <p className="muted" style={{ margin: '6px 0 28px' }}>{subtitle}</p>
          {children}
          <p className="muted" style={{ marginTop: 24, fontSize: 14, textAlign: 'center' }}>{footer}</p>
        </div>
      </main>
    </div>
  )
}
