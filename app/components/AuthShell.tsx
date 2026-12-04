import type { ReactNode } from 'react'
import { Logo } from './SiteHeader'
import ThemeToggle from './ThemeToggle'

export default function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="auth-split">
      <aside className="auth-aside" aria-hidden="true">
        <Logo />
        <div>
          <blockquote>
            <p>Think it. <span className="glow-text">Type it.</span> Ship it.</p>
            <footer>One account. A studio, a feed and a command palette.</footer>
          </blockquote>
          <div className="term" style={{ marginTop: 28, maxWidth: 420 }}>
            <div className="term-bar"><i /><i /><i /><span>session</span></div>
            <pre><code>{'$ blogram login\n> authenticating…\n> studio ready ✓\n> press ⌘K to begin'}</code></pre>
          </div>
        </div>
        <span className="faint mono" style={{ fontSize: 12, letterSpacing: '0.08em' }}>MARKDOWN STUDIO · AI CATEGORIES · DARK MODE</span>
      </aside>
      <main id="main" className="auth-main">
        <div style={{ position: 'absolute', top: 16, right: 16 }}><ThemeToggle /></div>
        <div style={{ width: '100%', maxWidth: 400 }} className="fade-up">
          <div className="auth-mobile-logo"><Logo /></div>
          <p className="eyebrow">Access</p>
          <h1 style={{ fontSize: 38, marginTop: 8 }}>{title}</h1>
          <p className="muted" style={{ margin: '6px 0 28px' }}>{subtitle}</p>
          {children}
          <p className="muted" style={{ marginTop: 24, fontSize: 14, textAlign: 'center' }}>{footer}</p>
        </div>
      </main>
    </div>
  )
}
