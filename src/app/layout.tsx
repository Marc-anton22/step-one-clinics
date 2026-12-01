import type { Metadata, Viewport } from 'next'
import { Inter, Montserrat } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { Providers } from '@/components/providers/SessionProvider'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'STEP ONE CLINICS | Physical Therapy & Rehabilitation',
  description: 'Your first step toward recovery. Modern physical therapy and rehabilitation clinic providing personalized care for movement, recovery, and progress.',
  keywords: ['physical therapy', 'rehabilitation', 'physiotherapy', 'sports injury', 'recovery', 'clinic'],
  authors: [{ name: 'STEP ONE CLINICS' }],
  creator: 'STEP ONE CLINICS',
  publisher: 'STEP ONE CLINICS',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://steponeclinics.com',
    siteName: 'STEP ONE CLINICS',
    title: 'STEP ONE CLINICS | Physical Therapy & Rehabilitation',
    description: 'Your first step toward recovery. Modern physical therapy and rehabilitation clinic.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'STEP ONE CLINICS - Modern Physical Therapy',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'STEP ONE CLINICS | Physical Therapy & Rehabilitation',
    description: 'Your first step toward recovery. Modern physical therapy and rehabilitation clinic.',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: '#10466F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-body antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Providers>
          <AuthProvider>
            {children}
          </AuthProvider>
        </Providers>
      </body>
    </html>
  )
}