---
spec: 1-refactor-env-setup
issue: 1
---

## タスク一覧

### フェーズ 1: 環境構築

- [ ] Next.js プロジェクト新規作成（TypeScript 5.x）
- [ ] 不要パッケージ削除・必要パッケージ一括インストール
- [ ] ESLint / Prettier / husky 設定移行
- [ ] `lib/axios.ts` 作成（インターセプター含む）
- [ ] `lib/queryClient.ts` + `providers/index.tsx` 作成
- [ ] Zustand ストア作成（auth / toast）
- [ ] Sentry 初期化（`lib/sentry.ts` + `@sentry/nextjs` 設定）
- [ ] `middleware.ts` 作成（認証チェック・リダイレクト）

### フェーズ 2: ルーティング・レイアウト移行（フェーズ1完了後）

- [ ] App Router ディレクトリ構成作成・共通レイアウト実装
- [ ] Header / Footer コンポーネント移行
- [ ] 認証ページ移行（login / register / delete）

### フェーズ 3: 機能移行（フェーズ2完了後・各タスクは並行可能）

- [ ] `features/posts/` 移行（一覧・詳細・投稿・編集）
- [ ] `features/bookmarks/` 移行
- [ ] `features/comments/` 移行
- [ ] `features/notifications/` 移行
- [ ] `features/profile/` 移行

### フェーズ 4: 品質・デプロイ（フェーズ3完了後）

- [ ] `Dockerfile` 作成
- [ ] GitHub Actions ワークフロー更新（ECS デプロイ）
- [ ] Playwright E2E テスト追加（主要フロー）

## テスト戦略

E2E テストのみ（Playwright）。ユニットテスト・統合テストは今回のスコープ外。

### テストケース

- [ ] ログイン・ログアウト
- [ ] 新規登録
- [ ] 投稿作成・編集・削除
- [ ] いいね・ブックマーク操作
- [ ] コメント投稿

## 完了条件（Acceptance Criteria）

- [ ] Next.js + TypeScript 5.x で `next dev` が起動する
- [ ] 全パッケージがインストールされ、型エラーがない（`tsc --noEmit` が通る）
- [ ] 既存の全ページ・機能が Next.js で動作する
- [ ] Zustand で認証状態が管理されている
- [ ] TanStack Query で API データが取得・キャッシュされている
- [ ] Sentry にエラーが送信され、セッションリプレイが記録される
- [ ] `middleware.ts` で未認証時にリダイレクトされる
- [ ] Playwright の主要フローのテストが全て通る
- [ ] ECS（Fargate）へのデプロイが GitHub Actions で成功する
