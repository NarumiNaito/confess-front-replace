---
name: 22-component-design
description: Reactコンポーネントを設計・実装・レビューするとき。Presentational/Container分離・Compound Components・forwardRef・Portal・150行ルールを確認する
---

コンポーネント設計の目標は「小さく・純粋で・テストしやすい」こと。
責務を分離することで再利用性・テスタビリティ・可読性が上がる。

## 表示ロジックとビジネスロジックを分ける

コンポーネントは表示に集中させる。計算ロジックは utils / hooks に切り出す。

```tsx
// ❌ Bad — コンポーネントに計算ロジックが混在
const OrderSummary = ({ items }) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.floor(subtotal * 0.1);
  const shipping = subtotal >= 5000 ? 0 : 500;
  const total = subtotal + tax + shipping;
  return (
    <div>
      <p>小計: {subtotal}円</p>
      <p>消費税: {tax}円</p>
      <p>送料: {shipping}円</p>
      <p>合計: {total}円</p>
    </div>
  );
};

// ✅ Good — ロジックを lib に切り出す
// lib/order.ts
export const calcOrderTotal = (items: OrderItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.floor(subtotal * 0.1);
  const shipping = subtotal >= 5000 ? 0 : 500;
  return { subtotal, tax, shipping, total: subtotal + tax + shipping };
};

// コンポーネントは表示だけ・テストも簡単
const OrderSummary = ({ items }: { items: OrderItem[] }) => {
  const { subtotal, tax, shipping, total } = calcOrderTotal(items);
  return (
    <div>
      <p>小計: {subtotal}円</p>
      <p>消費税: {tax}円</p>
      <p>送料: {shipping}円</p>
      <p>合計: {total}円</p>
    </div>
  );
};
```

## Presentational / Container パターン

```tsx
// Presentational — 表示だけ・props を受け取るだけ・純粋
// → Storybook でテストしやすい・どこでも再利用できる
const UserCard = ({ name, avatarUrl, isFollowing, onFollow }: UserCardProps) => (
  <div className="user-card">
    <img src={avatarUrl} alt={name} />
    <span>{name}</span>
    <button onClick={onFollow}>
      {isFollowing ? 'フォロー中' : 'フォロー'}
    </button>
  </div>
);

// Container — データ取得・ロジックだけ
// → ビジネスロジックをテストしやすい
const UserCardContainer = ({ userId }: { userId: string }) => {
  const { data: user } = useUser(userId);
  const { mutate: follow, isPending } = useFollowUser();

  if (!user) return <UserCardSkeleton />;

  return (
    <UserCard
      name={user.name}
      avatarUrl={user.avatarUrl}
      isFollowing={user.isFollowing}
      onFollow={() => follow(userId)}
    />
  );
};
```

## Compound Components パターン

props が爆発するコンポーネントを宣言的な API に変える。

```tsx
// ❌ Bad — props が爆発して使いにくい
<Select
  options={options}
  selectedOption={selected}
  onSelect={handleSelect}
  renderOption={renderOption}
  renderHeader={renderHeader}
  isDisabled={isDisabled}
  placeholder="選択してください"
  emptyMessage="データがありません"
/>

// ✅ Good — 宣言的で柔軟な API
<Select value={selected} onChange={handleSelect}>
  <Select.Trigger>{selected?.label ?? '選択してください'}</Select.Trigger>
  <Select.Options>
    {options.map(opt => (
      <Select.Option key={opt.value} value={opt.value} disabled={opt.disabled}>
        {opt.label}
      </Select.Option>
    ))}
  </Select.Options>
</Select>

// 実装例
const SelectContext = createContext<SelectContextValue>({} as SelectContextValue);

const Select = ({ value, onChange, children }) => (
  <SelectContext.Provider value={{ value, onChange }}>
    <div className="select">{children}</div>
  </SelectContext.Provider>
);

Select.Trigger = ({ children }) => {
  const { value } = useContext(SelectContext);
  return <button className="select-trigger">{children}</button>;
};

Select.Options = ({ children }) => (
  <ul className="select-options">{children}</ul>
);

Select.Option = ({ value, children, disabled }) => {
  const { onChange } = useContext(SelectContext);
  return (
    <li onClick={() => !disabled && onChange(value)} aria-disabled={disabled}>
      {children}
    </li>
  );
};
```

## forwardRef で DOM を親に公開する

```tsx
// ❌ Bad — ref が子コンポーネントに届かない
const Input = (props) => <input {...props} />;
// 親で ref={inputRef} してもinputRef は null のまま

// ✅ Good — forwardRef を使う
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, ...props }, ref) => (
    <div>
      <label>{label}</label>
      <input ref={ref} {...props} />
      {error && <p className="error">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input'; // DevTools での表示名

// useImperativeHandle で公開 API を絞る
type InputHandle = {
  focus: () => void;
  clear: () => void;
};

const ControlledInput = forwardRef<InputHandle, InputProps>((props, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => { if (inputRef.current) inputRef.current.value = ''; },
  }));

  return <input ref={inputRef} {...props} />;
});

// 親での使い方
const formRef = useRef<InputHandle>(null);
formRef.current?.focus();
formRef.current?.clear();
// formRef.current?.select() → 型エラー（公開していない）
```

## Portal でモーダルを body に描画する

