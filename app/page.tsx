'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from './context/AuthContext'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import ComposerDemo from './components/ComposerDemo'

const PIPELINE = [
  { n: '01', title: 'Draft', body: 'Markdown with a formatting toolbar. Autosaves as you type.' },
  { n: '02', title: 'Preview', body: 'A live, side-by-side render using the exact reader component.' },
  { n: '03', title: 'Classify', body: 'A TF-IDF + SVM model suggests the category. Override anytime.' },
  { n: '04', title: 'Publish', body: 'Validated, indexed and live — with a run log you can watch.' },
]

const BENTO = [
  { cls: 'b-wide', tag: 'Studio', title: 'A split-pane writing studio', body: 'Write on the left, watch the finished article render on the right. Code blocks, callouts, quotes, images and lists — no mode switching.' },
  { cls: '', tag: 'AI', title: 'Category prediction', body: 'One click to classify a post from its title and summary. Falls back to manual if the service sleeps.' },
  { cls: '', tag: '⌘K', title: 'Command palette', body: 'Jump to any page, search any post, flip the theme — without leaving the keyboard.' },
  { cls: '', tag: 'Read', title: 'Built for reading', body: 'Progress bar, scroll-spying table of contents, copyable code windows, related posts.' },
  { cls: 'b-wide', tag: 'Library', title: 'Find it. Save it. Come back to it.', body: 'Search across titles, tags and authors; filter by category; sort by newest, most liked or most viewed; bookmark for later.' },
  { cls: '', tag: 'Theme', title: 'Dark by default', body: 'A mission-control dark theme with a crisp light option that remembers your choice.' },
]

export default function LandingPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  useEffect(() => { if (!loading && user) router.replace('/dashboard') }, [loading, user, router])

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="wrap hero">
          <p className="badge fade-up"><span className="status-dot" /> Studio online</p>
          <h1 className="hero-title fade-up d1">
            Write at the speed<br />of <span className="glow-text">thought.</span>
          </h1>
          <p className="muted hero-sub fade-up d2">
            Blogram is a publishing platform for people who ship ideas: a live-preview Markdown studio, AI-assisted categorisation and a reading experience that gets out of the way.
          </p>
          <div className="fade-up d3" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register" className="btn btn-primary btn-lg">Launch the studio →</Link>
            <Link href="/login" className="btn btn-line btn-lg">Log in</Link>
          </div>
          <p className="faint mono fade-up d3" style={{ fontSize: 12, marginTop: 20 }}>
            tip: press <span className="kbd">⌘K</span> anywhere to search and navigate
          </p>
        </section>

        <section className="wrap" aria-label="Live demo of the writing studio" style={{ paddingBottom: 'clamp(48px,7vw,96px)' }}>
          <ComposerDemo />
        </section>

        <section className="wrap" aria-labelledby="pipe-h" style={{ paddingTop: 24, paddingBottom: 'clamp(48px,7vw,96px)' }}>
          <p className="eyebrow">Pipeline</p>
          <h2 id="pipe-h" className="section-title">From first line to live, in four steps.</h2>
          <ol className="pipeline">
            {PIPELINE.map(s => (
              <li key={s.n} className="pipe-step spot panel">
                <span className="pipe-n mono">{s.n}</span>
                <h3>{s.title}</h3>
                <p className="muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap" aria-labelledby="feat-h" style={{ paddingBottom: 'clamp(48px,7vw,96px)' }}>
          <p className="eyebrow">Capabilities</p>
          <h2 id="feat-h" className="section-title">Everything a writer needs. Nothing they don’t.</h2>
          <div className="bento">
            {BENTO.map(b => (
              <article key={b.title} className={`panel spot bento-card ${b.cls}`}>
                <span className="badge badge-cyan">{b.tag}</span>
                <h3>{b.title}</h3>
                <p className="muted">{b.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap">
          <div className="cta hud">
            <h2>Your next idea deserves a better launchpad.</h2>
            <Link href="/register" className="btn btn-primary btn-lg">Create your account</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
