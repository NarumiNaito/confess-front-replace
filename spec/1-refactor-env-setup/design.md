---
spec: 1-refactor-env-setup
issue: 1
---

## インターフェース / API 契約

```ts
// lib/axios.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  withCredentials: true,
  withXSRFToken: true,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // 401 → Zustand 認証状態クリア（middleware.ts がログインページへリダイレクト）
    // 422 → バリデーションエラーをそのまま返す
    // 404 → 404ページへリダイレクト
    // 500以上 → Sentry 送信 + トースト通知
    // ネットワークエラー → トースト通知
    return Promise.reject(error);
  }
);

// stores/auth.ts
interface AuthStore {
  user: User | null;
  setUser: (user: User | null) => void;
  clearUser: () => void;
}

// stores/toast.ts
interface ToastStore {
  message: string | null;
  severity: 'success' | 'error' | 'info' | 'warning';
  show: (message: string, severity?: ToastStore['severity']) => void;
  hide: () => void;
}
```

## データモデル

```ts
// types/user.ts
export interface User {
  id: number;
  name: string;
  email: string;
  image: string;
}

// types/post.ts
export interface Post {
  id: number;
  user_id: number;
  category_name: string;
  content: string;
  forgives_count: number;
  is_like: boolean;
  is_bookmarks: boolean;
  comment_count: number;
  name: string;
  image: string;
  created_at: string;
}

// types/comment.ts
export interface Comment {
  id: number;
  user_id: string;
  post_id: string;
  content: string;
  name: string;
  image: string;
  created_at: string;
  updated_at: string;
}

// types/notification.ts
export interface Notification {
  id: number;
  user_id: string;
  post_id: string;
  forgive_id: number;
  comment_id: number;
  content: string;
  name: string;
  image: string;
  created_at: string;
  updated_at: string;
  type: string;
  postName: string;
  userImage: string;
}

// Zustand グローバル状態（2ストアのみ）
// - auth store: User | null
// - toast store: トースト通知の表示制御

// TanStack Query でサーバー状態を管理
// - posts, comments, bookmarks, forgives, notifications, profile
```

## モジュール・コンポーネント設計

bulletproof-react アーキテクチャを採用。機能単位で `features/` に分割し、全体共通は `components/` に配置する。

```
src/
  app/                        # Next.js App Router
    (auth)/                   # 認証不要ルート
      login/page.tsx
      register/page.tsx
      page.tsx                # トップ（LP）
    (protected)/              # 認証必須ルート（middleware.ts で保護）
      mypage/page.tsx
      home/page.tsx
      ...
    layout.tsx
    middleware.ts             # 認証チェック・リダイレクト処理
  components/                 # 全体共通コンポーネント
    ui/                       # Button, Modal, Toast 等
    header/
    footer/
  features/
    auth/
      api/                    # useLoginMutation 等
      components/             # LoginForm, RegisterForm 等
      types/
    posts/
      api/                    # usePostsQuery, usePostMutation 等
      components/
      types/
    comments/
      api/
      components/
      types/
    bookmarks/
      api/
      components/
    notifications/
      api/
      components/
    profile/
      api/
      components/
      types/
  hooks/                      # useFileInput 等の全体共通フック
  lib/
    axios.ts                  # axios インスタンス・インターセプター
    sentry.ts                 # Sentry 初期化
    queryClient.ts            # TanStack Query クライアント設定
  stores/
    auth.ts                   # Zustand 認証ストア
    toast.ts                  # Zustand トーストストア
  types/                      # 全体共通型定義
  providers/
    index.tsx                 # QueryClientProvider, SentryProvider 等のラッパー
```

## 処理フロー

### 正常系（認証フロー）

```
1. middleware.ts で認証状態チェック
2. 未認証 → /login へリダイレクト
3. /sanctum/csrf-cookie で CSRF トークン取得
4. /api/login でログイン
5. レスポンスのユーザー情報を Zustand auth store に保存
6. (protected) ルートへリダイレクト
```

### 正常系（データフェッチ）

```
1. features/xxx/api/ の TanStack Query フックを呼び出し
2. キャッシュヒット → キャッシュデータを返す
3. キャッシュミス → axios でAPIリクエスト
4. レスポンスをキャッシュに保存してコンポーネントに返す
5. いいね・ブックマーク等のミューテーションはオプティミスティック更新
```

### エラーケース

| ステータス | 対応 |
|-----------|------|
| 401 | Zustand 認証状態クリア → middleware.ts がログインページへリダイレクト |
| 422 | バリデーションエラーをフォームに返す（react-hook-form + zod で表示） |
| 404 | 404ページへリダイレクト |
| 500以上 | Sentry に送信 + トースト通知（Zustand toast store 経由） |
| ネットワークエラー | トースト通知 |

## 既存コードとの統合

### 削除・置き換え

| 既存 | 移行後 |
|------|--------|
| `react-router-dom` | Next.js App Router（削除） |
| `react-scripts` / CRA | Next.js（削除） |
| `AuthContextProvider` / `useAuthContext` | Zustand auth store |
| `PrivateLayout` / `PublicLayout` | App Router ルートグループ + `middleware.ts` |
| `process.env.REACT_APP_*` | `process.env.NEXT_PUBLIC_*` |
| `dayjs` | `date-fns` |
| `ForgiveState` / `BookMarkState`（Zustand管理予定） | TanStack Query オプティミスティック更新 |

### バージョンアップ・追加

| パッケージ | 対応 |
|-----------|------|
| `typescript` | 4.9.5 → 最新（5.x） |
| `react` / `react-dom` | 18系継続・最新化 |
| `@mui/material` | 継続・最新化 |
| `react-hook-form` | 継続・最新化 |
| `motion` (Framer Motion) | 継続・最新化 |
| `@tanstack/react-query` | 継続・最新化 |
| `zod` | 新規追加 |
| `@hookform/resolvers` | 新規追加 |
| `zustand` | 新規追加 |
| `date-fns` | 新規追加（dayjs を置き換え） |
| `@sentry/nextjs` | 新規追加 |
| `next` | 新規追加（最新版） |
| `playwright` / `@playwright/test` | 新規追加 |

### デプロイ変更点

- GitHub Actions の S3 静的配信 → ECS（Fargate）コンテナデプロイに変更
- `Dockerfile` の新規作成が必要
