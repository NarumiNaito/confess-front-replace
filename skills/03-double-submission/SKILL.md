---
name: 03-double-submission
description: フォーム送信・ボタンクリック・useMutationを実装・レビューするとき。二重送信防止・disabled制御・isSubmittingの扱いを確認する
---

## 二重送信防止チェックリスト

### 必須確認
- 送信中はボタンが `disabled` になってるか
- `isPending` / `isLoading` を使ってUI制御してるか
- ネットワーク遅延時に連打しても1回しか送信されないか

### 確認パターン
```tsx
// 良い例
const { mutate, isPending } = useMutation({ mutationFn: submitForm })
<button disabled={isPending} onClick={() => mutate(data)}>
  {isPending ? '送信中...' : '送信'}
</button>

// 悪い例
const [loading, setLoading] = useState(false) // 手動管理は漏れやすい
// setLoading(false) がエラー時に呼ばれないケース → 指摘
```

### アンチパターン検出
- `disabled` 制御なしの送信ボタン → **必ず指摘**
- `try/finally` なしの手動loading管理 → **指摘**
- フォームのsubmitイベントで `e.preventDefault()` 漏れ → **指摘**
- APIキー等が重複リクエストで競合するケース → **指摘**
