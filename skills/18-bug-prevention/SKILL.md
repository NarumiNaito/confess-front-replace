---
name: 18-bug-prevention
description: useEffect・useCallback・useState・非同期処理を含むコードを実装・レビューするとき。Stale Closure・依存配列・クリーンアップのバグを検出する
---

実務で頻出するバグパターンと回避策。
知らないと必ずハマる。一度理解すれば二度と同じバグを出さなくなる。

## Nullish Coalescing で安全なフォールバック

`||` は 0 や false も弾いてしまう。`??` は null/undefined だけを弾く。

```tsx
// ❌ Bad — 0 が消える
const count = data.count || 0 // count=0 でも 0 を返す（意図通り）だが...
const name = user.name || 'Anonymous' // name='' でも 'Anonymous' になる

// ✅ Good
const count = data.count ?? 0 // null/undefined のときだけ 0
const name = user.name ?? 'Anonymous' // null/undefined のときだけ 'Anonymous'
```

## Optional chaining を使う

```tsx
// ❌ Bad
const city = user && user.address && user.address.city

// ✅ Good
const city = user?.address?.city ?? '未設定'
```

## Stale Closure に注意する

useEffect 内の関数はクロージャで古い値を掴み続ける。
関数形式の setState で常に最新値を使う。

```tsx
// ❌ Bad — count が常に 0 を掴み続ける（無限ループのように見えて常に1になる）
const [count, setCount] = useState(0)
useEffect(() => {
  const t = setInterval(() => {
    setCount(count + 1) // count は 0 のまま → 常に 0+1=1
  }, 1000)
  return () => clearInterval(t)
}, []) // 依存配列が空のため最初の値しか参照できない

// ✅ Good — 関数形式で常に最新値を使う
useEffect(() => {
  const t = setInterval(() => setCount((prev) => prev + 1), 1000)
  return () => clearInterval(t)
}, [])
```

## Object / Array を依存配列に入れない → 無限ループ

オブジェクトはレンダリングのたびに新しい参照が生成される。
プリミティブ値を依存配列に入れる。

```tsx
// ❌ Bad — options は毎レンダリングで新参照 → useEffect が毎回実行される
const options = { limit: 10, offset: 0 }
useEffect(() => {
  fetchData(options)
}, [options]) // 無限ループ

// ✅ Good — プリミティブを依存配列に
const limit = 10
const offset = 0
useEffect(() => {
  fetchData({ limit, offset })
}, [limit, offset])

// オブジェクトを渡さないといけない場合は useMemo で参照を安定させる
const options = useMemo(() => ({ limit: 10, offset: 0 }), [])
useEffect(() => {
  fetchData(options)
}, [options])
```

## useEffect のクリーンアップを必ず書く

アンマウント後もタイマーやイベントが動き続けるとメモリリーク・イベント重複が起きる。

```tsx
// ❌ Bad
useEffect(() => {
  const t = setInterval(fetchData, 5000)
  window.addEventListener('resize', handleResize)
  const sub = store.subscribe(handleChange)
}, [])

// ✅ Good — クリーンアップ関数を必ず返す
useEffect(() => {
  const t = setInterval(fetchData, 5000)
  window.addEventListener('resize', handleResize)
  const sub = store.subscribe(handleChange)

  return () => {
    clearInterval(t)
    window.removeEventListener('resize', handleResize)
    sub.unsubscribe()
  }
}, [])
```

## 非同期は AbortController でキャンセルする

アンマウント後に setState が走るとメモリリークや警告が出る。

```tsx
// ❌ Bad
useEffect(() => {
  fetchUser(id).then((user) => setUser(user)) // アンマウント後も実行される可能性
}, [id])

// ✅ Good
useEffect(() => {
  const ctrl = new AbortController()

  fetchUser(id, { signal: ctrl.signal })
    .then((user) => setUser(user))
    .catch((err) => {
      if (err.name === 'AbortError') return // キャンセルは無視
      setError(err)
    })

  return () => ctrl.abort()
}, [id])
```

## レースコンディションを防ぐ

古いリクエストが後から返ってきても表示に反映しない。

