import type { Metadata } from 'next'
import { Analytics } from "@vercel/analytics/next"
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Today in AI',
  description: 'Your daily AI & ML briefing',
  openGraph: {
    title: 'Today in AI',
    description: 'Your daily AI & ML briefing',
    siteName: 'Today in AI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Today in AI',
    description: 'Your daily AI & ML briefing',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@700;900&display=swap"
          rel="stylesheet"
        />
        <link rel="alternate" type="application/rss+xml" title="Today in AI" href="/feed.xml" />
      </head>
      <body className="font-sans bg-gray-950 text-gray-100 min-h-full">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
