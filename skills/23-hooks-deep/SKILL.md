---
name: 23-hooks-deep
description: useTransition・useDeferredValue・useImperativeHandle・useSyncExternalStore・useRefの高度な用途を実装・レビューするとき
---

基本的な useState / useEffect を超えた Hooks の深い理解。
「なぜそう動くか」まで理解することで予測可能なコードが書ける。

## useTransition — トリガー側でコントロールする

state の setter をラップして「低優先度の更新」としてマークする。
UI のインタラクティブ性を保ちながら重い計算を後回しにする。

```tsx
// ❌ Bad — 重いフィルタリングで UI が固まる（入力遅延が発生）
const handleSearch = (query: string) => {
  setQuery(query);
  setFilteredItems(heavyFilter(items, query)); // これが UI をブロック
};

// ✅ Good
const [isPending, startTransition] = useTransition();

const handleSearch = (query: string) => {
  setQuery(query); // 高優先度 → 即座に反映
  startTransition(() => {
    setFilteredItems(heavyFilter(items, query)); // 低優先度 → 余裕があるときに実行
  });
};

// isPending — 低優先度の更新がまだ完了していないかどうか
return (
  <div>
    <input value={query} onChange={e => handleSearch(e.target.value)} />
    {isPending ? <Spinner /> : null}
    <ul style={{ opacity: isPending ? 0.6 : 1 }}>
      {filteredItems.map(item => <li key={item.id}>{item.name}</li>)}
    </ul>
  </div>
);
```

## useDeferredValue — 受け取る側でコントロールする

`useTransition` との違い：setter にアクセスできないとき（サードパーティのコンポーネント）に有効。

```tsx
// useTransition との使い分け：
// - useTransition → 「更新をトリガーする側」（setter をラップできるとき）
// - useDeferredValue → 「受け取る側」（setter にアクセスできないとき）

const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);

// deferredQuery は query より「古い値」を持つ可能性がある
// → 重い処理には deferredQuery を渡すことで UI のブロックを防ぐ

return (
  <div>
    <input
      value={query}
      onChange={e => setQuery(e.target.value)} // 即座に反映
    />
    {/* 古い値が残っているときは半透明にしてフィードバック */}
    <div style={{ opacity: query !== deferredQuery ? 0.5 : 1, transition: 'opacity 0.2s' }}>
      {/* HeavyList は deferredQuery（遅延した値）で動くため UI をブロックしない */}
      <HeavyList query={deferredQuery} />
    </div>
  </div>
);

// memo と組み合わせることで再レンダリングを防ぐ
const HeavyList = memo(({ query }: { query: string }) => {
  const items = heavyFilter(allItems, query); // 重い計算
  return <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>;
});
// deferredQuery が変わらない限り HeavyList は再レンダリングされない
```

## useImperativeHandle — 親に公開する API を制御する

`forwardRef` だけだと DOM が全公開される。公開する API を明示的に絞る。

```tsx
// ❌ Bad — DOM の全メソッドが親から使えてしまう
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <input ref={ref} {...props} />
));
// 親から input.value = 'hack' なども可能になる

// ✅ Good — 公開する API だけを定義する
type InputHandle = {
  focus: () => void;
  clear: () => void;
  getValue: () => string;
};

const Input = forwardRef<InputHandle, InputProps>((props, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => {
      if (inputRef.current) {
        inputRef.current.value = '';
        inputRef.current.dispatchEvent(new Event('input', { bubbles: true }));
      }
    },
    getValue: () => inputRef.current?.value ?? '',
  }), []); // 依存配列（通常は空でOK）

  return <input ref={inputRef} {...props} />;
});
Input.displayName = 'Input';

// 親での使い方
const formRef = useRef<InputHandle>(null);

const handleReset = () => {
  formRef.current?.clear();
  formRef.current?.focus();
};

// 型安全：定義していないメソッドはコンパイルエラー
// formRef.current?.select() → ❌ Property 'select' does not exist on type 'InputHandle'
```

## useSyncExternalStore — 外部ストアを安全に購読する

`useEffect + useState` でブラウザ API を購読すると Concurrent Mode でのtearing（引き裂き）が起きる。

