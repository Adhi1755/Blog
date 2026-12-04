'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { usePosts } from '../hooks/usePosts'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import Avatar from '../components/Avatar'
import { useToast } from '../components/Toast'

export default function ProfilePage() {
  const router = useRouter()
  const toast = useToast()
  const { user, loading } = useAuth()
  const { posts, hydrated, deletePost } = usePosts()

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])
  if (loading || !user) return <><SiteHeader /><main id="main" /></>

  const mine = hydrated
    ? posts.filter(p => (p.author.id !== undefined ? p.author.id === user.id : p.author.name === user.name))
    : []
  const sum = (f: (p: (typeof mine)[number]) => number) => mine.reduce((n, p) => n + f(p), 0)
  const stats = [
    { label: 'Posts', value: mine.length },
    { label: 'Likes', value: sum(p => p.likes ?? 0) },
    { label: 'Views', value: sum(p => p.views ?? 0) },
    { label: 'Comments', value: sum(p => p.comments?.length ?? 0) },
  ]

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap" style={{ paddingTop: 40 }}>
        <section style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
          <Avatar name={user.name} large />
          <div style={{ flex: 1, minWidth: 200 }}>
            <p className="eyebrow">Operator profile</p>
            <h1 style={{ fontSize: 'clamp(30px,4vw,44px)', marginTop: 6 }}>{user.name}</h1>
            <p className="muted mono" style={{ fontSize: 13 }}>{user.email}</p>
          </div>
          <Link href="/editor" className="btn btn-primary">+ New post</Link>
        </section>

        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 16, margin: '32px 0 48px' }}>
          {stats.map(s => (
            <div key={s.label} className="panel spot hud">
              <dt className="label">{s.label}</dt>
              <dd className="stat-num">{s.value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>

        <h2 style={{ fontSize: 26, marginBottom: 16 }}>Your posts <span className="mono faint" style={{ fontSize: 15 }}>[{mine.length}]</span></h2>
        {mine.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', padding: 48 }}>
            <p className="muted" style={{ marginBottom: 16 }}>You haven’t published anything yet.</p>
            <Link href="/editor" className="btn btn-ink">Write your first post</Link>
          </div>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mine.map(p => (
              <li key={p.slug} className="panel" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <Link href={`/blog/${p.slug}`} style={{ fontFamily: 'var(--font-display)', fontSize: 21, fontWeight: 600, letterSpacing: '-0.02em' }}>{p.title}</Link>
                  <div className="faint" style={{ fontSize: 13, marginTop: 4 }}>
                    {p.category} · {p.date} · {(p.views ?? 0).toLocaleString()} {p.views === 1 ? 'view' : 'views'} · ♥ {p.likes ?? 0}{p.featured && ' · Featured'}
                  </div>
                </div>
                <Link href={`/editor?edit=${p.slug}`} className="btn btn-line btn-sm">Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={() => {
                  if (window.confirm(`Delete “${p.title}” permanently?`)) { deletePost(p.slug); toast('Post deleted') }
                }}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
