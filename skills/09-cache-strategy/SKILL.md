---
name: 09-cache-strategy
description: useQuery・TanStack Query・SWR・useSWRを実装・レビューするとき。staleTime・revalidate・キャッシュ設計を確認する
---

## キャッシュ戦略チェックリスト

### staleTime設定の確認
- ユーザープロフィール等の変化が少ないデータ: staleTime長め（5分〜）
- リアルタイム性が必要なデータ: staleTime=0
- フォームの初期値: staleTimeを長めに（再fetchしない）

```ts
// 用途別staleTime
useQuery({ queryKey: ['user'], staleTime: 5 * 60 * 1000 }) // 5分
useQuery({ queryKey: ['notifications'], staleTime: 0 })     // 常に最新
useQuery({ queryKey: ['config'], staleTime: Infinity })     // 変化なし
```

### queryKey設計
- queryKeyにフィルター条件が含まれてるか
- Query Key Factoryパターンを使ってるか

```ts
// 良い例（Query Key Factory）
const todoKeys = {
  all: ['todos'] as const,
  lists: () => [...todoKeys.all, 'list'] as const,
  list: (filters: Filters) => [...todoKeys.lists(), filters] as const,
}
```

### SWR使用時のキャッシュ設計

TanStack Query の `staleTime` に相当するのが SWR の `dedupingInterval`。

```ts
// オプション対応表
// TanStack Query          SWR
// staleTime           →  dedupingInterval（同一keyの重複fetchを排除する時間）
// refetchOnWindowFocus → revalidateOnFocus
// gcTime              →  SWRはコンポーネントのアンマウントで自動GC

const { data } = useSWR('/api/user', fetcher, {
  revalidateOnFocus: false,      // フォーカス時の自動再取得を無効（デフォルトtrue）
  revalidateOnMount: true,       // マウント時に再取得
  revalidateOnReconnect: true,   // ネットワーク復帰時に再取得
  dedupingInterval: 5 * 60 * 1000, // 5分以内の同一リクエストをキャッシュから返す
  refreshInterval: 0,            // ポーリング（0=無効）
})

// グローバルデフォルト設定（_app.tsx や layout.tsx）
<SWRConfig value={{
  revalidateOnFocus: false,
  dedupingInterval: 60 * 1000,
  fetcher: (url: string) => apiClient.get(url).then(r => r.data),
}}>
  <App />
</SWRConfig>

// mutate でキャッシュを無効化（TanStack Query の invalidateQueries に相当）
import { useSWRConfig } from 'swr'
const { mutate } = useSWRConfig()
await updateUser(data)
mutate('/api/user') // キャッシュを無効化して再取得
```

### アンチパターン検出
- staleTimeを設定せずデフォルト（0）のまま → **指摘**（不要なfetchが多発）
- queryKeyに動的パラメータが含まれてない → **指摘**（キャッシュが混在）
- ミューテーション後にinvalidateQueriesしてない → **必ず指摘**
