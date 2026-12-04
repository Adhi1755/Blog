import { Logo } from './SiteHeader'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap row">
        <Logo />
        <span>Built with Next.js, Flask and a scikit-learn category model.</span>
      </div>
    </footer>
  )
}
