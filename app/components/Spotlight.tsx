'use client'

import { useEffect } from 'react'

const OFF = '-999px'

/** Feeds pointer position to any `.spot` / `.post-card` as --mx/--my so its glow tracks the cursor. */
export default function Spotlight() {
  useEffect(() => {
    let last: HTMLElement | null = null
    function release() {
      if (!last) return
      last.style.setProperty('--mx', OFF)
      last.style.setProperty('--my', OFF)
      last = null
    }
    function move(e: PointerEvent) {
      const el = (e.target as Element | null)?.closest?.('.post-card, .spot')
      if (!(el instanceof HTMLElement)) { release(); return }
      if (el !== last) release()
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
      last = el
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', release)
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', release) }
  }, [])
  return null
}
