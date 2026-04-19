---
name: 06-compensating-tx
description: 注文・決済・登録など複数ステップの処理フローを実装・レビューするとき。途中失敗時の補償処理・ロールバック設計を確認する
---

## 補償トランザクションチェックリスト

### 確認ポイント
- ステップA成功→ステップB失敗時にAをロールバックする処理があるか
- ユーザーへの通知（「処理が途中で止まりました、XXを取り消しました」）があるか
- 補償処理自体が失敗した場合のフォールバックがあるか

### パターン確認
```ts
async function multiStepProcess() {
  const result = await stepA()
  try {
    await stepB(result)
  } catch (error) {
    // stepBが失敗したらstepAをロールバック
    await compensateA(result) // これがないと指摘
    throw error
  }
}
```

### アンチパターン検出
- 複数ステップ処理でロールバック処理が一切ない → **指摘**
- 補償処理のエラーを無視してる → **指摘**
