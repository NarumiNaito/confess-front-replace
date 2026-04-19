---
name: 31-seo-metadata
description: SEO・メタデータ・OGP・Metadata API・generateMetadata・sitemap・robots・構造化データを実装・レビューするとき。Next.jsのSEO設計を確認する
---

## Next.js Metadata API（App Router）

静的・動的どちらも `metadata` オブジェクトまたは `generateMetadata` 関数で管理する。
`<head>` タグを直接書くのは禁止（App Router では動作しない）。

### 静的メタデータ

```tsx
// app/layout.tsx — サイト全体のデフォルト
import type { Metadata } from 'next'

export const metadata: Metadata = {
  // --- 基本 ---
  title: {
    default: 'My App',          // タイトルがないページのデフォルト
    template: '%s | My App',    // 各ページのタイトル + サイト名
  },
  description: 'My App の説明文（120〜160文字程度）',

  // --- OGP (SNSシェア用) ---
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    url: 'https://example.com',
    siteName: 'My App',
    title: 'My App',
    description: 'My App の説明文',
    images: [
      {
        url: 'https://example.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'My App',
      },
    ],
  },

  // --- Twitter Card ---
  twitter: {
    card: 'summary_large_image',
    site: '@myapp',
    creator: '@myapp',
    title: 'My App',
    description: 'My App の説明文',
    images: ['https://example.com/og-image.png'],
  },

  // --- その他 ---
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  metadataBase: new URL('https://example.com'), // 相対URLの解決に必要
}
```

### 動的メタデータ（ページごとに変える）

```tsx
// app/posts/[id]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next'

type Props = {
  params: { id: string }
}

// generateMetadata でサーバーサイドでメタデータを生成
export const generateMetadata = async (
  { params }: Props,
  parent: ResolvingMetadata  // 親のmetadataを継承できる
): Promise<Metadata> => {
  const post = await db.posts.findById(params.id)

  if (!post) {
    return { title: '記事が見つかりません' }
  }

  // 親のOGP imageを継承してマージする例
  const previousImages = (await parent).openGraph?.images ?? []

  return {
    title: post.title,                          // template: '%s | My App' が適用される
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt.toISOString(),
      authors: [post.author.name],
      images: [
        {
          url: post.ogpImageUrl ?? `https://example.com/api/og?title=${encodeURIComponent(post.title)}`,
          width: 1200,
          height: 630,
        },
        ...previousImages,
      ],
    },
    // canonical URL — 正規URLを明示（重複コンテンツ対策）
    alternates: {
      canonical: `https://example.com/posts/${params.id}`,
    },
  }
}

const PostPage = async ({ params }: Props) => {
  // ...
}
```

---

## OG 画像を動的生成する（@vercel/og）

```tsx
// app/api/og/route.tsx
import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

export const runtime = 'edge' // Edge Runtime で高速生成

export const GET = (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get('title') ?? 'My App'

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '1200px',
          height: '630px',
          backgroundColor: '#1a1a2e',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px',
        }}
      >
        <h1 style={{ color: 'white', fontSize: '64px', fontWeight: 'bold' }}>
          {title}
        </h1>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}

// 使う側：OGP image の URL に title を渡す
// https://example.com/api/og?title=記事タイトル
```

---

## 構造化データ（JSON-LD）

検索結果にリッチスニペットを表示するために必要。

```tsx
// app/posts/[id]/page.tsx
const PostPage = async ({ params }: { params: { id: string } }) => {
  const post = await db.posts.findById(params.id)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    image: post.ogpImageUrl,
    publisher: {
      '@type': 'Organization',
      name: 'My App',
      logo: {
        '@type': 'ImageObject',
        url: 'https://example.com/logo.png',
      },
    },
  }

  return (
    <>
      {/* JSON-LD は script タグで埋め込む */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>{/* ... */}</article>
    </>
  )
}
```

---

## sitemap.xml / robots.txt の自動生成

```tsx
// app/sitemap.ts
import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await db.posts.findMany({ where: { published: true } })

  const postUrls = posts.map(post => ({
    url: `https://example.com/posts/${post.id}`,
    lastModified: post.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [
    {
      url: 'https://example.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...postUrls,
  ]
}

// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/'],
      },
    ],
    sitemap: 'https://example.com/sitemap.xml',
  }
}
```

---

## SEO チェックリスト

```
□ metadataBase を設定している（相対URLが正しく解決される）
□ title に template を使っている（ページ名 | サイト名 の形式）
□ description が各ページで固有かつ120〜160文字
□ OGP（og:title, og:description, og:image）が設定されている
□ og:image が 1200×630px
□ Twitter Card が設定されている
□ 動的ページは generateMetadata でサーバーサイド生成している
□ canonical URL を設定している（重複コンテンツ対策）
□ sitemap.xml が自動生成されている
□ robots.txt で /api/ と /admin/ を disallow している
□ 構造化データ（JSON-LD）が主要ページに入っている
□ 画像の alt テキストが設定されている
```

---

## アンチパターン検出

```
❌ <head> タグを直接書いている（App Routerでは無視される）
  → metadata オブジェクトまたは generateMetadata を使う

❌ 全ページ同じ title・description
  → SEO的に非常に不利。各ページで固有のメタデータを設定する

❌ OGP image が設定されていない
  → SNSシェア時に画像なしになる。@vercel/og で動的生成を推奨

❌ generateMetadata の中で重複してDBを叩いている
  → Next.js の fetch キャッシュまたは React cache() で重複排除する

❌ metadataBase がない状態で相対URLのOGP imageを設定
  → 絶対URLにならず SNS クローラーが画像を取得できない
```
