---
name: 17-readability-naming
description: Reactコードを書く・レビューするとき常時適用。命名規則・早期リターン・三項演算子ネスト・JSXロジック分離・マジックナンバーを確認する
---

React コードを読みやすく・意図が明確に伝わる形で書くためのルール集。
命名・構造・コメントの書き方を統一することでチーム全体のコードベースを健全に保つ。

## 早期リターン（ガード節）

ネストを減らしフラットに読めるコードにする。

```tsx
// ❌ Bad
const UserName = ({ user }) => {
  if (user) {
    if (user.profile) {
      return <span>{user.profile.name}</span>
    }
  }
  return null
}

// ✅ Good
const UserName = ({ user }) => {
  if (!user) return null
  if (!user.profile) return null
  return <span>{user.profile.name}</span>
}
```

## 三項演算子のネスト禁止

三項演算子を重ねると読めなくなる。関数に切り出す。

```tsx
// ❌ Bad
const label = isLoading ? '...' : isError ? 'Error' : data ? data.name : 'Empty'

// ✅ Good
const getLabel = () => {
  if (isLoading) return '...'
  if (isError) return 'Error'
  if (data) return data.name
  return 'Empty'
}
```

## JSX 内にロジックを書かない

JSX はテンプレートとして機能させる。ロジックは変数に切り出す。

```tsx
// ❌ Bad
;<div className={isActive ? 'bg-blue' : isDisabled ? 'bg-gray' : 'bg-white'}>
  {user.firstName + ' ' + user.lastName}
</div>

// ✅ Good
const bgColor = isActive ? 'bg-blue' : isDisabled ? 'bg-gray' : 'bg-white'
const fullName = `${user.firstName} ${user.lastName}`
return <div className={bgColor}>{fullName}</div>
```

## 長い JSX は変数に切り出す

```tsx
// ❌ Bad — return が長くて読めない
return (
  <div>
    {isLoggedIn ? (
      <div>
        <img src={user.avatar} />
        <span>{user.name}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    ) : (
      <div>
        <button onClick={handleLogin}>Login</button>
      </div>
    )}
  </div>
)

// ✅ Good
const loggedInView = (
  <div>
    <img src={user.avatar} />
    <span>{user.name}</span>
    <button onClick={handleLogout}>Logout</button>
  </div>
)
const loggedOutView = (
  <div>
    <button onClick={handleLogin}>Login</button>
  </div>
)

return <div>{isLoggedIn ? loggedInView : loggedOutView}</div>
```

## 条件分岐はオブジェクトで対応表にする

if が増えるたびにコードが縦に伸びる。オブジェクトで宣言的に書ける。

```tsx
// ❌ Bad
const Icon = ({ type }) => {
  if (type === 'success') return <CheckIcon />
  if (type === 'error') return <XIcon />
  if (type === 'warning') return <AlertIcon />
  return null
}

// ✅ Good
const ICON_MAP = {
  success: CheckIcon,
  error: XIcon,
  warning: AlertIcon,
} as const

type IconType = keyof typeof ICON_MAP

const Icon = ({ type }: { type: IconType }) => {
  const Component = ICON_MAP[type]
  return <Component />
}
```

## && の 0 問題

`items.length && ...` は length=0 のとき "0" が表示される。

```tsx
// ❌ Bad
{
  items.length && <List />
}

// ✅ Good
{
  items.length > 0 && <List />
}
```

## return を省略できるアロー関数は省略する

```tsx
// ❌ Bad
const double = (n: number) => {
  return n * 2
}
const Label = ({ text }) => {
  return <span>{text}</span>
}

// ✅ Good
const double = (n: number) => n * 2
const Label = ({ text }: { text: string }) => <span>{text}</span>
```

## コメントは「なぜ」を書く

コードを読めばわかる "what" ではなく、背景・意図・注意点（"why"）を書く。

```tsx
// ❌ Bad
// ユーザー名を表示する
const userName = user.name

// ✅ Good
// APIがnullを返す場合があるため、フォールバックを設定
// see: https://github.com/org/repo/issues/123
const userName = user.name ?? 'ゲスト'

// SafariではscrollIntoViewのsmoothが効かないため手動実装
window.scrollTo({ top: element.offsetTop, behavior: 'smooth' })
```

---

## 命名規則

### boolean の命名は is / has / can / should

```tsx
// ❌ Bad
const loading = true
const admin = false
const modal = true

// ✅ Good
const isLoading = true
const isAdmin = false
const isModalOpen = true
const hasError = false
const canEdit = true
const shouldRedirect = false
```

### イベントハンドラは handle~ で統一

```tsx
// ❌ Bad
<Button onClick={click} />
<Input onChange={inputChange} />

// ✅ Good
<Button onClick={handleSubmit} />
<Input onChange={handleEmailChange} />
```

### ハンドラを JSX にインラインで書かない

毎レンダリングで関数が再生成され、読みにくい。

```tsx
// ❌ Bad
;<button
  onClick={() => {
    setIsOpen(false)
    setSelected(null)
    onClose()
  }}
>
  閉じる
</button>

// ✅ Good
const handleClose = () => {
  setIsOpen(false)
  setSelected(null)
  onClose()
}
;<button onClick={handleClose}>閉じる</button>
```

### カスタムフックは必ず use プレフィックス

```tsx
// ❌ Bad — Reactのルール違反（lintエラー）
const authState = () => useContext(AuthContext)

// ✅ Good
const useAuthState = () => useContext(AuthContext)
const useUser = (id: string) => useQuery({ queryKey: ['user', id], queryFn: () => fetchUser(id) })
```

### ファイル名の命名規則

```
✅ Good
components/UserCard.tsx     — コンポーネントは PascalCase
hooks/useAuth.ts            — フックは camelCase
utils/formatDate.ts         — ユーティリティは camelCase
constants/apiEndpoints.ts   — 定数ファイルは camelCase

❌ Bad
components/userCard.tsx
hooks/UseAuth.ts
```

### 関数の引数が 3 つ以上はオブジェクトにまとめる

```tsx
// ❌ Bad — 順番を覚えないといけない
const createUser = (name: string, age: number, email: string, role: string) => {}
createUser('田中', 25, 'tanaka@example.com', 'admin')

// ✅ Good — 何を渡してるか一目瞭然
const createUser = ({ name, age, email, role }: CreateUserParams) => {}
createUser({ name: '田中', age: 25, email: 'tanaka@example.com', role: 'admin' })
```

### マジックナンバー・マジックストリングを使わない

```tsx
// ❌ Bad
if (status === 3) { ... }
setTimeout(fn, 86400000);

// ✅ Good
const STATUS = { PENDING: 1, ACTIVE: 2, ARCHIVED: 3 } as const;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

if (status === STATUS.ARCHIVED) { ... }
setTimeout(fn, ONE_DAY_MS);
```

### boolean props は省略形

```tsx
// ❌ Bad
<Button disabled={true} loading={true} fullWidth={false} />

// ✅ Good — true は省略、false は渡さない
<Button disabled loading />
```

### 1 コンポーネント 1 ファイル（基本）

小さなサブコンポーネントは同ファイル可。大きなコンポーネントは分割する。

```
❌ Bad — 1ファイルに複数の大きなコンポーネント
layout.tsx — Header, Footer, Sidebar が全部入り

✅ Good
Header.tsx / Footer.tsx / Sidebar.tsx に分割

// 同ファイルOKの例：そのコンポーネント内でしか使わない小部品
const Label = ({ text }) => <span className="label">{text}</span>;
export const Header = () => <header><Label text="App" /></header>;
```
