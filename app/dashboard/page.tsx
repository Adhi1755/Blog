'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { usePosts } from '../hooks/usePosts'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import PostCard, { Thumb } from '../components/PostCard'
import Avatar from '../components/Avatar'
import type { Post } from '../data/posts'

type Sort = 'new' | 'popular' | 'views'
const time = (p: Post) => Date.parse(p.date) || 0

function FeedSkeleton() {
  return (
    <div className="wrap" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <div className="skeleton" style={{ height: 44, width: 280, marginBottom: 32 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" style={{ height: 340, borderRadius: 12 }} />)}
      </div>
    </div>
  )
}

export default function FeedPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const { posts, hydrated } = usePosts()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [tag, setTag] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('new')

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])

  const categories = useMemo(() => ['All', ...Array.from(new Set(posts.map(p => p.category))).sort()], [posts])
  const topTags = useMemo(() => {
    const counts = new Map<string, number>()
    posts.forEach(p => p.tags?.forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t)
  }, [posts])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = posts.filter(p =>
      (category === 'All' || p.category === category) &&
      (!tag || p.tags?.includes(tag)) &&
      (!q || [p.title, p.excerpt, p.author.name, p.category, ...(p.tags ?? [])].some(f => f.toLowerCase().includes(q)))
    )
    const by: Record<Sort, (a: Post, b: Post) => number> = {
      new: (a, b) => time(b) - time(a),
      popular: (a, b) => (b.likes ?? 0) - (a.likes ?? 0),
      views: (a, b) => (b.views ?? 0) - (a.views ?? 0),
    }
    return list.sort(by[sort])
  }, [posts, query, category, tag, sort])

  if (loading || !user || !hydrated) return <><SiteHeader /><main id="main"><FeedSkeleton /></main></>

  const filtering = query.trim() !== '' || category !== 'All' || tag !== null
  const hero = !filtering ? filtered.find(p => p.featured) ?? null : null
  const grid = hero ? filtered.filter(p => p !== hero) : filtered

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="wrap" style={{ paddingTop: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <p className="eyebrow">Your reading list</p>
              <h1 style={{ fontSize: 'clamp(32px,5vw,48px)', marginTop: 6 }}>Good to see you, {user.name.split(' ')[0]}.</h1>
            </div>
            <Link href="/editor" className="btn btn-primary">Write a post</Link>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 420 }}>
              <label htmlFor="feed-search" className="sr-only">Search posts</label>
              <input id="feed-search" type="search" className="input" style={{ paddingLeft: 40 }} placeholder="Search titles, tags, authors…"
                value={query} onChange={e => setQuery(e.target.value)} />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ink-3)" strokeWidth="2" strokeLinecap="round" style={{ position: 'absolute', left: 14, top: 14 }}>
                <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
              </svg>
            </div>
            <label className="sr-only" htmlFor="feed-sort">Sort posts</label>
            <select id="feed-sort" className="select" style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value as Sort)}>
              <option value="new">Newest</option>
              <option value="popular">Most liked</option>
              <option value="views">Most viewed</option>
            </select>
          </div>

          <div role="group" aria-label="Filter by category" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
            {categories.map(c => (
              <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
          {topTags.length > 0 && (
            <div role="group" aria-label="Filter by tag" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
              <span className="faint" style={{ fontSize: 13 }}>Tags</span>
              {topTags.map(t => (
                <button key={t} type="button" className="tag" style={{ border: 0, cursor: 'pointer', ...(tag === t ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : {}) }}
                  aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</button>
              ))}
            </div>
          )}

          {/* Featured */}
          {hero && (
            <article className="post-card hero fade-up" style={{ marginTop: 36, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
              <Thumb post={hero} />
              <div className="body" style={{ padding: 'clamp(20px,4vw,40px)', justifyContent: 'center', gap: 14 }}>
                <span className="badge">Featured · {hero.category}</span>
                <h2 style={{ fontSize: 'clamp(26px,3.6vw,38px)' }}>
                  <Link href={`/blog/${hero.slug}`} className="stretched">{hero.title}</Link>
                </h2>
                <p className="muted">{hero.excerpt}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                  <Avatar name={hero.author.name} />
                  <span style={{ fontWeight: 500 }}>{hero.author.name}</span>
                  <span className="faint">· {hero.date} · {hero.readTime}</span>
                </div>
              </div>
            </article>
          )}

          <p className="faint" style={{ fontSize: 13, margin: '28px 0 14px' }} aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'post' : 'posts'}{filtering && ' match your filters'}
            {filtering && <button className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }} onClick={() => { setQuery(''); setCategory('All'); setTag(null) }}>Clear filters</button>}
          </p>

          {grid.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
              {grid.map(p => <PostCard key={p.slug} post={p} />)}
            </div>
          ) : !hero && (
            <div className="panel" style={{ textAlign: 'center', padding: 56 }}>
              <h3 style={{ fontSize: 24 }}>Nothing matches that.</h3>
              <p className="muted" style={{ margin: '8px 0 20px' }}>Try a different search, or write the post that should exist.</p>
              <Link href="/editor" className="btn btn-ink">Write a post</Link>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
