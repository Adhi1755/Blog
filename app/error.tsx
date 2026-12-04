'use client'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap-narrow" style={{ paddingTop: '120px', paddingBottom: '120px', textAlign: 'center' }}>
      <p className="eyebrow">Something broke</p>
      <h1 style={{ fontSize: 'clamp(36px,6vw,56px)', margin: '8px 0 12px' }}>That wasn’t supposed to happen.</h1>
      <p className="muted" style={{ marginBottom: 28 }}>{error.message || 'An unexpected error occurred.'}</p>
      <button className="btn btn-ink" onClick={reset}>Try again</button>
    </main>
  )
}
