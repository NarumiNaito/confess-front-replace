import type { Metadata } from 'next'
import { ClientLayout } from './_components/ClientLayout'

export const metadata: Metadata = {
  title: '懺悔投稿アプリ',
  description: '後悔したことを懺悔できるアプリ',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  )
}
