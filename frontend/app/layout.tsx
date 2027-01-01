import type { Metadata, Viewport } from 'next'
import {
  Figtree,
  Fraunces,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Noto_Sans_Malayalam,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
} from 'next/font/google'
import { Providers } from '@/components/providers'
import './globals.css'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' })

// Script fallbacks: unicode-range ensures each is downloaded only when that script is on the page.
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-devanagari' })
const kannada = Noto_Sans_Kannada({ subsets: ['kannada'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-kannada' })
const telugu = Noto_Sans_Telugu({ subsets: ['telugu'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-telugu' })
const tamil = Noto_Sans_Tamil({ subsets: ['tamil'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-tamil' })
const bengali = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-bengali' })
const malayalam = Noto_Sans_Malayalam({ subsets: ['malayalam'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-malayalam' })

const fontVariables = [figtree, fraunces, devanagari, kannada, telugu, tamil, bengali, malayalam]
  .map((f) => f.variable)
  .join(' ')

export const metadata: Metadata = {
  title: {
    default: 'NyayaSakhi — Legal awareness & empowerment for women in India',
    template: '%s · NyayaSakhi',
  },
  description:
    'Understand Indian laws in plain language, discover government schemes you qualify for, get emergency help and simplify legal documents — in English, Hindi, Kannada, Telugu, Tamil and more.',
  keywords: ['legal aid India', 'women rights India', 'government schemes', 'legal assistant', 'NyayaSakhi'],
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#5b2a86',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} bg-background`}>
      <body className="min-h-dvh font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
