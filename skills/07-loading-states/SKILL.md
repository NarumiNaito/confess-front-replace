---
name: 07-loading-states
description: データ取得・非同期処理・SWR・useSWRのUIを実装・レビューするとき。Skeleton・Spinner・エラー・空状態の3状態を網羅しているか確認する
---

## ローディング状態チェックリスト

### 状態の種類を確認
- 初回ロード（skeleton UI）
- 追加読み込み（スクロール等）
- ミューテーション中（ボタン無効化）
- バックグラウンドrefetch（目立たない表示）

### TanStack Query使用時
```ts
const { data, isLoading, isFetching, isPending } = useQuery(...)
// isLoading: 初回でデータなし
// isFetching: バックグラウンドも含む全fetch中
// isPending: キャッシュなし状態
```

### SWR使用時

```ts
const { data, error, isLoading, isValidating } = useSWR('/api/user', fetcher)
// isLoading    ≒ TanStack Query の isLoading（初回取得中・データなし）
// isValidating ≒ TanStack Query の isFetching（バックグラウンド再取得含む）

// 使い分け
if (isLoading) return <Skeleton />           // 初回のみスケルトン
if (error) return <ErrorMessage />
if (!data) return <EmptyState />
return <UserCard data={data} />

// バックグラウンド再取得中はスピナーを小さく表示（レイアウトシフトしない）
{isValidating && !isLoading && <SmallSpinner />}
```

### アンチパターン検出
- skeleton UIなしで真っ白になる → **指摘**
- ローディング中にレイアウトシフトが発生 → **指摘**
- 全状態を `isLoading` 1つで管理（isFetchingを使ってない）→ **指摘**
- Suspenseを使わずに各コンポーネントでisLoadingを個別チェック → **指摘**
