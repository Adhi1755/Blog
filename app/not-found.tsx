import Link from 'next/link'
import SiteHeader from './components/SiteHeader'

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap-narrow" style={{ paddingTop: '120px', paddingBottom: '120px', textAlign: 'center' }}>
        <p className="eyebrow">404</p>
        <h1 style={{ fontSize: 'clamp(40px,7vw,64px)', margin: '8px 0 12px' }}>Lost in the margins.</h1>
        <p className="muted" style={{ marginBottom: 28 }}>The page you’re looking for doesn’t exist or has moved.</p>
        <Link href="/" className="btn btn-ink">Go home</Link>
      </main>
    </>
  )
}
