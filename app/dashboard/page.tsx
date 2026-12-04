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
type View = 'grid' | 'list'
const SORTS: { id: Sort; label: string }[] = [
  { id: 'new', label: 'Newest' },
  { id: 'popular', label: 'Liked' },
  { id: 'views', label: 'Viewed' },
]
const time = (p: Post) => Date.parse(p.date) || 0

function FeedSkeleton() {
  return (
    <div className="wrap" style={{ paddingTop: 40 }}>
      <div className="skeleton" style={{ height: 44, width: 300, marginBottom: 32 }} />
      <div className="feed-layout">
        <div className="skeleton" style={{ height: 420 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 }}>
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" style={{ height: 320 }} />)}
        </div>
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
  const [view, setView] = useState<View>('grid')

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    posts.forEach(p => counts.set(p.category, (counts.get(p.category) ?? 0) + 1))
    return [['All', posts.length] as const, ...[...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))]
  }, [posts])
  const topTags = useMemo(() => {
    const counts = new Map<string, number>()
    posts.forEach(p => p.tags?.forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t)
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
  const totalViews = posts.reduce((n, p) => n + (p.views ?? 0), 0)

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap" style={{ paddingTop: 36 }}>
        <div className="feed-head">
          <div>
            <p className="eyebrow">Feed</p>
            <h1 style={{ fontSize: 'clamp(32px,5vw,52px)', marginTop: 8 }}>Welcome back, <span className="glow-text">{user.name.split(' ')[0]}</span>.</h1>
          </div>
          <Link href="/editor" className="btn btn-primary">+ New post</Link>
        </div>

        <div className="feed-layout">
          <aside className="feed-side" aria-label="Filters">
            <div className="panel field">
              <label className="label" htmlFor="feed-search">Search</label>
              <input id="feed-search" type="search" className="input" placeholder="titles, tags, authors…" value={query} onChange={e => setQuery(e.target.value)} />
            </div>

            <div className="panel field" role="group" aria-label="Sort posts">
              <span className="label">Sort by</span>
              <div className="seg">
                {SORTS.map(s => <button key={s.id} type="button" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}
              </div>
            </div>

            <div className="panel field" role="group" aria-label="Filter by category">
              <span className="label">Categories</span>
              <div className="side-list">
                {categories.map(([c, n]) => (
                  <button key={c} type="button" className="side-item" aria-pressed={category === c} onClick={() => setCategory(c)}>
                    <span>{c}</span><span className="mono faint">{n}</span>
                  </button>
                ))}
              </div>
            </div>

            {topTags.length > 0 && (
              <div className="panel field" role="group" aria-label="Filter by tag">
                <span className="label">Tags</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {topTags.map(t => (
                    <button key={t} type="button" className={`tag${tag === t ? ' tag-on' : ''}`} style={{ cursor: 'pointer' }} aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</button>
                  ))}
                </div>
              </div>
            )}

            <p className="mono faint" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
              {posts.length} POSTS · {totalViews.toLocaleString()} VIEWS
            </p>
          </aside>

          <section aria-label="Posts">
            <div className="feed-toolbar">
              <p className="mono faint" style={{ fontSize: 12 }} aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'RESULT' : 'RESULTS'}
                {filtering && <button className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }} onClick={() => { setQuery(''); setCategory('All'); setTag(null) }}>clear filters</button>}
              </p>
              <div className="seg" role="group" aria-label="Layout">
                <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label="Grid view">▦ Grid</button>
                <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label="List view">☰ List</button>
              </div>
            </div>

            {hero && (
              <article className="post-card hero-card hud fade-up">
                <Thumb post={hero} />
                <div className="body">
                  <span className="badge">Featured · {hero.category}</span>
                  <h2 style={{ fontSize: 'clamp(26px,3.4vw,40px)' }}><Link href={`/blog/${hero.slug}`} className="stretched">{hero.title}</Link></h2>
                  <p className="muted">{hero.excerpt}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, marginTop: 'auto' }}>
                    <Avatar name={hero.author.name} />
                    <span style={{ fontWeight: 500 }}>{hero.author.name}</span>
                    <span className="faint mono" style={{ fontSize: 12 }}>{hero.date} · {hero.readTime}</span>
                  </div>
                </div>
              </article>
            )}

            {grid.length > 0 ? (
              <div className={`post-grid${view === 'list' ? ' is-list' : ''}`}>
                {grid.map(p => <PostCard key={p.slug} post={p} />)}
              </div>
            ) : !hero && (
              <div className="panel" style={{ textAlign: 'center', padding: 56 }}>
                <h3 style={{ fontSize: 26 }}>No signal.</h3>
                <p className="muted" style={{ margin: '8px 0 20px' }}>Nothing matches these filters. Try another search, or write the post that should exist.</p>
                <Link href="/editor" className="btn btn-primary">Open the studio</Link>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
