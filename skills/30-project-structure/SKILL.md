---
name: 30-project-structure
description: 新規プロジェクト立ち上げ・ディレクトリ構成・ファイル配置・パスエイリアスを設計・レビューするとき。Feature-based構成・barrel export・命名規則を確認する
---

## ディレクトリ設計の基本方針

**Layer-based（小〜中規模）** vs **Feature-based（中〜大規模）** を規模に応じて選ぶ。

```
// ❌ Layer-based — 規模が大きくなると関連ファイルが散らばる
src/
  components/   ← UserCard も ProductCard も Button も全部ここ
  hooks/        ← useUser も useCart も useForm も全部ここ
  stores/
  types/

// ✅ Feature-based — 関連ファイルが1箇所にまとまる（変更時の影響範囲が明確）
src/
  features/
    user/
      components/   UserCard.tsx, UserForm.tsx
      hooks/        useUser.ts, useUpdateUser.ts
      stores/       userStore.ts
      types/        user.ts
      index.ts      ← 公開APIだけをexport
    product/
      components/
      hooks/
      ...
  components/   ← Button, Input など複数featureで使うUI部品のみ
  lib/          ← apiClient, utils など汎用ロジック
  types/        ← ApiResponse<T> など共通型
```

---

## Next.js App Router での推奨構成

```
src/
  app/                      ← ルーティング（Next.js App Router）
    (auth)/                 ← Route Group（URLに影響しない）
      login/
        page.tsx
    (dashboard)/
      layout.tsx
      page.tsx
      loading.tsx
      error.tsx
    api/
      users/
        route.ts
  components/               ← 複数ページで使う共通UIコンポーネント
    ui/                     ← Button, Input, Modal など汎用
      Button.tsx
      Input.tsx
      index.ts
    layout/                 ← Header, Footer, Sidebar
  features/                 ← ドメインごとの機能
    user/
      components/
      hooks/
      actions/              ← Server Actions
      types/
      index.ts
    post/
      ...
  hooks/                    ← 複数featureで使う共通フック
  lib/                      ← apiClient, utils, helpers
    apiClient.ts
    env.ts
    utils/
      date.ts
      format.ts
  stores/                   ← Zustand などグローバルstore
  types/                    ← ApiResponse<T> など共通型
  constants/                ← アプリ全体の定数
```

---

## barrel export（index.ts）で import パスを統一

```ts
// ❌ Bad — 使う側が内部構造を知る必要がある
import { UserCard } from '@/features/user/components/UserCard'
import { useUser } from '@/features/user/hooks/useUser'
import type { User } from '@/features/user/types/user'

// ✅ Good — feature の index.ts から一括 export
// features/user/index.ts
export { UserCard } from './components/UserCard'
export { UserForm } from './components/UserForm'
export { useUser } from './hooks/useUser'
export { useUpdateUser } from './hooks/useUpdateUser'
export type { User, CreateUserInput } from './types/user'

// 使う側はここだけ知ればいい
import { UserCard, useUser, type User } from '@/features/user'
```

```ts
// UI コンポーネントも同様
// components/ui/index.ts
export { Button } from './Button'
export { Input } from './Input'
export { Modal } from './Modal'
export type { ButtonProps } from './Button'

import { Button, Input } from '@/components/ui'
```

---

## パスエイリアスの設定

```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

```ts
// ✅ 絶対パス（どこからでも同じパス）
import { apiClient } from '@/lib/apiClient'
import { Button } from '@/components/ui'
import { useUser } from '@/features/user'

// ❌ 相対パス（ネストが深いと壊滅的に読みにくい）
import { apiClient } from '../../../lib/apiClient'
```

---

## ファイル命名規則

```
コンポーネント   → PascalCase    UserCard.tsx
フック          → camelCase     useUser.ts
ユーティリティ   → camelCase     formatDate.ts
定数ファイル    → camelCase     apiEndpoints.ts
型ファイル      → camelCase     user.ts（または user.types.ts）
テスト         → 同名.test.tsx  UserCard.test.tsx
Storybook      → 同名.stories.tsx UserCard.stories.tsx

Server Actions  → actions.ts（同ディレクトリ）または features/user/actions/
Route Handler   → route.ts（app/ ディレクトリ以下）
```

---

## feature 間の依存ルール

```
// ✅ OK — 上位への依存
features/post  →  components/ui（共通コンポーネント）
features/post  →  lib/apiClient（共通ライブラリ）
features/post  →  features/user（別featureの公開API経由）

// ❌ NG — feature 内部への直接アクセス
features/post  →  features/user/components/UserCard（内部への直接参照）
// → features/user/index.ts 経由でアクセスする
```

---

## アンチパターン検出

```
❌ コンポーネント・フック・型が components/ hooks/ types/ に全部フラットに並んでいる
  → 規模が大きくなったら feature-based に移行する指摘

❌ 相対パスで ../../../ が3段以上ある
  → パスエイリアス（@/）を設定する

❌ index.ts なしで各ファイルを直接 import している（大規模プロジェクト）
  → barrel export で公開 API を定義する

❌ feature 間で内部ファイルを直接 import している
  → index.ts 経由にする

❌ app/ ディレクトリにビジネスロジックが直書きされている
  → features/ や lib/ に切り出す
```
