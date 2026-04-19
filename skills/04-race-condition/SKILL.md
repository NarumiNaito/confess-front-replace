---
name: 04-race-condition
description: useEffect内でfetch・非同期処理・SWR・useSWRを実装・レビューするとき。古いレスポンスで上書きされるレースコンディションを検出・修正する
---

## レースコンディションチェックリスト

### 危険パターン検出
- `useEffect` 内でfetchして結果をstateにセットしてる → **要確認**
- 検索インクリメンタルで前のリクエスト結果が後から返るケース
- `AbortController` でリクエストをキャンセルしてるか

### useEffectでのfetch（危険）
```ts
// 悪い例 - レースコンディション発生
useEffect(() => {
  fetch(`/api/search?q=${query}`).then(r => r.json()).then(setResults)
}, [query])

// 良い例 - AbortControllerでキャンセル
useEffect(() => {
  const controller = new AbortController()
  fetch(`/api/search?q=${query}`, { signal: controller.signal })
    .then(r => r.json())
    .then(setResults)
    .catch(e => { if (e.name !== 'AbortError') throw e })
  return () => controller.abort() // クリーンアップ必須
}, [query])
```

### TanStack Query使用時
- TanStack Queryを使ってればほぼ自動回避 → 確認のみ
- `staleTime` が短すぎて不要なfetchが多発してないか確認

### SWR使用時
- SWR v2 は AbortController を自動で処理するため基本的に自動回避
- axios fetcher を使う場合は `signal` を渡しているか確認

```ts
// SWR v2 — signal が自動で渡されるので abort は自動
const fetcher = (url: string) => fetch(url).then(r => r.json())
const { data } = useSWR(`/api/search?q=${query}`, fetcher)

// axios fetcher の場合は signal を明示的に受け取る
const fetcher = (url: string, { arg: signal }: { arg?: AbortSignal } = {}) =>
  axios.get(url, { signal }).then(r => r.data)
```

### アンチパターン検出
- useEffect内のfetchにcleanup関数がない → **必ず指摘**
- 古いレスポンスのチェックがない（リクエストID照合なし）→ **指摘**
