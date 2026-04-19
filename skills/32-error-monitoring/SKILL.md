---
name: 32-error-monitoring
description: Sentry・エラーモニタリング・SourceMap・パフォーマンス計測・エラーコンテキストを実装・レビューするとき。本番エラーの追跡と通知設定を確認する
---

## Sentry の初期設定（Next.js App Router）

```bash
npx @sentry/wizard@latest -i nextjs
# → sentry.client.config.ts / sentry.server.config.ts / sentry.edge.config.ts が自動生成される
```

```ts
// sentry.client.config.ts（ブラウザ側）
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // 本番のみ有効にする
  enabled: process.env.NODE_ENV === 'production',

  // サンプリングレート（1.0 = 全エラー、0.1 = 10%）
  // 大規模サービスでは下げてコストを抑える
  tracesSampleRate: 0.1,

  // セッションリプレイ（エラー発生前後の操作を録画）
  replaysOnErrorSampleRate: 1.0,    // エラー時は100%
  replaysSessionSampleRate: 0.01,   // 通常セッションは1%

  integrations: [
    Sentry.replayIntegration({
      // 個人情報をマスク
      maskAllText: true,
      blockAllMedia: false,
    }),
  ],

  // リリースバージョン（SourceMapと紐付け）
  release: process.env.NEXT_PUBLIC_APP_VERSION,
  environment: process.env.NEXT_PUBLIC_ENV, // 'production' | 'staging'
})
```

```ts
// sentry.server.config.ts（サーバー側）
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN, // サーバーは NEXT_PUBLIC_ 不要
  enabled: process.env.NODE_ENV === 'production',
  tracesSampleRate: 0.1,
  release: process.env.APP_VERSION,
  environment: process.env.ENV,
})
```

---

## SourceMap の設定（本番でスタックトレースを読めるようにする）

```ts
// next.config.ts
import { withSentryConfig } from '@sentry/nextjs'

const nextConfig = {
  // ...
}

export default withSentryConfig(nextConfig, {
  org: 'your-org',
  project: 'your-project',

  // SourceMap をビルド時に Sentry にアップロードする
  // → バンドルには含めず Sentry サーバーにのみ保存される
  sourcemaps: {
    disable: false,
  },

  // ビルド後に SourceMap をバンドルから削除（本番に含めない）
  hideSourceMaps: true,

  // Sentry の自動インストルメンテーション
  autoInstrumentServerFunctions: true,
  autoInstrumentAppDirectory: true,
})
```

---

## エラーコンテキストの付与（ユーザー情報・カスタムタグ）

誰のエラーか・どの機能か を紐付けると調査が格段に速くなる。

```ts
// ログイン後にユーザー情報をセット（_app.tsx や layout.tsx）
import * as Sentry from '@sentry/nextjs'

const setUserContext = (user: { id: string; email: string; role: string }) => {
  Sentry.setUser({
    id: user.id,
    email: user.email,     // 個人情報なので組織ポリシーに応じて省略可
  })

  // カスタムタグ（Sentry の検索・フィルタリングに使える）
  Sentry.setTag('userRole', user.role)
  Sentry.setTag('appVersion', process.env.NEXT_PUBLIC_APP_VERSION ?? 'unknown')
}

// ログアウト時にクリア
const clearUserContext = () => Sentry.setUser(null)
```

---

## 手動エラーレポート

Error Boundary が捕捉できない箇所（イベントハンドラ・非同期処理）は手動で送信する。

