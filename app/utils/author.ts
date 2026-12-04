const PALETTE = ['#c2410c', '#0e7490', '#047857', '#be123c', '#b45309', '#0369a1', '#4d7c0f', '#b91c1c']

export function initialsOf(name: string): string {
  return (
    name.trim().split(/\s+/).map(w => w[0]?.toUpperCase() ?? '').slice(0, 2).join('') || 'AN'
  )
}

/** Stable colour per name, so avatars look the same everywhere. */
export function colorFor(name: string): string {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}
