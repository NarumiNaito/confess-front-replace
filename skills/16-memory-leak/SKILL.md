---
name: 16-memory-leak
description: useEffect・イベントリスナー・setTimeout・setInterval・WebSocketを実装・レビューするとき。クリーンアップ漏れによるメモリリークを検出する
---

## メモリリーク防止チェックリスト

### 確認ポイント
- `useEffect` のクリーンアップ関数が適切に実装されてるか
- イベントリスナーをアンマウント時に削除してるか
- setIntervalをclearIntervalしてるか
- WebSocketをcloseしてるか

```ts
useEffect(() => {
  const handler = () => doSomething()
  window.addEventListener('resize', handler)
  return () => window.removeEventListener('resize', handler) // 必須 → ないと指摘

  const timer = setInterval(tick, 1000)
  return () => clearInterval(timer) // 必須 → ないと指摘
}, [])
```

### アンチパターン検出
- イベントリスナーの登録にクリーンアップなし → **必ず指摘**
- setIntervalのclearIntervalなし → **必ず指摘**
- アンマウント後にstateをセットしようとする処理 → **指摘**
- 大きなオブジェクトをClosureで捕捉したまま解放しない → **指摘**
