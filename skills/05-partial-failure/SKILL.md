---
name: 05-partial-failure
description: Promise.all・並列API呼び出しを実装・レビューするとき。部分失敗時のハンドリングとユーザーへのフィードバック設計を確認する
---

## 部分失敗チェックリスト

### 確認ポイント
- `Promise.all` vs `Promise.allSettled` の使い分けが正しいか
- 一部失敗時にユーザーに適切なフィードバックがあるか
- 失敗した処理だけリトライできる設計か

### Promise系の選択
```ts
// 全部成功か全部失敗でいい場合
const [user, posts] = await Promise.all([getUser(), getPosts()])

// 一部失敗を許容する場合（部分失敗パターン）
const results = await Promise.allSettled([getUser(), getPosts()])
const succeeded = results.filter(r => r.status === 'fulfilled')
const failed = results.filter(r => r.status === 'rejected')
// failedに対してユーザー通知 → これがないと指摘
```

### アンチパターン検出
- `Promise.all` で一部エラーを握りつぶしてる → **指摘**
- 複数処理の失敗をまとめてエラーにして詳細を出してない → **指摘**
- エラー時に成功したデータまで消す → **指摘**
