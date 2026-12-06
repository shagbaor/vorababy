import { Analytics } from '@vercel/analytics/next'
import { Outfit } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { SITE } from '@/lib/site/content'

const outfit = Outfit({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'Vorapicks | Food, groceries and fresh farm produce in Lagos',
    template: '%s | Vorapicks',
  },
  description: SITE.description,
  applicationName: 'Vorapicks',
  keywords: [
    'Vorapicks',
    'food delivery Lagos',
    'grocery delivery Lagos',
    'farm produce marketplace Nigeria',
    'agricultural marketplace Nigeria',
    'market traders online',
    'restaurant marketplace Lagos',
    'delivery rider jobs Lagos',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE.url,
    siteName: 'Vorapicks',
    title: 'Vorapicks | Everything Food. Everything Local. All in One Place.',
    description: SITE.description,
    images: [{ url: '/site/og-image.jpg', width: 1200, height: 630, alt: 'Jollof rice, grilled chicken and fresh vegetables' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vorapicks | Everything Food. Everything Local.',
    description: SITE.description,
    images: ['/site/og-image.jpg'],
  },
  icons: {
    icon: [{ url: '/site/logo-192.png', type: 'image/png', sizes: '192x192' }],
    apple: '/site/logo-192.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#0f3d2e',
  width: 'device-width',
  initialScale: 1,
}

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.legalName,
  alternateName: 'Vorapicks',
  url: SITE.url,
  logo: `${SITE.url}/site/logo-192.png`,
  email: SITE.email,
  telephone: SITE.phoneIntl,
  description: SITE.description,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'John Great Court 2, Lekki Peninsula II',
    addressLocality: 'Lekki',
    addressRegion: 'Lagos State',
    addressCountry: 'NG',
  },
  areaServed: { '@type': 'State', name: 'Lagos State, Nigeria' },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-NG" className="bg-white" style={outfit.style} suppressHydrationWarning>
      <head>
        {/* Lets the scroll animations hide content only when JavaScript runs. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('vp-js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </head>
      <body className="antialiased bg-white text-vp-ink">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
