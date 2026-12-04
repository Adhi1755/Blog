'use client'

import { useBookmarks } from '../hooks/useBookmarks'
import { useToast } from './Toast'

export default function BookmarkButton({ slug, label = false }: { slug: string; label?: boolean }) {
  const { isSaved, toggle } = useBookmarks()
  const toast = useToast()
  const saved = isSaved(slug)

  return (
    <button
      type="button"
      className={`btn ${label ? 'btn-line btn-sm' : 'btn-ghost btn-icon'}`}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved' : 'Save for later'}
      onClick={e => {
        e.preventDefault()
        e.stopPropagation()
        toast(toggle(slug) ? 'Saved for later' : 'Removed from saved')
      }}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M6 3h12v18l-6-4-6 4z" />
      </svg>
      {label && (saved ? 'Saved' : 'Save')}
    </button>
  )
}
