---
name: 20-performance
description: memo・useMemo・useCallback・再レンダリング・リスト描画・コード分割を実装・レビューするとき。計測ファーストで不要な最適化を防ぐ
---

パフォーマンス最適化の鉄則：**まず計測、最適化は後**。
勘で memo を貼っても効果がないどころかオーバーヘッドになる。
DevTools で問題箇所を特定してから対処する。

## 計測ファースト

### React DevTools Profiler の使い方

```
1. Chrome 拡張「React Developer Tools」をインストール
2. DevTools → Profiler タブを開く
3. ⚫ Record → 操作 → ⏹ Stop
4. 見るべきポイント：
   - 黄色 / オレンジのコンポーネント → レンダリングコストが高い
   - "Why did this render?" → どの props/state が変わったか
   - Ranked chart → レンダリング時間でソートして問題箇所を特定
```

```tsx
// Profiler API でコードから計測する
import { Profiler } from 'react';

const onRender = (
  id: string,             // コンポーネント名
  phase: 'mount' | 'update',
  actualDuration: number, // レンダリングにかかった時間(ms)
  baseDuration: number,   // メモ化なしの推定時間
) => {
  if (actualDuration > 16) { // 16ms = 60fps の閾値
    console.warn(`⚠️ ${id} が遅い: ${actualDuration.toFixed(2)}ms`);
  }
};

const Page = () => (
  <Profiler id="Dashboard" onRender={onRender}>
    <Dashboard />
  </Profiler>
);
```

### why-did-you-render の設定

不要な再レンダリングを自動検知するライブラリ。

```tsx
// npm install @welldone-software/why-did-you-render
// wdyr.ts（開発環境のみ・エントリポイントの先頭でインポート）
import React from 'react';
if (process.env.NODE_ENV === 'development') {
  const whyDidYouRender = require('@welldone-software/why-did-you-render');
  whyDidYouRender(React, {
    trackAllPureComponents: true, // memo したコンポーネントを全トラッキング
    logOnDifferentValues: true,   // どの値が変わったか表示
  });
}

// 特定コンポーネントだけトラッキング
const HeavyComponent = ({ data }) => <div>{data.name}</div>;
HeavyComponent.whyDidYouRender = true;

// コンソール出力例：
// HeavyComponent re-rendered because of props changes:
// { data: { prev: {...}, next: {...} } }
// ← 参照が変わっているが値は同じ → useMemo/useCallback が必要
```

---

## 再レンダリング削減

### 定数・関数はコンポーネントの外に出す

コンポーネント内の定数・関数はレンダリングのたびに再生成される。

```tsx
// ❌ Bad
const Component = () => {
  const OPTIONS = ['Apple', 'Banana', 'Cherry']; // 毎回再生成
  const validate = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); // 毎回再生成
  return <Select options={OPTIONS} />;
};

// ✅ Good
const OPTIONS = ['Apple', 'Banana', 'Cherry'] as const;
const validate = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const Component = () => <Select options={OPTIONS} />;
```

### state を下に押し下げる

state をコンポーネントに閉じ込めて影響範囲を最小化する。

```tsx
// ❌ Bad — input の変化で Page 全体が再レンダリング
const Page = () => {
  const [query, setQuery] = useState('');
  return (
    <div>
      <HeavyComponent />  {/* query と無関係なのに毎回再レンダリング */}
      <input value={query} onChange={e => setQuery(e.target.value)} />
    </div>
  );
};

// ✅ Good — input をコンポーネントに切り出す
const SearchInput = () => {
  const [query, setQuery] = useState(''); // ここに閉じ込める
  return <input value={query} onChange={e => setQuery(e.target.value)} />;
};

const Page = () => (
  <div>
    <HeavyComponent />  {/* 再レンダリングされない */}
    <SearchInput />
  </div>
);
```

### children パターンで再レンダリングを防ぐ（memo より簡単）

children として渡されたコンポーネントは親の state が変わっても再レンダリングされない。

```tsx
// ❌ Bad — count が変わるたびに HeavyChild も再レンダリング
const Parent = () => {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>{count}</button>
      <HeavyChild />  {/* 毎回再レンダリング */}
    </div>
  );
};

// ✅ Good — HeavyChild は再レンダリングされない
const Counter = ({ children }: { children: ReactNode }) => {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>{count}</button>
      {children}  {/* 親の state が変わっても再レンダリングされない */}
    </div>
  );
};

const Page = () => (
  <Counter>
    <HeavyChild />
  </Counter>
);
```

### メモ化は計測してから・必要な場面だけ

無条件に memo を貼ると比較コストが余計にかかる。

