'use client'

import { useEffect } from 'react'

/** Feeds pointer position to any `.spot` element as --mx/--my so its glow tracks the cursor. */
export default function Spotlight() {
  useEffect(() => {
    function move(e: PointerEvent) {
      const el = (e.target as Element | null)?.closest?.('.post-card, .spot')
      if (!(el instanceof HTMLElement)) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
  return null
}
