---
name: 21-type-safety
description: TypeScript・型定義・Zod・any・型アサーション・Discriminated Unionを実装・レビューするとき。型安全パターンとランタイムバリデーションを確認する
---

TypeScript の型は「コンパイル時の安全網」。
as でキャストしたり any に逃げると、その安全網に穴が空く。
ランタイムまで型を保証するために Zod も組み合わせる。

## import type を使う

コンパイル時に消えるためバンドルサイズが削減される。

```tsx
// ❌ Bad — 実行時にも読み込まれる
import { User, Post, ApiResponse } from './types';

// ✅ Good — コンパイル時に消える
import type { User, Post, ApiResponse } from './types';

// 値と型が混在するときも明示
import { useState } from 'react';
import type { FC, ReactNode } from 'react';
```

## enum より as const

TypeScript の enum は JS にコンパイルされてバンドルサイズが増える。
`as const` は JS に何も残らない。

```tsx
// ❌ Bad — JS にオブジェクトとして残る
enum Role { Admin = 'admin', User = 'user', Guest = 'guest' }
enum Status { Active = 1, Inactive = 2 }

// ✅ Good — JS に何も残らない
const ROLE = {
  Admin: 'admin',
  User: 'user',
  Guest: 'guest',
} as const;

type Role = typeof ROLE[keyof typeof ROLE]; // 'admin' | 'user' | 'guest'

const STATUS = { Active: 1, Inactive: 2 } as const;
type Status = typeof STATUS[keyof typeof STATUS]; // 1 | 2
```

## as より Type Guard

`as` でキャストすると型チェックが無効になり実行時エラーの温床になる。

```tsx
// ❌ Bad — コンパイルは通るが実行時エラーの可能性
const user = response as User;
console.log(user.name); // response が User でなければ undefined

// ✅ Good — Type Guard で安全に絞り込む
const isUser = (data: unknown): data is User =>
  typeof data === 'object' &&
  data !== null &&
  'id' in data &&
  'name' in data;

if (isUser(response)) {
  console.log(response.name); // User として安全に使える
}

// 複数の型を区別する
type User = { type: 'user'; name: string };
type Admin = { type: 'admin'; name: string; permissions: string[] };

const isAdmin = (person: User | Admin): person is Admin =>
  person.type === 'admin';
```

## Discriminated Union でありえない状態を防ぐ

`isLoading=true` かつ `error` あり、という矛盾した状態を型レベルで防ぐ。

```tsx
// ❌ Bad — 矛盾した状態が型レベルで存在できる
type State = {
  isLoading: boolean;
  data: User | null;
  error: Error | null;
};
// isLoading=true かつ data がある、という状態が型的に合法

// ✅ Good — ありえない状態が型レベルで存在できない
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: User }   // success なら data は必ず存在
  | { status: 'error'; error: Error };  // error なら error は必ず存在

const Component = ({ state }: { state: State }) => {
  if (state.status === 'loading') return <Spinner />;
  if (state.status === 'error') return <p>{state.error.message}</p>; // error は確実に存在
  if (state.status === 'success') return <p>{state.data.name}</p>;   // data は確実に存在
  return null;
};
```

## satisfies で型推論を保ちつつ型チェック

`as` は型を強制する（推論が失われる）。型注釈は具体的な型が失われる。
`satisfies` はどちらも防ぐ。

```tsx
type Config = {
  theme: 'light' | 'dark';
  lang: string;
};

// ❌ Bad — as は推論を失う
const config1 = { theme: 'dark', lang: 'ja' } as Config;
config1.theme; // string になる（'dark' リテラル型が失われる）

// ❌ Bad — 型注釈も具体型が失われる
const config2: Config = { theme: 'dark', lang: 'ja' };
config2.theme; // 'light' | 'dark'（'dark' リテラル型が失われる）

// ✅ Good — 型チェックしつつリテラル型を保つ
const config3 = { theme: 'dark', lang: 'ja' } satisfies Config;
config3.theme; // 'dark' リテラル型のまま

// 型エラーも検知する
const config4 = { theme: 'invalid', lang: 'ja' } satisfies Config;
// ❌ Type error: 'invalid' は 'light' | 'dark' に代入できない
```

## Props に HTML 属性を継承する

onClick, className, disabled などを手動で全部定義しなくて済む。