親の z-index / overflow に影響されなくなる。

```tsx
// ❌ Bad — 親のスタッキングコンテキストに閉じ込められる
const Modal = ({ isOpen, children }) => {
  if (!isOpen) return null;
  return <div className="modal-overlay"><div className="modal">{children}</div></div>;
};

// ✅ Good — createPortal で body 直下に描画
import { createPortal } from 'react-dom';

const Modal = ({ isOpen, onClose, children }: ModalProps) => {
  // ESC キーで閉じる
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()} // overlay クリックで閉じる
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-content">
        <button onClick={onClose} aria-label="閉じる">✕</button>
        {children}
      </div>
    </div>,
    document.body
  );
};
```

## 制御・非制御を明確にする

混在すると挙動が予測不能になる。どちらかに統一する。

```tsx
// ❌ Bad — 混在で挙動が予測不能
const Input = ({ value, defaultValue, onChange }) => {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal; // どちらが正？
};

// ✅ 制御コンポーネント — 親が state を持つ（フォームに組み込む場合）
const Input = ({
  value,
  onChange,
  ...rest
}: { value: string; onChange: (v: string) => void } & React.ComponentPropsWithoutRef<'input'>) => (
  <input value={value} onChange={e => onChange(e.target.value)} {...rest} />
);

// ✅ 非制御コンポーネント — 自分で state を持つ（独立したUIの場合）
const Input = ({
  defaultValue,
  onCommit, // 確定時のコールバック
  ...rest
}: { defaultValue?: string; onCommit?: (v: string) => void } & React.ComponentPropsWithoutRef<'input'>) => {
  const [value, setValue] = useState(defaultValue ?? '');
  return (
    <input
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={() => onCommit?.(value)}
      {...rest}
    />
  );
};
```

## カスタムフックの返り値はオブジェクト

配列だと順番依存になる。オブジェクトなら名前付きで取り出せる。

```tsx
// ❌ Bad — 順番を覚えないといけない
const useUser = () => [user, isLoading, error];
const [u, l, e] = useUser(); // 変数名が自由だが順番依存

// ✅ Good — 名前付きで取り出せる
const useUser = (id: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => fetchUser(id),
  });
  return { user: data, isLoading, error };
};

const { user, isLoading, error } = useUser('1');

// 例外：useState 風の対称ペアはタプルでも OK
const useToggle = (initial = false): [boolean, () => void] => {
  const [value, setValue] = useState(initial);
  return [value, () => setValue(v => !v)];
};
const [isOpen, toggleOpen] = useToggle();
```

## Re-export で import パスを統一する

使う側が内部構造を知らなくて済む。リファクタリング時の変更箇所が減る。

```tsx
// ❌ Bad — 使う側が内部構造を知らないといけない
import { Button } from '@/components/ui/button/Button';
import { Input } from '@/components/ui/input/Input';
import { Modal } from '@/components/ui/modal/Modal';

// ✅ Good — components/ui/index.ts で re-export
// components/ui/index.ts
export { Button } from './button/Button';
export { Input } from './input/Input';
export { Modal } from './modal/Modal';
export type { ButtonProps } from './button/Button';

// 使う側はここだけ知ればいい
import { Button, Input, Modal } from '@/components/ui';
import type { ButtonProps } from '@/components/ui';
```

## 1 コンポーネント 150 行が目安

超えたら分割のサイン。

```
❌ Bad
UserDashboard.tsx — 450 行（ユーザー情報・投稿一覧・コメント・設定フォームが全部入り）

✅ Good
UserDashboard.tsx       — 50 行（組み合わせるだけ）
UserProfile.tsx         — 80 行
UserPostList.tsx        — 60 行
UserCommentSection.tsx  — 70 行
UserSettingsForm.tsx    — 90 行
```

## Loading / Error / Empty の 3 状態を必ず扱う

ハッピーパスだけ実装するとユーザー体験が壊れる。

```tsx
// ❌ Bad — ハッピーパスしか考えていない
const UserList = () => {
  const { data } = useQuery(...);
  return <ul>{data.map(...)}</ul>; // data が undefined でクラッシュ
};

// ✅ Good — 3 状態を全部扱う
const UserList = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  });

  if (isLoading) return <UserListSkeleton />;
  if (error) return <ErrorMessage message={error.message} />;
  if (!data?.length) return <EmptyState message="ユーザーがいません" />;

  return (
    <ul>
      {data.map(user => <UserItem key={user.id} user={user} />)}
    </ul>
  );
};
```

## Fragment より意味のある要素を使う

Fragment が正解なのは「DOM に余分な要素を追加したくないとき」だけ。

```tsx
// 🤔 なぜ Fragment で囲んでるかわからない
return (
  <>
    <h1>記事タイトル</h1>
    <p>本文</p>
  </>
);

// ✅ 意味のある要素で囲む
return (
  <article>
    <h1>記事タイトル</h1>
    <p>本文</p>
  </article>
);

// Fragment が正解なケース — DOMに余分な要素を追加したくないとき
return (
  <>
    <dt>名前</dt>
    <dd>田中太郎</dd>
  </>
);

// key が必要なときだけ明示的に
return (
  <React.Fragment key={item.id}>
    <dt>{item.label}</dt>
    <dd>{item.value}</dd>
  </React.Fragment>
);
```
