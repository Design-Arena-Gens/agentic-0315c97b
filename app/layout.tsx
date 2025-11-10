import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Varha - Voice Shopping Assistant',
  description: 'AI-powered voice assistant for Varha Indian clothing',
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