```tsx
// ❌ Bad — ハイドレーション不一致・tearing の可能性
const useWindowWidth = () => {
  const [width, setWidth] = useState(window.innerWidth); // SSR でクラッシュ
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  return width;
};

// ✅ Good — useSyncExternalStore を使う
const useWindowWidth = () => {
  return useSyncExternalStore(
    // 1. subscribe: イベント登録・解除（subscribe 関数）
    (callback) => {
      window.addEventListener('resize', callback);
      return () => window.removeEventListener('resize', callback);
    },
    // 2. getSnapshot: ブラウザでの現在値
    () => window.innerWidth,
    // 3. getServerSnapshot: SSR での値（省略可。省略すると hydration warning）
    () => 0
  );
};

// 独自ストアの購読にも使える
type Store<T> = {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => T;
};

const useStore = <T,>(store: Store<T>) =>
  useSyncExternalStore(store.subscribe, store.getSnapshot);

// localStorage を購読する例
const useLocalStorage = <T,>(key: string, initialValue: T) => {
  const subscribe = (callback: () => void) => {
    window.addEventListener('storage', callback);
    return () => window.removeEventListener('storage', callback);
  };

  const getSnapshot = (): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  };

  const getServerSnapshot = () => initialValue;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};
```

## useRef の用途を正しく理解する

```tsx
// useRef は2つの使い方がある

// 1. DOM アクセス
const inputRef = useRef<HTMLInputElement>(null);
const handleFocus = () => inputRef.current?.focus();

return <input ref={inputRef} />;

// 2. レンダリングに影響しない値の保持
// → setState と違い、値を変えても再レンダリングが起きない

// タイマー ID の保持
const timerRef = useRef<ReturnType<typeof setTimeout>>();
const handleStart = () => {
  timerRef.current = setTimeout(doSomething, 1000);
};
const handleStop = () => clearTimeout(timerRef.current);

// 前回の値の保持
const prevValueRef = useRef(value);
useEffect(() => {
  console.log('前回:', prevValueRef.current, '今回:', value);
  prevValueRef.current = value;
});

// 初回レンダリングかどうかの判定
const isFirstRender = useRef(true);
useEffect(() => {
  if (isFirstRender.current) {
    isFirstRender.current = false;
    return;
  }
  // 初回以外の処理
}, [dependency]);

// ❌ Bad — レンダリングに使いたい値を ref に入れる
const countRef = useRef(0);
countRef.current += 1; // 画面が更新されない → useState を使うべき

// ❌ Bad — JSX で ref.current を直接読む（レンダリング時に最新値が保証されない）
return <div>{countRef.current}</div>; // → useState にすべき
```

## useCallback と useMemo の正しい使い分け

```tsx
// useCallback — 関数の参照を安定させる
// 使うべき場面：memo したコンポーネントに callback を props で渡すとき

const ParentComponent = () => {
  // ❌ Bad — 毎レンダリングで新しい関数 → MemoizedChild が毎回再レンダリング
  const handleClick = () => doSomething();

  // ✅ Good — 参照が安定 → MemoizedChild は再レンダリングされない
  const handleClick = useCallback(() => doSomething(), []);

  return <MemoizedChild onClick={handleClick} />;
};

const MemoizedChild = memo(({ onClick }) => <button onClick={onClick}>Click</button>);

// useMemo — 重い計算結果をキャッシュする
const Component = ({ items, filter }) => {
  // ❌ Bad — レンダリングのたびに重い計算が走る
  const filteredItems = items.filter(item => item.category === filter)
    .sort((a, b) => a.price - b.price);

  // ✅ Good — items か filter が変わったときだけ再計算
  const filteredItems = useMemo(
    () => items
      .filter(item => item.category === filter)
      .sort((a, b) => a.price - b.price),
    [items, filter]
  );

  return <ItemList items={filteredItems} />;
};

// ❌ これは意味がない（軽い計算はメモ化のオーバーヘッドの方が大きい）
const doubled = useMemo(() => count * 2, [count]);
const fullName = useMemo(() => `${firstName} ${lastName}`, [firstName, lastName]);
```

## カスタムフックで副作用をカプセル化する

ロジックをコンポーネントから分離してテスト・再利用しやすくする。

```tsx
// ❌ Bad — コンポーネント内にロジックが散らばる
const ProfilePage = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    fetchUser(userId)
      .then(setUser)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [userId]);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage />;
  return <Profile user={user} />;
};

// ✅ Good — カスタムフックに切り出す（TanStack Query を使えばさらにシンプル）
const useUser = (userId: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  });
};

const ProfilePage = ({ userId }) => {
  const { data: user, isLoading, error } = useUser(userId);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage />;
  return <Profile user={user} />;
};
```
