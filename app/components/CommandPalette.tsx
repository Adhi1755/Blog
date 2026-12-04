'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { toggleTheme } from './ThemeToggle'
import { OPEN_PALETTE_EVENT } from './SiteHeader'
import type { Post } from '../data/posts'

type Item = { id: string; group: string; label: string; hint?: string; run: () => void }

/** Reads posts straight from storage (read-only) so opening the palette never races the page's own state. */
function readPosts(): Post[] {
  try { return JSON.parse(localStorage.getItem('blogspace_posts') ?? '[]') as Post[] } catch { return [] }
}

export default function CommandPalette() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [posts, setPosts] = useState<Post[]>([])
  const input = useRef<HTMLInputElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    returnFocus.current?.focus()
  }, [])

  const show = useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null
    setPosts(readPosts())
    setQuery(''); setActive(0); setOpen(true)
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (open) close(); else show() }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, show)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(OPEN_PALETTE_EVENT, show) }
  }, [open, show, close])

  useEffect(() => { if (open) input.current?.focus() }, [open])

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => router.push(href)
    const nav: Item[] = user
      ? [
          { id: 'feed', group: 'Go to', label: 'Feed', hint: 'G F', run: go('/dashboard') },
          { id: 'saved', group: 'Go to', label: 'Saved posts', run: go('/saved') },
          { id: 'studio', group: 'Go to', label: 'Open the studio (new post)', run: go('/editor') },
          { id: 'profile', group: 'Go to', label: 'Your profile', run: go('/profile') },
        ]
      : [
          { id: 'home', group: 'Go to', label: 'Home', run: go('/') },
          { id: 'login', group: 'Go to', label: 'Log in', run: go('/login') },
          { id: 'register', group: 'Go to', label: 'Create an account', run: go('/register') },
        ]
    const actions: Item[] = [
      { id: 'theme', group: 'Actions', label: 'Toggle light / dark theme', run: () => { toggleTheme() } },
      ...(user ? [{ id: 'logout', group: 'Actions', label: 'Log out', run: () => { logout(); router.push('/') } }] : []),
    ]
    const q = query.trim().toLowerCase()
    const postItems: Item[] = !user ? [] : posts
      .filter(p => !q || [p.title, p.category, p.author.name, ...(p.tags ?? [])].some(f => f.toLowerCase().includes(q)))
      .slice(0, q ? 8 : 4)
      .map(p => ({ id: `post-${p.slug}`, group: q ? 'Posts' : 'Recent posts', label: p.title, hint: p.category, run: go(`/blog/${p.slug}`) }))
    const rest = [...nav, ...actions].filter(i => !q || i.label.toLowerCase().includes(q))
    return [...postItems, ...rest]
  }, [user, posts, query, router, logout])

  const current = Math.min(active, Math.max(0, items.length - 1))

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => (i + 1) % Math.max(1, items.length)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => (i - 1 + items.length) % Math.max(1, items.length)) }
    else if (e.key === 'Enter') { e.preventDefault(); const it = items[current]; if (it) { setOpen(false); it.run() } }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') e.preventDefault() // keep focus inside the dialog
  }

  if (!open) return null
  let lastGroup = ''
  return (
    <div className="palette-overlay" onMouseDown={e => { if (e.target === e.currentTarget) close() }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="palette-input">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
          <input ref={input} role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list"
            aria-activedescendant={items[current] ? `pal-${items[current].id}` : undefined}
            placeholder="Search posts, jump to a page, run a command…" value={query}
            onChange={e => { setQuery(e.target.value); setActive(0) }} onKeyDown={onInputKey} />
          <span className="kbd">esc</span>
        </div>
        <ul id="palette-list" role="listbox" className="palette-list">
          {items.length === 0 && <li className="palette-empty">No results for “{query}”.</li>}
          {items.map((it, i) => {
            const header = it.group !== lastGroup ? (lastGroup = it.group, <li key={`g-${it.group}`} role="presentation" className="palette-group">{it.group}</li>) : null
            return [
              header,
              <li key={it.id} id={`pal-${it.id}`} role="option" aria-selected={i === current} className="palette-item"
                onMouseMove={() => setActive(i)} onClick={() => { setOpen(false); it.run() }}>
                <span>{it.label}</span>{it.hint && <span className="faint mono" style={{ fontSize: 12 }}>{it.hint}</span>}
              </li>,
            ]
          })}
        </ul>
        <div className="palette-foot"><span><span className="kbd">↑↓</span> navigate</span><span><span className="kbd">↵</span> select</span></div>
      </div>
    </div>
  )
}
