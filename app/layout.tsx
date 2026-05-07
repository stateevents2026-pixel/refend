import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PayPal - Refund Center',
  description: 'Secure Refund Processing Platform',
  icons: {
    icon: '/favicon.ico',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
