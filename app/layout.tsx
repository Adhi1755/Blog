import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/Toast'

const display = Fraunces({ variable: '--font-fraunces', subsets: ['latin'], display: 'swap' })
const body = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' })
const mono = JetBrains_Mono({ variable: '--font-mono-code', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Blogram — Write. Discover. Think.', template: '%s · Blogram' },
  description:
    'Blogram is a publishing platform for curious thinkers: a Markdown editor with live preview, ML-powered category prediction, and a calm reading experience.',
  openGraph: {
    title: 'Blogram — Write. Discover. Think.',
    description: 'A publishing platform for curious thinkers and serious writers.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf7f2' },
    { media: '(prefers-color-scheme: dark)', color: '#141311' },
  ],
}

// Runs before first paint so the saved theme never flashes the wrong colours.
const themeScript = `try{var t=localStorage.getItem('blogram_theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">Skip to content</a>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
