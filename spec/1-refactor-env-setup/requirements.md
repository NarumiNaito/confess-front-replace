---
spec: 1-refactor-env-setup
issue: 1
---

## 背景・目的

create-react-app（CRA）+ TypeScript 4.9.5 で構築された懺悔投稿アプリのフロントエンドを、Next.js へフルリプレイスする。
主な課題は以下の通り：

- CRA は開発終了済みでモダンなエコシステムから乖離している
- TypeScript のバージョンが古い
- 状態管理が未整備でコンポーネント間の props バケツリレーが発生している
- エラーモニタリングがなく、本番障害の再現・調査が困難
- 日付処理やサーバーデータのキャッシュ戦略が整備されていない

## ユーザーとユースケース

- **エンドユーザー**: 懺悔投稿アプリの一般ユーザー（投稿・閲覧・ブックマーク・コメント等）
- **開発者**: 個人開発者1名
- **ゴール**: 型安全なAPI呼び出し、Zustandによるグローバル状態管理、モダンなフロントエンド開発体験の実現

## 使用例

```ts
// Zustand による認証状態管理（propsバケツリレー解消）
const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));

// TanStack Query によるAPIフェッチ＋キャッシュ
const { data: posts } = useQuery({
  queryKey: ['posts'],
  queryFn: () => api.get('/posts'),
});

// date-fns による日付フォーマット
format(new Date(post.createdAt), 'yyyy/MM/dd');
```

## 機能要件

### MUST
- [ ] Next.js（最新版）への移行（フルリプレイス）
- [ ] TypeScript 最新化
- [ ] Zustand による クライアント状態管理の導入
- [ ] TanStack Query によるサーバーデータ管理・キャッシュ戦略の強化
- [ ] Sentry によるエラーモニタリング（セッションリプレイ含む）
- [ ] date-fns による日付処理の統一
- [ ] MUI の継続利用
- [ ] Laravel Sanctum（SPA認証）との連携維持
- [ ] 既存約60ファイルの全移行

### WANT
- [ ] bulletproof-react アーキテクチャの採用
- [ ] Playwright による E2E テストの導入

## 非機能要件

- [ ] モダンブラウザのみ対応（IE不要）
- [ ] Core Web Vitals を考慮したパフォーマンス（詳細目標値はおまかせ）
- [ ] XSS・CSRF・認証トークン管理等のセキュリティ対策を全て適切に実施
- [ ] SSR / SSG / CSR を適材適所で使用

## 制約・前提

- フロントエンドのみの変更（バックエンドは Laravel Sanctum の REST API をそのまま利用）
- デプロイ先は AWS ECS（Fargate）コンテナ実行
- CI/CD は GitHub Actions を継続利用（S3静的配信 → ECS デプロイに変更）
- 既存コードは CRA + React 18 + TypeScript 4.9.5 + react-router-dom v6 構成
