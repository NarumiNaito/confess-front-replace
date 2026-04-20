---
name: 11-realtime
description: WebSocket・SSE・リアルタイム通信を実装・レビューするとき。接続管理・再接続ロジック・クリーンアップ・メモリリークを確認する
---

## リアルタイム通信チェックリスト

### WebSocket確認
- コンポーネントのアンマウント時にcloseしてるか
- 再接続ロジックがあるか（指数バックオフ推奨）
- メッセージの順序が保証されてるか

```ts
useEffect(() => {
  const ws = new WebSocket(url)
  ws.onmessage = (e) => handleMessage(e.data)
  return () => ws.close() // クリーンアップ必須 → ないと指摘
}, [url])
```

### TanStack Queryとの統合
- WebSocketで受信したデータを `queryClient.setQueryData` で反映してるか
- invalidateQueriesでサーバーと同期するタイミングを考慮してるか

### アンチパターン検出
- WebSocketをcloseしてない（メモリリーク）→ **必ず指摘**
- 再接続処理がない → **指摘**
- メッセージのシリアライズ・デシリアライズが未定義 → **指摘**
