---
name: 25-rsc-boundary
description: Next.js App Router・Server Components・Client Components・use client・Server Actionsを実装・レビューするとき。境界設計とデータ取得の集約を確認する
---

Next.js App Router では全コンポーネントがデフォルトで Server Component。
`'use client'` を付けた瞬間にそのツリー以下が全部 Client になる。
境界をどこに置くかがバンドルサイズ・パフォーマンスに直結する。

## デフォルトは Server Component

データ取得・DB アクセス・重い処理は Server Component で行う。

```tsx
// app/users/page.tsx（Server Component）
// ← async にできる・DB に直接アクセスできる・秘密情報を扱える
const UsersPage = async () => {
  // API レイヤー不要・DB に直接アクセス
  const users = await db.users.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <main>
      <h1>ユーザー一覧</h1>
      <UserList users={users} />
    </main>
  );
};

export default UsersPage;
```

## 'use client' が必要な条件

```tsx
// 以下のいずれかを使うなら 'use client' が必要
// ✅ useState / useReducer / useEffect などのフック
// ✅ イベントハンドラ（onClick, onChange など）
// ✅ ブラウザ API（window, document, localStorage, navigator など）
// ✅ サードパーティのクライアントライブラリ（多くはブラウザ前提）
// ✅ カスタムフック（上記を使うもの）

'use client';
import { useState } from 'react';

const Counter = () => {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
};
```

## 境界は末端に押し込む

`'use client'` を親に付けると子ツリー全体が Client になる。
インタラクション部分だけを切り出して末端に追いやる。

```tsx
// ❌ Bad — Page を Client にすると HeavyDataComponent も Client になる
'use client'; // ← これだけで子ツリー全体が Client になる
const Page = async () => {
  const [isOpen, setIsOpen] = useState(false);
  const data = await fetchHeavyData(); // ← Server Component でないため使えない！
  return (
    <div>
      <HeavyDataComponent data={data} /> {/* 本当は Server でよかったのに */}
      <Modal isOpen={isOpen} />
    </div>
  );
};

// ✅ Good — インタラクション部分だけ切り出す
// app/page.tsx（Server Component のまま）
const Page = async () => {
  const data = await fetchHeavyData();
  return (
    <div>
      <HeavyDataComponent data={data} /> {/* Server のまま */}
      <ModalTrigger />                    {/* Client（末端だけ）*/}
    </div>
  );
};

// components/modal-trigger.tsx
'use client';
const ModalTrigger = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>開く</button>
      {isOpen && <Modal onClose={() => setIsOpen(false)} />}
    </>
  );
};
```

## Server Component を Client Component の children に渡す

children として渡した Server Component は Server のまま実行される。
これにより Client Component の中に Server Component を「埋め込む」ことができる。

```tsx
// server-page.tsx（Server Component）
const ServerPage = async () => {
  const data = await fetchHeavyData(); // Server で実行

  return (
    <ClientShell>
      {/* ServerDataView は Server Component のまま実行される */}
      <ServerDataView data={data} />
    </ClientShell>
  );
};

// client-shell.tsx（Client Component）
'use client';
const ClientShell = ({ children }: { children: React.ReactNode }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  return (
    <div>
      <button onClick={() => setIsCollapsed(c => !c)}>
        {isCollapsed ? '開く' : '閉じる'}
      </button>
      {/* children（Server Component）は再レンダリングされない */}
      {!isCollapsed && children}
    </div>
  );
};

// ⚠️ できない：Client Component の内部で直接 Server Component を import する
'use client';
// ❌ これは NG — Client ファイル内で直接 import した Server Component は Client になる
import { ServerDataView } from './server-data-view';
```

## Server / Client の境界でのデータの受け渡し

```tsx
// ✅ シリアライズ可能な値だけ props で渡せる
// OK: string, number, boolean, null, undefined, Date, array, plain object
// NG: 関数、クラスインスタンス、Map、Set、Symbol、Promise

// ❌ Bad — クラスインスタンスは渡せない
const Page = async () => {
  const user = new UserEntity(); // クラスインスタンス
  return <ClientComponent user={user} />; // ❌ シリアライズエラー
};

// ✅ Good — plain object に変換して渡す
const Page = async () => {
  const user = await userRepository.findById('1');
  return (
    <ClientComponent
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
      }}
    />
  );
};

// ✅ 関数を渡したい場合は Server Actions を使う
const Page = async () => {
  const createPost = async (formData: FormData) => {
    'use server'; // Server Action の宣言
    const title = formData.get('title') as string;
    await db.posts.create({ data: { title } });
    revalidatePath('/posts');
  };

  return <PostForm action={createPost} />;
};
```

