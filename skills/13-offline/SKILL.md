---
name: 13-offline
description: オフライン対応・Service Worker・キャッシュ戦略・PWAを実装・レビューするとき。フォールバックUI・楽観的キャッシュを確認する
---

## オフライン対応チェックリスト

### 確認ポイント
- オフライン時にユーザーに通知するか
- TanStack Queryのnetworkモードが適切に設定されてるか
- オフライン時のキャッシュデータを表示するか

```ts
// TanStack Queryのnetworkmode
useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
  networkMode: 'offlineFirst', // キャッシュがあればオフラインでも表示
})
```

### ミューテーションのオフライン
- オフライン時のミューテーションをキューイングするか
- 再接続時に自動リトライするか

### アンチパターン検出
- オフライン時に真っ白なまま（何も表示されない）→ **指摘**
- オフラインでも送信ボタンが有効のまま → **指摘**
