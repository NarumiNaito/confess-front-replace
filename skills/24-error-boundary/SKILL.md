---
name: 24-error-boundary
description: Error Boundary・Suspense・throwOnError・非同期エラーを実装・レビューするとき。粒度設計・AsyncBoundaryパターン・エラー種別（4xx/5xx）の対処を確認する
---

Error Boundary はレンダリング中に発生したエラーをキャッチして fallback UI を表示する仕組み。
正しい粒度で配置することでアプリ全体が落ちるのを防ぐ。

## エラーの種類と対処の使い分け

```
ネットワークエラー（タイムアウト・オフライン）
  → TanStack Query の retry + リトライボタン（resetErrorBoundary）

4xx エラー（404 Not Found, 403 Forbidden など）
  → ユーザー向けの具体的なメッセージ + 操作案内
  → 404: 「見つかりません。一覧に戻る」/ 403: 「権限がありません」

5xx エラー（500 Server Error など）
  → 「しばらく経ってから再試行してください」+ Sentry レポート

レンダリングエラー（TypeError など）
  → Error Boundary で fallback UI を表示
```

```tsx
// TanStack Query でエラー種別を判定する
const { data, error } = useQuery({
  queryKey: ['user', id],
  queryFn: fetchUser,
  throwOnError: (error) => error.status >= 500, // 5xx のみ Error Boundary に委譲
  retry: (failureCount, error) => {
    if (error.status === 404 || error.status === 403) return false; // 4xx はリトライしない
    return failureCount < 3; // それ以外は 3 回までリトライ
  },
});

// 4xx はコンポーネント内で処理
if (error?.status === 404) return <NotFound />;
if (error?.status === 403) return <Forbidden />;
```

## なぜ Error Boundary が必要か

```tsx
// ❌ これだとエラーが発生したときアプリ全体が白い画面になる
const App = () => (
  <Router>
    <Header />
    <Main />   {/* ここでエラーが起きると画面全体が消える */}
    <Footer />
  </Router>
);

// ✅ Error Boundary で囲むと fallback UI を表示できる
const App = () => (
  <Router>
    <ErrorBoundary fallback={<HeaderError />}><Header /></ErrorBoundary>
    <ErrorBoundary fallback={<MainError />}><Main /></ErrorBoundary>
    <ErrorBoundary fallback={<FooterError />}><Footer /></ErrorBoundary>
  </Router>
);
```

## クラスコンポーネントによる実装（基本）

Error Boundary は現在クラスコンポーネントでのみ実装できる（関数コンポーネント不可）。

```tsx
class ErrorBoundary extends React.Component<
  {
    fallback: React.ReactNode | ((error: Error) => React.ReactNode);
    children: React.ReactNode;
    onError?: (error: Error, info: React.ErrorInfo) => void;
  },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null };

  // エラーをキャッチして state を更新（render フェーズで呼ばれる）
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  // エラーをログに送る（commit フェーズで呼ばれる）
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
    // Sentry などにレポートする
    reportError(error, { componentStack: info.componentStack });
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const { fallback } = this.props;
      return typeof fallback === 'function'
        ? fallback(this.state.error)
        : fallback;
    }
    return this.props.children;
  }
}
```

## react-error-boundary ライブラリ（実務推奨）

```bash
npm install react-error-boundary
```

```tsx
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary';

// 基本的な使い方
const Page = () => (
  <ErrorBoundary
    fallbackRender={({ error, resetErrorBoundary }) => (
      <div role="alert">
        <p>エラーが発生しました</p>
        <pre>{error.message}</pre>
        <button onClick={resetErrorBoundary}>再試行</button>
      </div>
    )}
    onError={(error, info) => {
      reportToSentry(error, info);
    }}
    onReset={() => {
      // リセット時の処理（ステートのクリアなど）
    }}
  >
    <Content />
  </ErrorBoundary>
);

// resetKeys — 特定の値が変わったら自動リセット
const UserPage = ({ userId }) => (
  <ErrorBoundary
    fallbackRender={({ resetErrorBoundary }) => (
      <div>
        <p>ユーザーの読み込みに失敗しました</p>
        <button onClick={resetErrorBoundary}>再試行</button>
      </div>
    )}
    resetKeys={[userId]} // userId が変わったらエラー状態をリセット
  >
    <UserProfile userId={userId} />
  </ErrorBoundary>
);

// 子コンポーネントから Error Boundary にエラーを通知する
const RiskyComponent = () => {
  const { showBoundary } = useErrorBoundary();

  const handleClick = async () => {
    try {
      await riskyAsyncOperation();
    } catch (error) {
      showBoundary(error); // Error Boundary のエラー状態に移行
    }
  };

  return <button onClick={handleClick}>実行</button>;
};
```

