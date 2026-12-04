'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from './context/AuthContext'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'

const FEATURES = [
  { icon: '✍️', title: 'Markdown, with a live preview', body: 'Write in plain text, flip to Preview to see exactly what readers will get. Code blocks, callouts, quotes, images and lists included.' },
  { icon: '✨', title: 'AI category prediction', body: 'A TF-IDF + SVM model reads your title and summary and suggests a category, so posts land in the right place without any tagging chores.' },
  { icon: '💾', title: 'Drafts that survive', body: 'New posts autosave as you type. Close the tab mid-sentence and pick up right where you left off.' },
  { icon: '🔎', title: 'Find anything fast', body: 'Search across titles, tags and authors, filter by category or tag, sort by newest or most loved, and bookmark posts for later.' },
  { icon: '📖', title: 'A calm reading experience', body: 'Serif typography, a reading-progress bar, a table of contents that follows you, and related posts when you’re done.' },
  { icon: '🌗', title: 'Light and dark', body: 'Follows your system theme out of the box, with a one-click switch that remembers your choice.' },
]

const STEPS = [
  { n: '1', title: 'Create an account', body: 'Email and a password. That’s it.' },
  { n: '2', title: 'Write your post', body: 'Draft in Markdown, preview it, let the model suggest a category.' },
  { n: '3', title: 'Publish and talk', body: 'Readers can like, save and comment the moment it’s live.' },
]

export default function LandingPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  useEffect(() => { if (!loading && user) router.replace('/dashboard') }, [loading, user, router])

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="wrap" style={{ paddingTop: 'clamp(56px,9vw,120px)', paddingBottom: 'clamp(40px,6vw,72px)', textAlign: 'center' }}>
          <p className="eyebrow fade-up">A home for long-form thinking</p>
          <h1 className="fade-up d1" style={{ fontSize: 'clamp(44px,8vw,92px)', maxWidth: 960, margin: '16px auto 0', lineHeight: 1.02 }}>
            Write what you think.<br /><em style={{ color: 'var(--accent)', fontWeight: 500 }}>Find who’s listening.</em>
          </h1>
          <p className="muted fade-up d2" style={{ fontSize: 'clamp(17px,2vw,21px)', maxWidth: 620, margin: '24px auto 0' }}>
            Blogram is a publishing platform with a distraction-free Markdown editor, smart categorisation and a reading experience that stays out of the way.
          </p>
          <div className="fade-up d3" style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 36, flexWrap: 'wrap' }}>
            <Link href="/register" className="btn btn-primary btn-lg">Start writing — it’s free</Link>
            <Link href="/login" className="btn btn-line btn-lg">I have an account</Link>
          </div>

          {/* Product peek */}
          <div className="panel fade-up d3" aria-hidden="true" style={{ maxWidth: 820, margin: '64px auto 0', textAlign: 'left', padding: 0, boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', gap: 6, padding: '12px 16px', borderBottom: '1px solid var(--line)', background: 'var(--surface-2)' }}>
              {['#ff6159', '#ffbd2e', '#28c941'].map(c => <span key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />)}
            </div>
            <div className="peek">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, lineHeight: 1.8, color: 'var(--ink-2)' }}>
                <span style={{ color: 'var(--accent)' }}>## </span>Why server components matter<br /><br />
                Rendering on the server means <span style={{ color: 'var(--accent)' }}>**less JavaScript**</span><br />
                reaches the browser, and pages…<br /><br />
                <span style={{ color: 'var(--accent)' }}>&gt; tip:</span> start with the data, not the UI.
              </div>
              <div style={{ borderLeft: '1px solid var(--line)', paddingLeft: 24 }}>
                <span className="badge">✨ Predicted: Next.js</span>
                <h3 style={{ fontSize: 24, margin: '12px 0 6px' }}>Why server components matter</h3>
                <p className="muted" style={{ fontSize: 14 }}>Rendering on the server means less JavaScript reaches the browser, and pages…</p>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 'clamp(40px,6vw,80px)', paddingBottom: 'clamp(40px,6vw,80px)' }} aria-labelledby="features-h">
          <p className="eyebrow">What’s inside</p>
          <h2 id="features-h" style={{ fontSize: 'clamp(30px,4.5vw,46px)', margin: '8px 0 40px', maxWidth: 640 }}>Everything a writer needs. Nothing they don’t.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))', gap: 20 }}>
            {FEATURES.map(f => (
              <article key={f.title} className="panel" style={{ padding: 28 }}>
                <div style={{ fontSize: 28 }} aria-hidden="true">{f.icon}</div>
                <h3 style={{ fontSize: 22, margin: '14px 0 8px' }}>{f.title}</h3>
                <p className="muted" style={{ fontSize: 15 }}>{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 'clamp(40px,6vw,80px)', paddingBottom: 'clamp(40px,6vw,80px)' }} aria-labelledby="how-h">
          <h2 id="how-h" style={{ fontSize: 'clamp(30px,4.5vw,46px)', marginBottom: 36 }}>Three steps to your first post</h2>
          <ol style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 28 }}>
            {STEPS.map(s => (
              <li key={s.n}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 64, color: 'var(--accent)', lineHeight: 1 }}>{s.n}</span>
                <h3 style={{ fontSize: 22, margin: '8px 0 6px' }}>{s.title}</h3>
                <p className="muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap" style={{ paddingTop: '40px', paddingBottom: '0' }}>
          <div style={{ background: 'var(--ink)', color: 'var(--bg)', borderRadius: 24, padding: 'clamp(36px,6vw,72px)', textAlign: 'center' }}>
            <h2 style={{ fontSize: 'clamp(30px,5vw,52px)', maxWidth: 640, margin: '0 auto' }}>Your next idea deserves more than a notes app.</h2>
            <Link href="/register" className="btn btn-lg" style={{ background: 'var(--bg)', color: 'var(--ink)', marginTop: 28 }}>Create your account</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
