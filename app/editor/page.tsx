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
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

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

type StepState = 'pending' | 'active' | 'done'
type Run = { steps: { label: string; detail: string; state: StepState }[]; finished: boolean; slug?: string }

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
  const [savedAt, setSavedAt] = useState('')
  const [run, setRun] = useState<Run | null>(null)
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
    if (editSlug || pendingDraft || run) return
    if (!title && !excerpt && !content) return
    const id = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, excerpt, content, category, thumbnail, tags, featured } satisfies Draft))
        setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      } catch { /* quota */ }
    }, 700)
    return () => clearTimeout(id)
  }, [editSlug, pendingDraft, run, title, excerpt, content, category, thumbnail, tags, featured])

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
    setContent(content.slice(0, s) + t.before + content.slice(s, e) + (t.after ?? '') + content.slice(e))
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

  /** Publish as a visible, step-by-step run. Every step does real work; the short pauses just keep the log readable. */
  async function publish() {
    if (!user || run) return
    const labels = ['Validate post', 'Render content blocks', editSlug ? 'Write changes to library' : 'Save to library', 'Go live']
    const next: Run = { steps: labels.map(label => ({ label, detail: '', state: 'pending' })), finished: false }
    const set = (i: number, state: StepState, detail = '') => {
      next.steps = next.steps.map((s, n) => (n === i ? { ...s, state, detail: detail || s.detail } : s))
      setRun({ ...next })
    }
    set(0, 'active')
    await sleep(280)
    if (!validate()) { setRun(null); toast('Fix the highlighted fields first'); return }
    set(0, 'done', 'all fields valid')

    set(1, 'active'); await sleep(280)
    const blocks = parseMarkdownToBlocks(content)
    set(1, 'done', `${blocks.length} blocks · ${words} words`)

    set(2, 'active'); await sleep(280)
    const draft = {
      title, excerpt, content, category,
      categoryColor: CATEGORY_OPTIONS.find(c => c.label.toLowerCase() === category.toLowerCase())?.color ?? 'violet',
      featured, authorName: user.name, authorId: user.id,
      thumbnail: thumbnail.trim() || undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 8),
    }
    let slug: string
    if (editSlug) { updatePost(editSlug, draft); slug = editSlug }
    else { slug = addPost(draft).slug; try { localStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ } }
    set(2, 'done', `${draft.tags.length} tags · ${category}`)

    set(3, 'active'); await sleep(320)
    set(3, 'done', `/blog/${slug.slice(0, 28)}${slug.length > 28 ? '…' : ''}`)
    setRun({ ...next, finished: true, slug })
    await sleep(900)
    router.push(`/blog/${slug}`)
  }

  if (loading || !user) return <><SiteHeader /><main id="main" /></>
  if (!owned) {
    return <><SiteHeader /><main id="main" className="wrap-narrow" style={{ paddingTop: 96, paddingBottom: 96, textAlign: 'center' }}>
      <h1 style={{ fontSize: 36 }}>Access denied.</h1><p className="muted">You can only edit your own posts.</p>
    </main></>
  }

  const categoryOptions = CATEGORY_OPTIONS.some(c => c.label === category) || !category ? CATEGORY_OPTIONS : [...CATEGORY_OPTIONS, { label: category, color: 'violet' }]
  const progress = run ? Math.round((run.steps.filter(s => s.state === 'done').length / run.steps.length) * 100) : 0

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap studio" style={{ paddingTop: 28 }}>
        <div className="studio-top">
          <div>
            <p className="eyebrow">{editSlug ? 'Editing' : 'Studio'}</p>
            <h1 style={{ fontSize: 'clamp(28px,4vw,40px)', marginTop: 6 }}>{editSlug ? 'Edit post' : 'New post'}</h1>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="mono faint" style={{ fontSize: 12 }}>
              {!editSlug && (savedAt ? <><span className="status-dot" /> autosaved {savedAt}</> : 'draft not saved yet')}
            </span>
            <button className="btn btn-primary" onClick={publish} disabled={!!run} title="Cmd/Ctrl + Enter">
              {editSlug ? 'Save changes' : 'Publish'} <span className="kbd" style={{ background: 'rgba(0,0,0,.15)', color: 'inherit', borderColor: 'rgba(0,0,0,.25)' }}>⌘↵</span>
            </button>
          </div>
        </div>

        {pendingDraft && (
          <div className="callout" role="status" style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', margin: '16px 0' }}>
            <span>Unpublished draft found{pendingDraft.title ? <>: <b>{pendingDraft.title}</b></> : ''}.</span>
            <span style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={restoreDraft}>Restore</button>
              <button className="btn btn-line btn-sm" onClick={discardDraft}>Discard</button>
            </span>
          </div>
        )}

        <div className="field" style={{ marginTop: 20 }}>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className={`input title-input${errors.title ? ' invalid' : ''}`}
            value={title} onChange={e => setTitle(e.target.value)} maxLength={140} placeholder="A headline worth clicking" />
          {errors.title && <span className="error-text" role="alert">{errors.title}</span>}
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label className="label" htmlFor="excerpt">Summary <span className="faint" style={{ textTransform: 'none', letterSpacing: 0 }}>· {excerpt.length}/320 · also feeds the category model</span></label>
          <textarea id="excerpt" className={`textarea${errors.excerpt ? ' invalid' : ''}`} style={{ minHeight: 76 }}
            value={excerpt} onChange={e => setExcerpt(e.target.value)} maxLength={320} placeholder="One or two sentences that sell the post." />
          {errors.excerpt && <span className="error-text" role="alert">{errors.excerpt}</span>}
        </div>

        <div className="settings-grid">
          <div className="panel field" style={{ gap: 9 }}>
            <label className="label" htmlFor="category">Category</label>
            <select id="category" className="select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Select…</option>
              {categoryOptions.map(c => <option key={c.label}>{c.label}</option>)}
            </select>
            <button type="button" className="btn btn-line btn-sm" onClick={predictCategory} disabled={predicting}>
              {predicting ? 'Scanning…' : category ? '✦ Re-predict with AI' : '✦ Predict with AI'}
            </button>
            {predicting && <div className="scan-bar" aria-hidden="true" />}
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
          </div>
          <label className="panel" style={{ display: 'flex', gap: 12, alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} style={{ accentColor: 'var(--accent)', width: 18, height: 18 }} />
            <span><span className="label" style={{ color: 'var(--ink)' }}>Feature this post</span><br /><span className="hint">Pinned as the feed hero.</span></span>
          </label>
        </div>

        {/* Split studio: editor | live preview (tabs below 1100px) */}
        <div className="studio-tabs" role="tablist" aria-label="Editor mode">
          {(['write', 'preview'] as const).map(t => (
            <button key={t} role="tab" aria-selected={tab === t} className={`chip${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t === 'write' ? 'Write' : 'Preview'}</button>
          ))}
        </div>
        <div className="studio-split hud" data-tab={tab}>
          <section className="pane pane-edit" aria-label="Markdown editor">
            <div className="pane-head mono"><span>editor · markdown</span><span>{words} words</span></div>
            <div role="toolbar" aria-label="Formatting" className="toolbar">
              {TOOLS.map(t => (
                <button key={t.title} type="button" className="tool" title={t.title} aria-label={t.title} onClick={() => format(t)}>{t.label}</button>
              ))}
            </div>
            <textarea ref={textarea} className={`code-area${errors.content ? ' invalid' : ''}`} aria-label="Post body" spellCheck
              value={content} onChange={e => setContent(e.target.value)}
              onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); publish() } }}
              placeholder={'## A heading\n\nWrite in Markdown.\n\n```ts\n// fenced code gets a terminal window\n```\n\n> tip: callouts look like this\n\n![alt text](https://…)'} />
            {errors.content && <span className="error-text" role="alert" style={{ padding: '0 16px 12px' }}>{errors.content}</span>}
          </section>
          <section className="pane pane-preview" aria-label="Live preview">
            <div className="pane-head mono"><span>live preview</span><span>{Math.max(1, Math.round(words / 200))} min read</span></div>
            <div className="render">
              {previewBlocks.length ? <ArticleBody blocks={previewBlocks} /> : <p className="faint mono" style={{ fontSize: 13 }}>&gt; waiting for input…</p>}
            </div>
          </section>
        </div>
        <p className="mono faint" style={{ fontSize: 11, marginTop: 10, letterSpacing: '0.06em' }}>
          {words} WORDS · {content.length} CHARS · {content ? content.split('\n').length : 0} LINES
        </p>
      </main>

      {run && (
        <div className="palette-overlay" role="dialog" aria-modal="true" aria-label="Publishing">
          <div className="palette run-log">
            <div className="palette-input" style={{ justifyContent: 'space-between' }}>
              <span className="mono" style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                {run.finished ? '● live' : '◌ publishing'}
              </span>
              <span className="mono faint" style={{ fontSize: 12 }}>{progress}%</span>
            </div>
            <div className="run-bar"><span style={{ width: `${progress}%` }} /></div>
            <ol className="run-steps">
              {run.steps.map((s, i) => (
                <li key={i} data-state={s.state}>
                  <span className="run-icon" aria-hidden="true">{s.state === 'done' ? '✓' : s.state === 'active' ? '' : '○'}</span>
                  <span>{s.label}</span>
                  <span className="mono faint run-detail">{s.detail}</span>
                </li>
              ))}
            </ol>
            <p className="mono faint" style={{ padding: '0 18px 16px', fontSize: 12 }} aria-live="polite">
              {run.finished ? 'Done — redirecting to your post…' : 'Hold tight…'}
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default function EditorPage() {
  return <Suspense fallback={null}><EditorContent /></Suspense>
}