## 粒度設計 — 影響範囲を最小化する

```tsx
// ❌ Bad — ページ全体を 1 つの Error Boundary でラップ
//          → 一部が壊れただけでページ全体が消える
const Dashboard = () => (
  <ErrorBoundary fallback={<FullPageError />}>
    <Header />
    <RevenueChart />    {/* ここでエラーが起きると... */}
    <DataTable />       {/* ← これも消える */}
    <ActivityFeed />    {/* ← これも消える */}
  </ErrorBoundary>
);

// ✅ Good — セクションごとにラップして影響範囲を最小化
const Dashboard = () => (
  <div>
    {/* ヘッダーが壊れてもコンテンツは生きている */}
    <ErrorBoundary fallback={<SectionError name="ヘッダー" />}>
      <Header />
    </ErrorBoundary>

    {/* チャートが壊れてもテーブルは生きている */}
    <ErrorBoundary fallback={<SectionError name="チャート" />}>
      <Suspense fallback={<ChartSkeleton />}>
        <RevenueChart />
      </Suspense>
    </ErrorBoundary>

    <ErrorBoundary fallback={<SectionError name="テーブル" />}>
      <Suspense fallback={<TableSkeleton />}>
        <DataTable />
      </Suspense>
    </ErrorBoundary>
  </div>
);

const SectionError = ({ name }: { name: string }) => (
  <div className="section-error">
    <p>{name}の読み込みに失敗しました</p>
  </div>
);
```

## AsyncBoundary パターン — Error Boundary + Suspense を組み合わせる

```tsx
// Error Boundary と Suspense はセットで使うことが多いのでコンポーネントに切り出す
type AsyncBoundaryProps = {
  children: React.ReactNode;
  loadingFallback?: React.ReactNode;
  errorFallback?: ErrorBoundaryProps['fallbackRender'];
};

const AsyncBoundary = ({
  children,
  loadingFallback = <DefaultSkeleton />,
  errorFallback,
}: AsyncBoundaryProps) => (
  <ErrorBoundary fallbackRender={errorFallback ?? DefaultErrorFallback}>
    <Suspense fallback={loadingFallback}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

// 使う側がシンプルになる
const Page = () => (
  <AsyncBoundary
    loadingFallback={<PageSkeleton />}
    errorFallback={({ error, resetErrorBoundary }) => (
      <ErrorView error={error} onRetry={resetErrorBoundary} />
    )}
  >
    <UserProfile />
    <UserPosts />
  </AsyncBoundary>
);
```

## Error Boundary が捕捉できないエラー

```tsx
// ⚠️ Error Boundary が捕捉できないエラー：
// 1. イベントハンドラ内のエラー（onClick, onChange など）
// 2. 非同期処理のエラー（useEffect 内の await など）
// 3. setTimeout / setInterval 内のエラー
// 4. SSR のエラー
// 5. Error Boundary コンポーネント自身のエラー

// ✅ イベントハンドラのエラーは try/catch で
const handleClick = async () => {
  try {
    await riskyOperation();
  } catch (error) {
    setError(error as Error); // ローカルに管理
    // または useErrorBoundary の showBoundary で委譲
  }
};

// ✅ useEffect の非同期エラー
useEffect(() => {
  let cancelled = false;
  (async () => {
    try {
      const data = await fetchData();
      if (!cancelled) setData(data);
    } catch (error) {
      if (!cancelled) setError(error as Error);
    }
  })();
  return () => { cancelled = true; };
}, []);

// ✅ TanStack Query を使う場合はエラーを Error Boundary に委譲できる
const { data } = useQuery({
  queryKey: ['user'],
  queryFn: fetchUser,
  throwOnError: true, // ← エラーを Error Boundary に委譲
});
```

## エラーをレポートする（Sentry の設定）

```tsx
import * as Sentry from '@sentry/react';

// Sentry の Error Boundary（ラッパー）
const SentryErrorBoundary = ({ children }) => (
  <Sentry.ErrorBoundary
    fallback={({ error, resetError }) => (
      <div>
        <p>エラーが発生しました</p>
        <button onClick={resetError}>再試行</button>
      </div>
    )}
    onError={(error, info) => {
      // Sentry に自動送信される
      console.error(error, info);
    }}
  >
    {children}
  </Sentry.ErrorBoundary>
);

// 手動でエラーをレポート
const handleError = (error: Error, context?: Record<string, unknown>) => {
  Sentry.captureException(error, { extra: context });
};
```