```tsx
// ❌ Bad — 何でも memo（不要なオーバーヘッド）
const SimpleText = memo(({ text }: { text: string }) => <p>{text}</p>);

// ✅ memo — 重いコンポーネントかつ親が頻繁に再レンダリングされるとき
const ExpensiveList = memo(({ items }: { items: Item[] }) => (
  <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>
));

// ✅ useCallback — 子コンポーネントに props で渡す callback
// （memo したコンポーネントに渡さないと効果がない）
const handleSubmit = useCallback(() => {
  onSubmit(formData);
}, [formData, onSubmit]);

// ✅ useMemo — O(n log n) 以上の重い計算
const sortedItems = useMemo(
  () => [...items].sort((a, b) => a.price - b.price),
  [items]
);

// ❌ これは意味がない（プリミティブの計算は速い）
const doubled = useMemo(() => count * 2, [count]);
```

---

## React 18 の新機能

### 自動バッチング

React 18 からはどこでも自動的にバッチされる（1 回のレンダリングにまとめられる）。

```tsx
// React 17 以前 — イベントハンドラ外はバッチされなかった
setTimeout(() => {
  setCount(c => c + 1); // レンダリング 1 回目
  setFlag(f => !f);     // レンダリング 2 回目
}, 1000);

// ✅ React 18 — 自動バッチ → 1 回のレンダリング（何もしなくてOK）

// バッチを意図的に解除したいとき
import { flushSync } from 'react-dom';
flushSync(() => setCount(c => c + 1)); // ここで即レンダリング
flushSync(() => setFlag(f => !f));     // ここで即レンダリング
```

### useTransition — 重い更新をノンブロッキングにする

「更新をトリガーする側」でコントロールする。

```tsx
// ❌ Bad — 重いフィルタリングで UI が固まる
const handleSearch = (query: string) => {
  setQuery(query);
  setFilteredItems(heavyFilter(items, query)); // UI をブロック
};

// ✅ Good — 入力は即座に、重い処理は後回し
const [isPending, startTransition] = useTransition();

const handleSearch = (query: string) => {
  setQuery(query); // 高優先度（即座に更新）
  startTransition(() => {
    setFilteredItems(heavyFilter(items, query)); // 低優先度（後回し）
  });
};

return (
  <div>
    <input value={query} onChange={e => handleSearch(e.target.value)} />
    {isPending && <Spinner />}
    <ItemList items={filteredItems} />
  </div>
);
```

### useDeferredValue — 受け取る側でコントロールする

setter にアクセスできないサードパーティのコンポーネントに有効。

```tsx
// useTransition との違い：
// - useTransition → setter をラップする（トリガー側）
// - useDeferredValue → 値をラップする（受け取り側）

const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);

return (
  <div>
    <input value={query} onChange={e => setQuery(e.target.value)} />
    {/* 古い値が残っているときは半透明にしてフィードバック */}
    <div style={{ opacity: query !== deferredQuery ? 0.5 : 1 }}>
      <HeavyList query={deferredQuery} /> {/* 遅延した値で動く */}
    </div>
  </div>
);
```

---

## 大規模データの最適化

### 長いリストは仮想化する（react-window）

表示領域の分だけ DOM に描画する。10000 件でも 60fps を維持できる。

```tsx
// ❌ Bad — 10000 件全部 DOM に描画
const List = ({ items }) => (
  <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>
);

// ✅ Good（npm install react-window）
import { FixedSizeList } from 'react-window';

const List = ({ items }: { items: Item[] }) => (
  <FixedSizeList
    height={600}
    itemCount={items.length}
    itemSize={48}
    width="100%"
  >
    {({ index, style }) => (
      <div style={style} key={items[index].id}>
        {items[index].name}
      </div>
    )}
  </FixedSizeList>
);

// 可変高さの場合は VariableSizeList を使う
```

### コード分割でバンドルサイズを削減する

```tsx
// ❌ Bad — 全コンポーネントを最初から読み込む
import { HeavyChart } from './HeavyChart';
import { AdminPanel } from './AdminPanel';

// ✅ Good — 必要になったときに読み込む（lazy + Suspense）
import { lazy, Suspense } from 'react';

const HeavyChart = lazy(() => import('./HeavyChart'));
const AdminPanel = lazy(() => import('./AdminPanel'));

const Dashboard = () => (
  <Suspense fallback={<ChartSkeleton />}>
    <HeavyChart />
  </Suspense>
);

// ルートレベルでのコード分割（Next.js の場合は自動）
const AdminPage = lazy(() => import('@/pages/AdminPage'));

// 条件付き読み込み
const handleOpenAdmin = async () => {
  const { AdminPanel } = await import('./AdminPanel');
  // ...
};
```

---

## 再レンダリング削減チェックリスト

```
□ React DevTools Profiler で計測した（勘で最適化しない）
□ why-did-you-render で不要な再レンダリングを検知した
□ state を最小スコープに押し下げた
□ children パターンで再レンダリングを防いだ
□ Object/Array を依存配列に入れていない（無限ループの原因）
□ Context を責務ごとに分割した
□ useTransition / useDeferredValue で重い処理を後回しにした
□ 長いリストを react-window で仮想化した
□ 不要なコードを lazy() でコード分割した
□ 不要な memo / useMemo / useCallback を貼っていない
```
