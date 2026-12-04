import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/Toast'
import Spotlight from './components/Spotlight'
import CommandPalette from './components/CommandPalette'

const display = Space_Grotesk({ variable: '--font-grotesk', subsets: ['latin'], display: 'swap' })
const body = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' })
const mono = JetBrains_Mono({ variable: '--font-mono-code', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Blogram — Write. Discover. Think.', template: '%s · Blogram' },
  description:
    'Blogram is a futuristic publishing platform: a Markdown studio with live preview, ML-powered category prediction and a command-line-fast reading experience.',
  openGraph: {
    title: 'Blogram — Write. Discover. Think.',
    description: 'A publishing platform for curious thinkers and serious writers.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#07080c',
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
          <Spotlight />
          <CommandPalette />
        </AuthProvider>
      </body>
    </html>
  )
}
