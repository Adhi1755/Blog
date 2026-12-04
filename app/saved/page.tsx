'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { usePosts } from '../hooks/usePosts'
import { useBookmarks } from '../hooks/useBookmarks'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import PostCard from '../components/PostCard'

export default function SavedPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const { posts, hydrated } = usePosts()
  const { slugs } = useBookmarks()

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])

  const saved = slugs.map(s => posts.find(p => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p)

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap" style={{ paddingTop: 40 }}>
        <p className="eyebrow">Queue</p>
        <h1 style={{ fontSize: 'clamp(32px,5vw,52px)', margin: '8px 0 32px' }}>Saved <span className="glow-text">posts</span></h1>
        {!user || !hydrated ? null : saved.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
            {saved.map(p => <PostCard key={p.slug} post={p} />)}
          </div>
        ) : (
          <div className="panel" style={{ textAlign: 'center', padding: 56 }}>
            <h2 style={{ fontSize: 26 }}>Queue empty.</h2>
            <p className="muted" style={{ margin: '8px 0 20px' }}>Tap the bookmark on any post to keep it here.</p>
            <Link href="/dashboard" className="btn btn-ink">Browse posts</Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
