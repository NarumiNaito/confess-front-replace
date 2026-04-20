---
name: 19-state-design
description: useState・useReducer・Context・Zustand・TanStack Queryの使い分けを実装・レビューするとき。derived state・バケツリレー・store設計を確認する
---

state 設計の良し悪しがコンポーネントの複雑さ・バグのしやすさ・パフォーマンスを大きく左右する。
「どこに・どんな形で・何を持つか」を意識して設計する。

## 関連する state はオブジェクトにまとめる（一緒に変わるものだけ）

別々の setState が走ると複数回レンダリングされる。一緒に変わるものはまとめて 1 回にする。

```tsx
// ❌ Bad — 3 回レンダリングされる
const [isLoading, setIsLoading] = useState(false);
const [data, setData] = useState(null);
const [error, setError] = useState(null);

const fetchData = async () => {
  setIsLoading(true);  // レンダリング 1
  setData(null);       // レンダリング 2
  setError(null);      // レンダリング 3
};

// ✅ Good — 1 回のレンダリング
type FetchState<T> = {
  isLoading: boolean;
  data: T | null;
  error: Error | null;
};

const [state, setState] = useState<FetchState<User>>({
  isLoading: false,
  data: null,
  error: null,
});

const fetchData = async () => {
  setState({ isLoading: true, data: null, error: null }); // 1 回だけ
};
```

## 関係ないものはまとめない

片方が変わるたびに両方再レンダリングされる。

```tsx
// ❌ Bad — modal が変わるだけで userName も再レンダリング
const [ui, setUi] = useState({
  isModalOpen: false,
  userName: '',        // フォームの状態 ← 関係ない
});

// ✅ Good — 一緒に変わるものだけまとめる
const [modal, setModal] = useState({ isOpen: false, targetId: null });
const [userName, setUserName] = useState('');

// 判断基準：「この値たちは常に一緒に変わるか？」
```

## derived state は state にしない

data から計算できる値を state に持つと二重管理になりバグの原因になる。

```tsx
// ❌ Bad — users から計算できるものを state に持つ
const [users, setUsers] = useState<User[]>([]);
const [count, setCount] = useState(0);          // users.length と同じ
const [admins, setAdmins] = useState<User[]>([]); // filter の結果と同じ

useEffect(() => {
  setCount(users.length);
  setAdmins(users.filter(u => u.role === 'admin'));
}, [users]);

// ✅ Good — render で計算する（重い場合は useMemo）
const [users, setUsers] = useState<User[]>([]);
const count = users.length;
const admins = useMemo(
  () => users.filter(u => u.role === 'admin'),
  [users]
);
```

## useState の初期値に重い処理は関数形式

関数形式にすることで初回レンダリングのみ実行される。

```tsx
// ❌ Bad — レンダリングのたびに実行される
const [state, setState] = useState(
  JSON.parse(localStorage.getItem('data') || '{}')
);

// ✅ Good — 初回のみ実行
const [state, setState] = useState(
  () => JSON.parse(localStorage.getItem('data') || '{}')
);

// 他の例
const [items, setItems] = useState(() => expensiveComputation(rawData));
```

## useReducer で状態遷移を明示する

ありえない状態の組み合わせ（`isLoading=true` かつ `error` あり）を型レベルで防ぐ。
複数の state が密接に関連するときは useReducer に切り替える。

```tsx
// ❌ Bad — 矛盾した状態が起きうる
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState<Error | null>(null);
const [data, setData] = useState<User | null>(null);
// isLoading=true かつ data あり、という矛盾が型レベルで防げない

// ✅ Good — Discriminated Union で状態遷移を定義
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: User }
  | { status: 'error'; error: Error };

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; data: User }
  | { type: 'FETCH_ERROR'; error: Error }
  | { type: 'RESET' };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'FETCH_START':   return { status: 'loading' };
    case 'FETCH_SUCCESS': return { status: 'success', data: action.data };
    case 'FETCH_ERROR':   return { status: 'error', error: action.error };
    case 'RESET':         return { status: 'idle' };
    default:              return state;
  }
};

const [state, dispatch] = useReducer(reducer, { status: 'idle' });

// 使う側
const fetchUser = async () => {
  dispatch({ type: 'FETCH_START' });
  try {
    const data = await api.getUser();
    dispatch({ type: 'FETCH_SUCCESS', data });
  } catch (error) {
    dispatch({ type: 'FETCH_ERROR', error: error as Error });
  }
};

// コンポーネントでの表示
if (state.status === 'loading') return <Spinner />;
if (state.status === 'error') return <p>{state.error.message}</p>;
if (state.status === 'success') return <p>{state.data.name}</p>;
```

## props のバケツリレーは 3 階層が限界

3 階層を超えたら Context か Zustand で直接取得する。

```tsx
// ❌ Bad — userを使いたいのは Avatar だけなのに全部通す
<Page user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <Avatar user={user} />  {/* ここで使いたいだけ */}
    </Sidebar>
  </Layout>
</Page>

// ✅ Good — Avatar の中で直接取得
const Avatar = () => {
  const { user } = useAuth(); // Context or Zustand から直接
  return <img src={user.avatarUrl} />;
};
```

## Context は責務・変化頻度ごとに分ける

1 つの Context に全部入れると、cart が変わるだけで user を使うコンポーネントも再レンダリングされる。

```tsx
// ❌ Bad
const AppContext = createContext({});
const Provider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  const [cart, setCart] = useState([]);
  // cart が変わるだけで全購読コンポーネントが再レンダリング
  return <AppContext.Provider value={{ user, theme, cart }}>{children}</AppContext.Provider>;
};

// ✅ Good — 責務ごとに分割
const UserContext = createContext<UserState>({} as UserState);
const ThemeContext = createContext<ThemeState>({} as ThemeState);
const CartContext = createContext<CartState>({} as CartState);

// ✅ 変化頻度でも分ける
// 低頻度（アプリ起動時・認証状態） → Context で十分
// 高頻度（フォーム入力・アニメーション） → Zustand or local state
// Context に高頻度の値を入れると毎キー入力で全購読コンポーネントが再レンダリング
```

## Zustand の store はスライスに分ける

1 つの store に全部入れると膨れ上がる。ドメインごとに分割する。

```tsx
// ❌ Bad
const useStore = create((set) => ({
  user: null,
  theme: 'light',
  cartItems: [],
  notifications: [],
  setUser: (user) => set({ user }),
  setTheme: (theme) => set({ theme }),
  addToCart: (item) => set(state => ({ cartItems: [...state.cartItems, item] })),
  // どんどん膨らむ...
}));

// ✅ Good — ドメインごとに分割
const useAuthStore = create<AuthStore>()((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));

const useCartStore = create<CartStore>()((set) => ({
  items: [],
  addItem: (item) => set(state => ({ items: [...state.items, item] })),
  removeItem: (id) => set(state => ({ items: state.items.filter(i => i.id !== id) })),
  clear: () => set({ items: [] }),
}));
```

## state の使い分けチートシート

```
UI 一時状態（モーダル開閉・入力中の値）
  → useState (local)

フォームの状態
  → react-hook-form

サーバーから取得したデータ
  → TanStack Query（キャッシュ・再取得・ローディング状態も管理してくれる）

本当にグローバルな状態（認証・テーマ・カート）
  → Zustand

コンポーネントツリーをまたぐが頻度が低い値（i18n・設定）
  → Context

レンダリングに影響しない値（タイマー ID・前回値・DOM 参照）
  → useRef
```