```tsx
// ❌ Bad — よく使う属性を手動で全部書く
type ButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  // aria-* 属性は？data-* 属性は？
};

// ✅ Good — HTMLButtonElement の属性を全部継承
type ButtonProps = React.ComponentPropsWithoutRef<'button'> & {
  label: string;
  variant?: 'primary' | 'secondary';
};

const Button = ({ label, variant = 'primary', ...rest }: ButtonProps) => (
  <button {...rest}>{label}</button>
  // rest には onClick, disabled, className, aria-*, type などが全部入る
);

// 他の要素でも同様
type InputProps = React.ComponentPropsWithoutRef<'input'> & {
  label: string;
  error?: string;
};
```

## Generic Component で型安全な汎用コンポーネント

```tsx
// ❌ Bad — options の型が any になる
const Select = ({ options, value, onChange }) => { ... };

// ✅ Good — ジェネリクスで型安全に
type SelectProps<T> = {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  getLabel: (option: T) => string;
  getValue: (option: T) => string;
};

const Select = <T,>({ options, value, onChange, getLabel, getValue }: SelectProps<T>) => (
  <select
    value={getValue(value)}
    onChange={e => {
      const selected = options.find(o => getValue(o) === e.target.value);
      if (selected !== undefined) onChange(selected);
    }}
  >
    {options.map(opt => (
      <option key={getValue(opt)} value={getValue(opt)}>{getLabel(opt)}</option>
    ))}
  </select>
);

// 型安全に使える（User・Product・Category など何でも対応）
<Select<User>
  options={users}
  value={selectedUser}
  onChange={setSelectedUser}
  getLabel={u => u.name}
  getValue={u => u.id}
/>
```

## Zod でランタイムバリデーション

TypeScript の型はコンパイル時のみ有効。API レスポンスはランタイムでも検証が必要。

```tsx
import { z } from 'zod';

// 1. スキーマ定義（バリデーションルールと型が一体化）
const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  age: z.number().int().min(0).max(150),
  email: z.string().email(),
  role: z.enum(['admin', 'user', 'guest']),
  createdAt: z.string().datetime(),
});

// 2. 型を自動生成（手動定義不要）
type User = z.infer<typeof UserSchema>;

// 3. ランタイムバリデーション
const fetchUser = async (id: string): Promise<User> => {
  const res = await fetch(`/api/users/${id}`);
  const data = await res.json();
  return UserSchema.parse(data); // 失敗すれば例外を投げる
};

// 例外を避けたい場合は safeParse
const result = UserSchema.safeParse(data);
if (!result.success) {
  console.error(result.error.flatten());
  return null;
}
return result.data; // 型が保証された値

// ネストしたスキーマ
const PostSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: UserSchema,   // ネスト
  tags: z.array(z.string()),
  publishedAt: z.string().datetime().nullable(),
});

// 配列のバリデーション
const UsersSchema = z.array(UserSchema);
const users = UsersSchema.parse(responseData);
```

## children の型を正確に定義する

```tsx
// ❌ Bad
type Props = { children: any };

// ✅ Good — ユースケースに応じて使い分ける
type Props = {
  children: React.ReactNode;                    // 何でも受け付ける（最も一般的）
  children: React.ReactElement;                 // JSX 要素のみ（null を受け付けない）
  children: string;                             // テキストのみ
  children: React.ReactElement<ButtonProps>;    // 特定のコンポーネントのみ
  children: (value: T) => React.ReactElement;  // Render Props パターン
};

// Render Props の例
type SelectProps<T> = {
  items: T[];
  children: (item: T, index: number) => React.ReactElement;
};

const VirtualList = <T,>({ items, children }: SelectProps<T>) => (
  <ul>{items.map((item, i) => children(item, i))}</ul>
);

<VirtualList items={users}>
  {(user) => <li key={user.id}>{user.name}</li>}
</VirtualList>
```

## 型定義ファイルはドメインごとに分ける

```
// ❌ Bad — 全部 1 ファイル
types/index.ts ← User, Post, Comment, API, Form が全部入り

// ✅ Good — ドメインごとに分割
types/
  user.ts
  post.ts
  api.ts      ← ApiResponse<T>, PaginatedResponse<T> など共通型
  form.ts
```

```tsx
// types/api.ts — API 共通の型
export type ApiResponse<T> = {
  data: T;
  status: number;
  message: string;
};

export type PaginatedResponse<T> = ApiResponse<T[]> & {
  total: number;
  page: number;
  perPage: number;
};

// 使う側
const response: PaginatedResponse<User> = await fetchUsers({ page: 1 });
```
