---
name: 01-optimistic-ui
description: useMutation・onMutate・楽観的更新を実装・レビューするとき。ロールバック設計・UIの先行更新・エラー時の巻き戻しパターンを確認する
---

## 楽観的更新チェックリスト

### 必須確認
- `onMutate` でスナップショットを保存してるか
- `onError` でスナップショットから確実にロールバックしてるか
- `onSettled` で `invalidateQueries` を呼んでサーバーと同期してるか
- ロールバック時にUIがちらつかないか（トランジションを考慮）

### アンチパターン検出
- ロールバック処理が `onError` にない → **必ず指摘**
- スナップショットを保存せずに楽観的更新してる → **必ず指摘**
- 楽観的更新後にrefetchしてない → **指摘**

### 実装テンプレート確認
```ts
const mutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    await queryClient.cancelQueries({ queryKey: ['todos'] })
    const snapshot = queryClient.getQueryData(['todos']) // スナップショット必須
    queryClient.setQueryData(['todos'], (old) => [...old, newTodo])
    return { snapshot } // contextで返す
  },
  onError: (err, newTodo, context) => {
    queryClient.setQueryData(['todos'], context.snapshot) // ロールバック必須
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ['todos'] }) // 同期必須
  },
})
```
