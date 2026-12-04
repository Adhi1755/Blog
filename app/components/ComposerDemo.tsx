'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import ArticleBody from './ArticleBody'
import { countWords, parseMarkdownToBlocks } from '../utils/markdown'

const SCRIPT = `## Why server components matter

Rendering on the **server** means less JavaScript reaches the browser.

\`\`\`tsx
export default async function Page() {
  const posts = await getPosts()
  return <Feed items={posts} />
}
\`\`\`

> tip: start with the data, not the UI.`

type Phase = 'typing' | 'scanning' | 'done'

const MQ = '(prefers-reduced-motion: reduce)'
function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(MQ)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** Marketing demo: types a post, renders it with the real article renderer, then "predicts" a category. */
export default function ComposerDemo() {
  const [length, setLength] = useState(0)
  const [phase, setPhase] = useState<Phase>('typing')
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MQ).matches, () => false)

  const shown = reduced ? SCRIPT.length : length
  const effectivePhase: Phase = reduced ? 'done' : phase

  useEffect(() => {
    if (reduced) return
    if (phase === 'typing') {
      if (length >= SCRIPT.length) { const t = setTimeout(() => setPhase('scanning'), 400); return () => clearTimeout(t) }
      const ch = SCRIPT[length]
      const t = setTimeout(() => setLength(l => l + 1), ch === '\n' ? 140 : 24)
      return () => clearTimeout(t)
    }
    if (phase === 'scanning') { const t = setTimeout(() => setPhase('done'), 1500); return () => clearTimeout(t) }
    const t = setTimeout(() => { setLength(0); setPhase('typing') }, 5200)
    return () => clearTimeout(t)
  }, [phase, length, reduced])

  const text = SCRIPT.slice(0, shown)
  const blocks = useMemo(() => parseMarkdownToBlocks(text), [text])

  return (
    <div className="composer hud panel spot" role="img" aria-label="Animated demo: a Markdown post being typed with a live preview and an AI-predicted category">
      <div className="composer-pane">
        <div className="composer-head mono">
          <span>studio / new-post.md</span>
          <span><span className="status-dot" /> autosaved</span>
        </div>
        <pre className="composer-code" aria-hidden="true">{text}<span className="caret" /></pre>
      </div>
      <div className="composer-pane composer-preview">
        <div className="composer-head mono">
          <span>live preview</span>
          <span>{countWords(text)} words</span>
        </div>
        <div className="composer-render" aria-hidden="true">
          {blocks.length > 0 && <ArticleBody blocks={blocks} />}
        </div>
        <div className="composer-foot mono">
          {effectivePhase === 'typing' && <span className="faint">drafting…</span>}
          {effectivePhase === 'scanning' && <span className="badge badge-cyan scanning">scanning title + summary…</span>}
          {effectivePhase === 'done' && <span className="badge badge-cyan">✦ predicted category: Next.js</span>}
        </div>
      </div>
    </div>
  )
}
