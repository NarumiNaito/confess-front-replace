---
name: 12-pagination
description: useInfiniteQuery・useSWRInfinite・ページネーション・無限スクロールを実装・レビューするとき。UX・パフォーマンス・ページ状態のURL反映を確認する
---

## ページネーションチェックリスト

### useInfiniteQuery確認
- `getNextPageParam` が正しく設定されてるか
- `fetchNextPage` のトリガーが適切か（IntersectionObserver等）
- ページ数・件数が正しく計算されてるか

```ts
const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ['items'],
  queryFn: ({ pageParam = 1 }) => fetchItems(pageParam),
  getNextPageParam: (lastPage, pages) => lastPage.hasMore ? pages.length + 1 : undefined,
})

// データのフラット化
const items = data?.pages.flatMap(page => page.items) ?? []
```

### ページネーション（オフセット）確認
- URLにページ番号が反映されてるか（URL SSoTと連携）
- ページ移動時にスクロールトップに戻るか

### useSWRInfinite（SWR版無限スクロール）

```ts
import useSWRInfinite from 'swr/infinite'

type PageData = { items: Item[]; hasMore: boolean }

// getKey: ページインデックスと前ページのデータからSWRのkeyを返す
const getKey = (pageIndex: number, previousPageData: PageData | null) => {
  if (previousPageData && !previousPageData.hasMore) return null // 終端
  return `/api/items?page=${pageIndex + 1}`
}

const { data, size, setSize, isValidating } = useSWRInfinite<PageData>(getKey, fetcher)

const items = data ? data.flatMap(page => page.items) : []
const isLoadingMore = isValidating && data && data.length === size
const hasMore = data ? data[data.length - 1]?.hasMore : true

// 次のページを読み込む
const loadMore = () => setSize(size + 1)

// TanStack Query との対応
// useInfiniteQuery.fetchNextPage  → setSize(size + 1)
// useInfiniteQuery.hasNextPage    → hasMore
// useInfiniteQuery.isFetchingNextPage → isLoadingMore
```

### アンチパターン検出
- `pages.flatMap` せずに `data?.pages[0]` だけ見てる → **指摘**
- hasNextPageのチェックなしで `fetchNextPage` を呼ぶ → **指摘**
- ページ番号がURLに反映されない → **指摘**
