'use client'

import { use, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../context/AuthContext'
import { usePosts } from '../../hooks/usePosts'
import SiteHeader from '../../components/SiteHeader'
import SiteFooter from '../../components/SiteFooter'
import Avatar from '../../components/Avatar'
import PostCard from '../../components/PostCard'
import BookmarkButton from '../../components/BookmarkButton'
import ArticleBody from '../../components/ArticleBody'
import { useToast } from '../../components/Toast'
import { slugifyHeading } from '../../utils/markdown'
import { initialsOf } from '../../utils/author'

function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])
  return <div ref={bar} className="reading-progress" role="presentation" />
}

function TableOfContents({ headings }: { headings: string[] }) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const els = headings.map(h => document.getElementById(slugifyHeading(h))).filter((e): e is HTMLElement => !!e)
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-80px 0px -70% 0px' }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [headings])

  if (headings.length < 2) return null
  return (
    <nav aria-label="Table of contents" className="toc">
      <p className="eyebrow" style={{ marginBottom: 10 }}>On this page</p>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 2, borderLeft: '1px solid var(--line)' }}>
        {headings.map(h => {
          const id = slugifyHeading(h)
          return (
            <li key={id}>
              <a href={`#${id}`} style={{
                display: 'block', fontSize: 13, padding: '5px 0 5px 14px', marginLeft: -1,
                borderLeft: `2px solid ${active === id ? 'var(--accent)' : 'transparent'}`,
                color: active === id ? 'var(--ink)' : 'var(--ink-3)',
              }}>{h}</a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const router = useRouter()
  const toast = useToast()
  const { user } = useAuth()
  const { posts, hydrated, likePost, addComment, incrementViews, deletePost } = usePosts()

  const [liked, setLiked] = useState(() => {
    try { return localStorage.getItem(`liked_${slug}`) === '1' } catch { return false }
  })
  const [commentText, setCommentText] = useState('')
  const [guestName, setGuestName] = useState('')
  const [commentError, setCommentError] = useState('')
  const counted = useRef<string | null>(null)

  const post = posts.find(p => p.slug === slug)

  // Count one view per page load (guards React strict-mode double effects)
  useEffect(() => {
    if (hydrated && post && counted.current !== slug) {
      counted.current = slug
      incrementViews(slug)
    }
  }, [hydrated, post, slug, incrementViews])

  const headings = useMemo(() => post?.body?.filter(b => b.type === 'heading').map(b => b.text) ?? [], [post])
  const related = useMemo(() => {
    if (!post) return []
    const mine = new Set(post.tags ?? [])
    return posts
      .filter(p => p.slug !== slug)
      .map(p => ({ p, score: (p.category === post.category ? 2 : 0) + (p.tags ?? []).filter(t => mine.has(t)).length }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(x => x.p)
  }, [posts, post, slug])

  if (!hydrated) {
    return <><SiteHeader /><main id="main" className="wrap-narrow" style={{ paddingTop: 48 }}>
      <div className="skeleton" style={{ height: 48, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 320 }} />
    </main></>
  }

  if (!post) {
    return (
      <><SiteHeader /><main id="main" className="wrap-narrow" style={{ paddingTop: '96px', paddingBottom: '96px', textAlign: 'center' }}>
        <p className="eyebrow">404</p>
        <h1 style={{ fontSize: 40, margin: '8px 0 12px' }}>That post doesn’t exist.</h1>
        <p className="muted" style={{ marginBottom: 24 }}>It may have been deleted, or the link is wrong.</p>
        <Link href="/dashboard" className="btn btn-ink">Back to the feed</Link>
      </main></>
    )
  }

  const isOwner = !!user && (post.author.id !== undefined ? post.author.id === user.id : post.author.name === user.name)
  const body = post.body?.length ? post.body : [{ type: 'paragraph' as const, text: post.excerpt }]
  const comments = post.comments ?? []

  function handleLike() {
    if (liked) return
    setLiked(true)
    likePost(slug)
    try { localStorage.setItem(`liked_${slug}`, '1') } catch { /* ignore */ }
  }

  async function handleShare() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: post!.title, url })
      else { await navigator.clipboard.writeText(url); toast('Link copied') }
    } catch { /* user dismissed share sheet */ }
  }

  function handleDelete() {
    if (!window.confirm('Delete this post permanently? This cannot be undone.')) return
    deletePost(slug)
    router.push('/dashboard')
  }

  function handleComment(e: React.FormEvent) {
    e.preventDefault()
    const name = (user?.name ?? guestName).trim()
    if (!commentText.trim()) return setCommentError('Write something first.')
    if (!name) return setCommentError('Please add your name.')
    addComment(slug, { authorName: name, authorInitials: initialsOf(name), text: commentText.trim() })
    setCommentText(''); setCommentError('')
    toast('Comment posted')
  }

  return (
    <>
      <ReadingProgress />
      <SiteHeader />
      <main id="main">
        <header className="wrap-narrow fade-up" style={{ paddingTop: 48 }}>
          <Link href="/dashboard" className="muted mono" style={{ fontSize: 13 }}>← cd /feed</Link>
          <div className="meta-line mono" style={{ margin: '24px 0 16px' }}>
            <span className="badge">{post.category}</span>
            <span>{post.date}</span><span aria-hidden="true">{'//'}</span>
            <span>{post.readTime}</span><span aria-hidden="true">{'//'}</span>
            <span>{(post.views ?? 0).toLocaleString()} {post.views === 1 ? 'view' : 'views'}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(36px,6.4vw,64px)', letterSpacing: '-0.045em' }}>{post.title}</h1>
          <p className="muted" style={{ fontSize: 20, marginTop: 18, lineHeight: 1.55 }}>{post.excerpt}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            <Avatar name={post.author.name} />
            <div style={{ fontSize: 14, lineHeight: 1.3 }}>
              <div style={{ fontWeight: 600 }}>{post.author.name}</div>
              <div className="faint mono" style={{ fontSize: 12 }}>author</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <BookmarkButton slug={slug} label />
              <button className="btn btn-line btn-sm" onClick={handleShare}>Share</button>
              {isOwner && <Link href={`/editor?edit=${slug}`} className="btn btn-line btn-sm">Edit</Link>}
              {isOwner && <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>}
            </div>
          </div>
        </header>

        {post.thumbnail && (
          <div className="wrap" style={{ maxWidth: 980, marginTop: 36 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.thumbnail} alt="" style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 'var(--radius)' }} />
          </div>
        )}

        <div className="wrap article-grid" style={{ marginTop: 48 }}>
          <aside className="toc-col"><div className="toc-sticky"><TableOfContents headings={headings} /></div></aside>
          <article style={{ minWidth: 0 }}>
            <ArticleBody blocks={body} />

            {post.tags && post.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 40 }}>
                {post.tags.map(t => <span key={t} className="tag">#{t}</span>)}
              </div>
            )}

            <div className="panel" style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 32, justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span className="muted mono" style={{ fontSize: 13 }}>&gt; was this useful? send a signal to the author</span>
              <button className="btn btn-line" aria-pressed={liked} onClick={handleLike} disabled={liked}
                style={liked ? { color: 'var(--danger)', borderColor: 'var(--danger)', opacity: 1 } : undefined}>
                {liked ? '♥' : '♡'} {post.likes ?? 0}
              </button>
            </div>

            <section aria-labelledby="comments-h" style={{ marginTop: 56 }}>
              <h2 id="comments-h" style={{ fontSize: 28, marginBottom: 20 }}>Discussion <span className="mono faint" style={{ fontSize: 16 }}>[{comments.length}]</span></h2>
              <form onSubmit={handleComment} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
                {!user && (
                  <div className="field">
                    <label className="label" htmlFor="c-name">Name</label>
                    <input id="c-name" className="input" value={guestName} onChange={e => setGuestName(e.target.value)} maxLength={60} />
                  </div>
                )}
                <div className="field">
                  <label className="label" htmlFor="c-text">Add a comment</label>
                  <textarea id="c-text" className={`textarea${commentError ? ' invalid' : ''}`} style={{ minHeight: 90 }}
                    value={commentText} onChange={e => setCommentText(e.target.value)} maxLength={2000} />
                  {commentError && <span className="error-text" role="alert">{commentError}</span>}
                </div>
                <button className="btn btn-ink" style={{ alignSelf: 'flex-start' }}>Post comment</button>
              </form>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 20, marginTop: 28 }}>
                {comments.map(c => (
                  <li key={c.id} style={{ display: 'flex', gap: 12 }}>
                    <Avatar name={c.authorName} />
                    <div>
                      <div style={{ fontSize: 14 }}><b>{c.authorName}</b> <span className="faint">· {c.date}</span></div>
                      <p style={{ marginTop: 2, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{c.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </article>
          <div />
        </div>

        {related.length > 0 && (
          <section className="wrap" style={{ marginTop: 80 }} aria-labelledby="related-h">
            <h2 id="related-h" style={{ fontSize: 28, marginBottom: 20 }}>Next in the queue</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 24 }}>
              {related.map(p => <PostCard key={p.slug} post={p} />)}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
