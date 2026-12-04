export default function Loading() {
  return (
    <main id="main" className="wrap" style={{ padding: '64px 0' }} aria-busy="true" aria-label="Loading">
      <div className="skeleton" style={{ height: 40, width: 320, marginBottom: 28 }} />
      <div className="skeleton" style={{ height: 260 }} />
    </main>
  )
}
