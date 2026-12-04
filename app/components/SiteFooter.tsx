import { Logo } from './SiteHeader'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap row">
        <Logo />
        <span>Built with Next.js, Flask and a TF-IDF + SVM category model.</span>
      </div>
    </footer>
  )
}
