import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MyHealthRecord',
  description: 'Your personal AI-powered health companion',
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
