'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

const KEY = 'blogram_bookmarks'
const EVENT = 'blogram:bookmarks'

function read(): string {
  try { return localStorage.getItem(KEY) ?? '[]' } catch { return '[]' }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb) }
}

/** Saved-for-later posts, kept in localStorage and synced across components and tabs. */
export function useBookmarks() {
  const raw = useSyncExternalStore(subscribe, read, () => '[]')
  const slugs = useMemo<string[]>(() => {
    try { return JSON.parse(raw) as string[] } catch { return [] }
  }, [raw])

  const toggle = useCallback((slug: string) => {
    const current: string[] = (() => { try { return JSON.parse(read()) } catch { return [] } })()
    const next = current.includes(slug) ? current.filter(s => s !== slug) : [slug, ...current]
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* quota / private mode */ }
    window.dispatchEvent(new Event(EVENT))
    return !current.includes(slug)
  }, [])

  const isSaved = useCallback((slug: string) => slugs.includes(slug), [slugs])
  return { slugs, isSaved, toggle }
}
