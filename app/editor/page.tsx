'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { usePosts, CATEGORY_OPTIONS } from '../hooks/usePosts'
import SiteHeader from '../components/SiteHeader'
import ArticleBody from '../components/ArticleBody'
import { useToast } from '../components/Toast'
import { blocksToMarkdown, countWords, parseMarkdownToBlocks, safeUrl } from '../utils/markdown'

const PREDICT_URL = 'https://blogengine-zovn.onrender.com/predict'
const DRAFT_KEY = 'blogram_draft'

type Draft = { title: string; excerpt: string; content: string; category: string; thumbnail: string; tags: string; featured: boolean }

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch { return null }
}

const TOOLS: { label: string; before: string; after?: string; title: string }[] = [
  { label: 'H', before: '## ', title: 'Heading' },
  { label: 'B', before: '**', after: '**', title: 'Bold' },
  { label: 'I', before: '_', after: '_', title: 'Italic' },
  { label: '•', before: '- ', title: 'Bulleted list' },
  { label: '1.', before: '1. ', title: 'Numbered list' },
  { label: '❝', before: '> ', title: 'Quote' },
  { label: '</>', before: '`', after: '`', title: 'Inline code' },
  { label: '🔗', before: '[', after: '](https://)', title: 'Link' },
]

function EditorContent() {
  const router = useRouter()
  const toast = useToast()
  const editSlug = useSearchParams().get('edit')
  const { user, loading } = useAuth()
  const { posts, hydrated, addPost, updatePost } = usePosts()

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('')
  const [thumbnail, setThumbnail] = useState('')
  const [tags, setTags] = useState('')
  const [featured, setFeatured] = useState(false)
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [predicting, setPredicting] = useState(false)
  const [predictError, setPredictError] = useState('')
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(() => (editSlug ? null : readDraft()))
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { if (!loading && !user) router.replace('/login') }, [loading, user, router])

  // Load an existing post into the form (once per slug)
  useEffect(() => {
    if (!editSlug || !hydrated || loadedFor === editSlug) return
    const post = posts.find(p => p.slug === editSlug)
    if (!post) return
    /* eslint-disable react-hooks/set-state-in-effect */
    setLoadedFor(editSlug)
    setTitle(post.title); setExcerpt(post.excerpt)
    setContent(blocksToMarkdown(post.body))
    setCategory(post.category); setThumbnail(post.thumbnail ?? '')
    setTags((post.tags ?? []).join(', ')); setFeatured(!!post.featured)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [editSlug, hydrated, posts, loadedFor])

  // Autosave new-post drafts
  useEffect(() => {
    if (editSlug || pendingDraft) return
    if (!title && !excerpt && !content) return
    const id = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, excerpt, content, category, thumbnail, tags, featured } satisfies Draft)) } catch { /* quota */ }
    }, 700)
    return () => clearTimeout(id)
  }, [editSlug, pendingDraft, title, excerpt, content, category, thumbnail, tags, featured])

  const words = countWords(content)
  const previewBlocks = useMemo(() => parseMarkdownToBlocks(content), [content])
  const owned = !editSlug || (() => {
    const p = posts.find(x => x.slug === editSlug)
    return !p || !user || (p.author.id !== undefined ? p.author.id === user.id : p.author.name === user.name)
  })()

  function restoreDraft() {
    if (!pendingDraft) return
    setTitle(pendingDraft.title); setExcerpt(pendingDraft.excerpt); setContent(pendingDraft.content)
    setCategory(pendingDraft.category); setThumbnail(pendingDraft.thumbnail)
    setTags(pendingDraft.tags); setFeatured(pendingDraft.featured)
    setPendingDraft(null)
  }
  function discardDraft() {
    try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ }
    setPendingDraft(null)
  }

  function format(t: (typeof TOOLS)[number]) {
    const ta = textarea.current
    if (!ta) return
    const { selectionStart: s, selectionEnd: e } = ta
    const next = content.slice(0, s) + t.before + content.slice(s, e) + (t.after ?? '') + content.slice(e)
    setContent(next)
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(s + t.before.length, e + t.before.length) })
  }

  async function predictCategory() {
    if (!title.trim() && !excerpt.trim()) return setPredictError('Add a title or summary first.')
    setPredicting(true); setPredictError('')
    try {
      const res = await fetch(PREDICT_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: excerpt.trim() }),
        signal: AbortSignal.timeout(30_000),
      })
      if (!res.ok) throw new Error(`Prediction service returned ${res.status}`)
      const data = await res.json()
      if (!data.prediction) throw new Error('No category returned')
      setCategory(String(data.prediction))
    } catch (err) {
      setPredictError((err instanceof Error && err.name === 'TimeoutError')
        ? 'The prediction service is waking up. Try again in a moment, or pick a category yourself.'
        : 'Could not reach the prediction service. You can pick a category yourself.')
    } finally { setPredicting(false) }
  }

  function validate() {
    const e: Record<string, string> = {}
    if (title.trim().length < 5) e.title = 'Give it a title of at least 5 characters.'
    if (excerpt.trim().length < 20) e.excerpt = 'Summary needs at least 20 characters.'
    if (!content.trim()) e.content = 'The post body is empty.'
    if (!category) e.category = 'Choose or predict a category.'
    if (thumbnail.trim() && !safeUrl(thumbnail, { allowMailto: false })) e.thumbnail = 'Use an http(s) image URL.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function save() {
    if (!user || !validate()) { setTab('write'); return }
    const draft = {
      title, excerpt, content, category,
      categoryColor: CATEGORY_OPTIONS.find(c => c.label.toLowerCase() === category.toLowerCase())?.color ?? 'violet',
      featured, authorName: user.name, authorId: user.id,
      thumbnail: thumbnail.trim() || undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 8),
    }
    if (editSlug) {
      updatePost(editSlug, draft)
      toast('Post updated')
      router.push(`/blog/${editSlug}`)
    } else {
      const post = addPost(draft)
      try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ }
      toast('Post published')
      router.push(`/blog/${post.slug}`)
    }
  }

  if (loading || !user) return <><SiteHeader /><main id="main" /></>
  if (!owned) {
    return <><SiteHeader /><main id="main" className="wrap-narrow" style={{ paddingTop: '96px', paddingBottom: '96px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 36 }}>You can only edit your own posts.</h1>
    </main></>
  }

  const categoryOptions = CATEGORY_OPTIONS.some(c => c.label === category) || !category ? CATEGORY_OPTIONS : [...CATEGORY_OPTIONS, { label: category, color: 'violet' }]

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap" style={{ paddingTop: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
          <h1 style={{ fontSize: 32 }}>{editSlug ? 'Edit post' : 'New post'}</h1>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="faint" style={{ fontSize: 13 }}>{words} words · {Math.max(1, Math.round(words / 200))} min read{!editSlug && ' · draft autosaved'}</span>
            <button className="btn btn-primary" onClick={save}>{editSlug ? 'Save changes' : 'Publish'}</button>
          </div>
        </div>

        {pendingDraft && (
          <div className="callout" role="status" style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 20 }}>
            <span>You have an unpublished draft{pendingDraft.title ? <>: <b>{pendingDraft.title}</b></> : ''}.</span>
            <span style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={restoreDraft}>Restore</button>
              <button className="btn btn-line btn-sm" onClick={discardDraft}>Discard</button>
            </span>
          </div>
        )}

        <div className="editor-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
            <div className="field">
              <label className="label" htmlFor="title">Title</label>
              <input id="title" className={`input${errors.title ? ' invalid' : ''}`} style={{ fontSize: 20, fontFamily: 'var(--font-display)' }}
                value={title} onChange={e => setTitle(e.target.value)} maxLength={140} placeholder="A headline worth clicking" />
              {errors.title && <span className="error-text" role="alert">{errors.title}</span>}
            </div>
            <div className="field">
              <label className="label" htmlFor="excerpt">Summary</label>
              <textarea id="excerpt" className={`textarea${errors.excerpt ? ' invalid' : ''}`} style={{ minHeight: 80 }}
                value={excerpt} onChange={e => setExcerpt(e.target.value)} maxLength={320} placeholder="One or two sentences that sell the post." />
              <span className="hint">{excerpt.length}/320 · also used for category prediction</span>
              {errors.excerpt && <span className="error-text" role="alert">{errors.excerpt}</span>}
            </div>

            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="label">Body (Markdown)</span>
                <div role="tablist" aria-label="Editor mode" style={{ display: 'flex', gap: 4 }}>
                  {(['write', 'preview'] as const).map(t => (
                    <button key={t} role="tab" aria-selected={tab === t} className={`chip${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
                      {t === 'write' ? 'Write' : 'Preview'}
                    </button>
                  ))}
                </div>
              </div>
              {tab === 'write' ? (
                <>
                  <div role="toolbar" aria-label="Formatting" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {TOOLS.map(t => (
                      <button key={t.title} type="button" className="btn btn-line btn-sm" style={{ minWidth: 38, borderRadius: 8 }}
                        title={t.title} aria-label={t.title} onClick={() => format(t)}>{t.label}</button>
                    ))}
                  </div>
                  <textarea ref={textarea} className={`textarea${errors.content ? ' invalid' : ''}`}
                    style={{ minHeight: 420, fontFamily: 'var(--font-mono)', fontSize: 14 }} aria-label="Post body"
                    value={content} onChange={e => setContent(e.target.value)}
                    placeholder={'## A heading\n\nWrite in Markdown. Use ``` for code, > tip: for callouts, ![alt](https://…) for images.'} />
                </>
              ) : (
                <div className="panel" style={{ minHeight: 420, padding: '24px 28px' }}>
                  {previewBlocks.length ? <ArticleBody blocks={previewBlocks} /> : <p className="faint">Nothing to preview yet.</p>}
                </div>
              )}
              {errors.content && <span className="error-text" role="alert">{errors.content}</span>}
            </div>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="panel field" style={{ gap: 10 }}>
              <label className="label" htmlFor="category">Category</label>
              <select id="category" className="select" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">Select…</option>
                {categoryOptions.map(c => <option key={c.label}>{c.label}</option>)}
              </select>
              <button type="button" className="btn btn-line btn-sm" onClick={predictCategory} disabled={predicting}>
                {predicting ? 'Predicting…' : category ? '✨ Re-predict with AI' : '✨ Predict with AI'}
              </button>
              {predictError && <span className="error-text" role="alert">{predictError}</span>}
              {errors.category && <span className="error-text" role="alert">{errors.category}</span>}
            </div>

            <div className="panel field">
              <label className="label" htmlFor="tags">Tags</label>
              <input id="tags" className="input" value={tags} onChange={e => setTags(e.target.value)} placeholder="react, performance, hooks" />
              <span className="hint">Comma-separated, up to 8.</span>
            </div>

            <div className="panel field">
              <label className="label" htmlFor="thumb">Cover image URL</label>
              <input id="thumb" className={`input${errors.thumbnail ? ' invalid' : ''}`} value={thumbnail} onChange={e => setThumbnail(e.target.value)} placeholder="https://…" />
              {errors.thumbnail && <span className="error-text" role="alert">{errors.thumbnail}</span>}
              {thumbnail && safeUrl(thumbnail, { allowMailto: false }) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumbnail} alt="Cover preview" style={{ borderRadius: 8, aspectRatio: '16/9', objectFit: 'cover', width: '100%' }} onError={e => (e.currentTarget.style.display = 'none')} />
              )}
            </div>

            <label className="panel" style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} />
              <span><span className="label">Feature this post</span><br /><span className="hint">Shown as the hero on the feed.</span></span>
            </label>
          </aside>
        </div>
      </main>
    </>
  )
}

export default function EditorPage() {
  return <Suspense fallback={null}><EditorContent /></Suspense>
}
