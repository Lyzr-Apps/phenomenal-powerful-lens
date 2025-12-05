import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Letters to Milena - Daily Quotes',
  description: 'Discover daily passages from Franz Kafka\'s Letters to Milena',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
