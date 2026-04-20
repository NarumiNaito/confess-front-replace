---
name: 02-url-ssot
description: 検索・フィルター・ページネーションの状態管理を実装・レビューするとき。useSearchParams・URLクエリへの反映漏れを検出する
---

## URL SSoTチェックリスト

### 必須確認
- 検索条件・フィルターはURLクエリに反映されてるか
- ページネーション状態はURLで管理されてるか
- URLを直接貼っても同じ状態が再現されるか
- ブラウザの戻る・進むが正しく機能するか

### useSearchParams使用箇所の確認
```ts
// 良い例
const [searchParams, setSearchParams] = useSearchParams()
const page = Number(searchParams.get('page') ?? 1)
const query = searchParams.get('q') ?? ''

// 悪い例（useState でフィルター管理）
const [page, setPage] = useState(1) // URLに反映されない → 指摘
```

### アンチパターン検出
- フィルター・検索・ページをuseStateだけで管理 → **必ず指摘**
- URLが変わっても画面が更新されない → **必ず指摘**
- モーダルのopen状態をURLで管理してない（共有が必要な場合）→ 指摘
