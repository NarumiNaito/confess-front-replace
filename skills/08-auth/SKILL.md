---
name: 08-auth
description: 認証・認可・ログイン・セッション・ルートガードを実装・レビューするとき。セキュアな認証フロー・トークン管理・権限チェックを確認する
---

## 認証・認可チェックリスト

### 確認ポイント
- JWTをlocalStorageに保存してないか（XSSリスク）
- HttpOnly CookieでトークンをCookieに保存してるか
- 認証が必要なルートでガード処理があるか
- ログアウト時にキャッシュをクリアしてるか

### セキュリティ確認
```ts
// 悪い例
localStorage.setItem('token', jwt) // XSS脆弱性 → 必ず指摘

// 良い例
// サーバーサイドでHttpOnly Cookieにセット
// フロントはCookieを直接触らない
```

### アンチパターン検出
- JWTをlocalStorage / sessionStorage保存 → **必ず指摘**
- 認証チェックをUIだけで行う（APIリクエストで確認してない）→ **指摘**
- ログアウト時にqueryClient.clear()してない → **指摘**
- 権限チェックをフロントのroleだけで判断 → **指摘**（バックエンドが正）