```tsx
// ❌ Bad — query='a' のリクエストが query='ab' より後に返ると 'a' の結果が表示される
useEffect(() => {
  fetchData(query).then((result) => setData(result))
}, [query])

// ✅ Good — 最新のリクエスト以外は無視する
useEffect(() => {
  let isLatest = true

  fetchData(query).then((result) => {
    if (isLatest) setData(result)
  })

  return () => {
    isLatest = false
  }
}, [query])

// TanStack Query を使えばこれらを自動で解決してくれる
const { data } = useQuery({ queryKey: ['data', query], queryFn: () => fetchData(query) })
```

## async/await で統一する

then チェーンは処理が増えるとネストが深くなり変数スコープが分断される。

```tsx
// ❌ Bad — スコープが分断され user を後続で使えない
api
  .postUser(form)
  .then((user) => {
    setUser(user)
    return api.postNotification(user.id)
  })
  .then((notification) => setNotification(notification))
  .catch((err) => setError(err))

// ✅ Good — 上から下に読める、スコープが共有される
const handleSubmit = async () => {
  try {
    const user = await api.postUser(form)
    setUser(user)
    const notification = await api.postNotification(user.id)
    setNotification(notification)
  } catch (err) {
    setError(err)
  } finally {
    setLoading(false)
  }
}
```

## 配列 state は immutable に更新する

直接変更は React が変化を検知できない。常に新しい配列を返す。

```tsx
// ❌ Bad
const handleAdd = () => {
  items.push(newItem) // 直接変更
  setItems(items) // 同じ参照なので React は変化に気づかない
}

// ✅ Good
const handleAdd = () => setItems((prev) => [...prev, newItem])
const handleRemove = (id: string) => setItems((prev) => prev.filter((item) => item.id !== id))
const handleUpdate = (id: string, data: Partial<Item>) =>
  setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...data } : item)))
```

## Promises は並列化できるものはまとめる

直列だと合計時間が積み重なる。

```tsx
// ❌ Bad — 直列で合計 2 秒
const user = await api.getUser(id) // 1 秒
const posts = await api.getPosts(id) // 1 秒 → 合計 2 秒

// ✅ Good — 並列で 1 秒
const [user, posts] = await Promise.all([api.getUser(id), api.getPosts(id)])

// 片方が失敗しても続けたい場合
const [userResult, postsResult] = await Promise.allSettled([api.getUser(id), api.getPosts(id)])
```

## key に index や Math.random を使わない

index は並び替え・フィルタで壊れる。Math.random は毎回再マウントを引き起こす。

```tsx
// ❌ Bad
{
  items.map((item, i) => <Card key={i} />)
}
{
  items.map((item) => <Card key={Math.random()} />)
}

// ✅ Good — 安定したユニーク ID
{
  items.map((item) => <Card key={item.id} />)
}

// ID がない場合は生成して持たせる（レンダリング時に生成しない）
import { nanoid } from 'nanoid'
const [items] = useState(() => rawItems.map((item) => ({ ...item, id: nanoid() })))
```

## state の更新は関数形式（前の値に依存するとき）

前の値に依存する更新は関数形式で書かないと古い state を参照する可能性がある。

```tsx
// ❌ Bad
setCount(count + 1) // 古い count を参照する可能性
setItems([...items, newItem]) // 同上

// ✅ Good
setCount((prev) => prev + 1)
setItems((prev) => [...prev, newItem])
```

## useLayoutEffect と useEffect を正しく使い分ける

```tsx
// useEffect — 描画後に非同期で実行（ほとんどのケース）
useEffect(() => {
  document.title = `${count}件の通知`
}, [count])

// useLayoutEffect — DOM 描画前に同期で実行
// → DOM を読み取って即座に変更したいとき（ちらつき防止）
useLayoutEffect(() => {
  const height = elementRef.current?.getBoundingClientRect().height ?? 0
  setHeight(height) // 描画前に確定させる
}, [])

// ❌ Bad — 重い処理を useLayoutEffect に入れると描画がブロックされる
useLayoutEffect(() => {
  heavyCalculation() // 画面が固まる → useEffect を使う
}, [])
```