## Server Actions — フォーム送信・ミューテーション

```tsx
// actions/post.ts（Server Actions ファイル）
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const CreatePostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(10),
});

export const createPost = async (formData: FormData) => {
  // Server 側でバリデーション
  const result = CreatePostSchema.safeParse({
    title: formData.get('title'),
    content: formData.get('content'),
  });

  if (!result.success) {
    return { error: result.error.flatten().fieldErrors };
  }

  await db.posts.create({ data: result.data });
  revalidatePath('/posts'); // キャッシュを無効化
  redirect('/posts');       // リダイレクト
};

// Client Component からの使い方
'use client';
// React 19 / Next.js 15 以降は useActionState（react）を使う
// React 18 / Next.js 14 以前は useFormState（react-dom）を使う
import { useActionState } from 'react';           // React 19+
// import { useFormState } from 'react-dom';      // React 18（deprecated）
import { createPost } from '@/actions/post';

const PostForm = () => {
  const [state, formAction] = useActionState(createPost, null);

  return (
    <form action={formAction}>
      <input name="title" />
      {state?.error?.title && <p>{state.error.title}</p>}
      <textarea name="content" />
      <button type="submit">投稿</button>
    </form>
  );
};
```

## データ取得は Server Component に集約する

```tsx
// ❌ Bad — Client で useEffect + fetch（ウォーターフォール・ローディング状態の管理が複雑）
'use client';
const UserPage = ({ userId }) => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch(`/api/users/${userId}`).then(r => r.json()).then(setUser);
  }, [userId]);
  if (!user) return <Spinner />;
  return <UserProfile user={user} />;
};

// ✅ Good — Server Component で直接取得（シンプル・高速）
const UserPage = async ({ params }: { params: { userId: string } }) => {
  // API レイヤー不要・データ取得が失敗すれば error.tsx が自動で表示される
  const user = await db.users.findById(params.userId);

  if (!user) notFound(); // 404 ページを表示

  return <UserProfile user={user} />;
};

// 並列データ取得
const DashboardPage = async () => {
  // Promise.all で並列取得（ウォーターフォールを防ぐ）
  const [user, posts, analytics] = await Promise.all([
    db.users.getCurrentUser(),
    db.posts.getRecentPosts(),
    db.analytics.getSummary(),
  ]);

  return (
    <Dashboard user={user} posts={posts} analytics={analytics} />
  );
};
```

## loading.tsx / error.tsx / not-found.tsx の活用

```
app/
  dashboard/
    page.tsx          ← メインコンテンツ
    loading.tsx       ← page.tsx の Suspense fallback（自動適用）
    error.tsx         ← page.tsx のエラー時（自動的に Client Component）
    not-found.tsx     ← notFound() を呼んだとき
```

```tsx
// loading.tsx — Suspense の fallback として自動適用
const DashboardLoading = () => <DashboardSkeleton />;
export default DashboardLoading;

// error.tsx — エラー時の UI（自動的に 'use client' が必要）
'use client';
const DashboardError = ({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) => (
  <div>
    <p>ダッシュボードの読み込みに失敗しました</p>
    <p>{error.message}</p>
    <button onClick={reset}>再試行</button>
  </div>
);
export default DashboardError;
```

## 環境変数の使い分け

```tsx
// NEXT_PUBLIC_ → JS バンドルに含まれる（ブラウザで見える）
const appUrl = process.env.NEXT_PUBLIC_APP_URL; // Client でも使える

// NEXT_PUBLIC_ なし → Server Component / API Route のみ
const secretKey = process.env.SECRET_API_KEY;   // ブラウザには届かない

// ✅ 環境変数をアプリ起動時に検証する（Zod）
// lib/env.ts
import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  SECRET_KEY: z.string().min(32),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

export const env = EnvSchema.parse(process.env);
// 不正な環境変数があれば起動時にエラーを投げる
```
