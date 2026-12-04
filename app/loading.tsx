export default function Loading() {
  return (
    <main id="main" className="wrap" style={{ paddingTop: '64px', paddingBottom: '64px' }} aria-busy="true" aria-label="Loading">
      <div className="skeleton" style={{ height: 40, width: 320, marginBottom: 28 }} />
      <div className="skeleton" style={{ height: 260 }} />
    </main>
  )
}
