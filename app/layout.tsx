import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '時給換算マシン',
  description: 'バイトの時給で、あらゆる出費が「何時間分」かを即計算。iPhone = 145時間労働。',
  openGraph: {
    title: '時給換算マシン',
    description: 'バイトの時給で出費を労働時間に換算',
    images: ['/api/og'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '時給換算マシン',
    description: 'バイトの時給で出費を労働時間に換算',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}