```ts
import * as Sentry from '@sentry/nextjs'

// 基本
const handleSubmit = async () => {
  try {
    await api.postOrder(form)
  } catch (error) {
    // エラーをレポート + 追加コンテキスト
    Sentry.captureException(error, {
      tags: { feature: 'checkout' },   // 機能名タグ
      extra: {
        formData: { ...form, cardNumber: '***' }, // 機密情報はマスク
        userId: user.id,
      },
      level: 'error', // 'fatal' | 'error' | 'warning' | 'info'
    })
    toast.error('注文処理に失敗しました')
  }
}

// 例外でない事象を警告として送信
const handleUnexpectedState = (state: unknown) => {
  Sentry.captureMessage('予期しない状態が発生', {
    level: 'warning',
    extra: { state },
    tags: { feature: 'payment' },
  })
}

// スコープを一時的に変更して送信（他のキャプチャに影響しない）
Sentry.withScope((scope) => {
  scope.setTag('orderId', order.id)
  scope.setLevel('fatal')
  Sentry.captureException(error)
})
```

---

## パフォーマンス計測（カスタムスパン）

```ts
import * as Sentry from '@sentry/nextjs'

// 重い処理の計測
const processPayment = async (order: Order) => {
  return Sentry.startSpan(
    { name: 'processPayment', op: 'business.payment' },
    async () => {
      const result = await paymentGateway.charge(order)
      return result
    }
  )
}

// API レスポンスタイムの計測
const fetchDashboardData = async () => {
  return Sentry.startSpan(
    { name: 'fetchDashboardData', op: 'http.client' },
    async () => {
      const [users, stats] = await Promise.all([
        usersApi.getAll(),
        analyticsApi.getSummary(),
      ])
      return { users, stats }
    }
  )
}
```

---

## Error Boundary と Sentry の統合

```tsx
// components/SentryErrorBoundary.tsx
import * as Sentry from '@sentry/nextjs'

// Sentry の組み込み Error Boundary（自動でエラーをレポートする）
export const SentryBoundary = ({ children }: { children: React.ReactNode }) => (
  <Sentry.ErrorBoundary
    fallback={({ error, resetError }) => (
      <div role="alert">
        <p>エラーが発生しました</p>
        <button onClick={resetError}>再試行</button>
      </div>
    )}
    onError={(error, componentStack) => {
      // componentStack でどのコンポーネントで起きたか分かる
      console.error('ErrorBoundary caught:', error, componentStack)
    }}
    showDialog // ユーザーにフィードバックダイアログを表示（任意）
  >
    {children}
  </Sentry.ErrorBoundary>
)

// Next.js の app/error.tsx と連携
'use client'
import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

const Error = ({ error, reset }: { error: Error; reset: () => void }) => {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <div>
      <p>エラーが発生しました</p>
      <button onClick={reset}>再試行</button>
    </div>
  )
}

export default Error
```

---

## 環境別・アラート設定

```
Sentry ダッシュボードで設定すること：

1. アラート設定
   - 新しいエラー発生 → Slack / メール通知
   - 1時間に10件以上同じエラー → PagerDuty 通知（重大）
   - 影響ユーザー数が閾値超え → 即時通知

2. Issue の無視設定
   - ネットワークエラー（ChunkLoadError）→ 無視またはフィルタ
   - ボットのアクセスによるエラー → 無視

3. リリース追跡
   - deploy 時に release を Sentry に通知
   - → どのリリースでエラーが増えたか追跡できる

   // CI/CD で実行
   npx @sentry/cli releases new $VERSION
   npx @sentry/cli releases finalize $VERSION
   npx @sentry/cli releases deploys $VERSION new -e production
```

---

## チェックリスト

```
□ NEXT_PUBLIC_SENTRY_DSN が設定されている
□ 本番（NODE_ENV=production）のみ enabled にしている
□ SourceMap が Sentry にアップロードされている（hideSourceMaps: true）
□ ログイン後に Sentry.setUser() でユーザー情報をセットしている
□ ログアウト時に Sentry.setUser(null) をクリアしている
□ app/error.tsx で Sentry.captureException(error) を呼んでいる
□ tracesSampleRate を適切に設定している（全量は高コスト）
□ セッションリプレイで maskAllText: true にしている（個人情報保護）
□ Slack などへのアラート通知が設定されている
□ 機密情報（パスワード・カード番号）を extra に含めていない
```
