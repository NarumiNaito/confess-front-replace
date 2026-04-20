---
name: 29-quality-a11y
description: ESLint設定・アクセシビリティ・aria属性・フォーカス管理・console.log・localStorageを実装・レビューするとき。品質とa11yの基準を確認する
---

コードの品質はツールで自動化し、アクセシビリティは設計段階から組み込む。
後付けで直そうとするとコストが倍になる。

## ESLint で品質を自動化する

```json
// .eslintrc.json — 最低限の設定
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended",
    "next/core-web-vitals"
  ],
  "rules": {
    "no-console": "warn",
    "no-debugger": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "react/prop-types": "off",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "import/order": [
      "warn",
      {
        "groups": ["builtin", "external", "internal", "parent", "sibling"],
        "newlines-between": "always"
      }
    ]
  }
}
```

## console.log を本番コードに残さない

```tsx
// ❌ Bad — コミットに混ざりがち
const handleSubmit = async () => {
  console.log('submit:', form);
  await api.postUser(form);
};

// ✅ Good — デバッグ後は必ず削除（ESLint の no-console: warn で CI で検知）

// 本番でもログが必要な場合は専用のロガーを使う
import { logger } from '@/lib/logger';

const logger = {
  info: (...args: unknown[]) => {
    if (process.env.NODE_ENV === 'development') console.log('[INFO]', ...args);
  },
  error: (...args: unknown[]) => {
    console.error('[ERROR]', ...args);
    Sentry.captureException(args[0]);
  },
};

// 使う側
logger.info('handleSubmit called', { userId: user.id });
```

## import の順番を統一する

```tsx
// ✅ Good — グループ分けして空行で区切る

// 1. React コア
import { useState, useCallback, useEffect } from 'react';

// 2. サードパーティ（アルファベット順）
import { useQuery } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 3. 内部モジュール（絶対パス）
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import type { User } from '@/types/user';

// 4. 相対パス
import { UserCard } from './UserCard';
import type { UserCardProps } from './types';

// eslint-plugin-import + import/order ルールで自動整列できる
```

## localStorage は安全にラップして使う

直接使うと SSR で壊れる・型安全でない・エラーハンドリングがない。

```tsx
// ❌ Bad
const theme = localStorage.getItem('theme');             // SSR でクラッシュ
localStorage.setItem('theme', JSON.stringify('dark'));   // 型安全でない

// ✅ Good — 型安全なラッパー
const storage = {
  get: <T,>(key: string): T | null => {
    if (typeof window === 'undefined') return null; // SSR 対策
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : null;
    } catch {
      return null; // JSON パースエラーを握りつぶす
    }
  },

  set: <T,>(key: string, value: T): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false; // quota exceeded などのエラーをハンドリング
    }
  },

  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
};

// 使う側
const theme = storage.get<'light' | 'dark'>('theme') ?? 'light';
storage.set('theme', 'dark');
```

---

## アクセシビリティ

### セマンティックな HTML 要素を使う

```tsx
// ❌ Bad — div と span でなんでも作る
<div onClick={handleClick} className="button">送信</div>
<div className="header">
  <div className="nav">
    <div onClick={goHome}>ホーム</div>
  </div>
</div>

// ✅ Good — 意味のある HTML 要素を使う
<button onClick={handleClick}>送信</button>
<header>
  <nav>
    <a href="/">ホーム</a>
  </nav>
</header>

// その他の例
<main>       ← ページのメインコンテンツ
<article>    ← 独立したコンテンツ（ブログ記事など）
<section>    ← テーマ別のグループ
<aside>      ← サイドバー・補足情報
<footer>     ← フッター
```

### アイコンのみのボタンには aria-label を付ける

```tsx
// ❌ Bad — スクリーンリーダーには何も伝わらない
<button onClick={handleClose}>✕</button>
<button onClick={handleDelete}><TrashIcon /></button>

// ✅ Good
<button onClick={handleClose} aria-label="閉じる">✕</button>
<button onClick={handleDelete} aria-label="削除">
  <TrashIcon aria-hidden="true" /> {/* アイコン自体は読み上げ対象外に */}
</button>
```

### フォームの label を正しく付ける

```tsx
// ❌ Bad — label がない、または紐付いていない
<input type="text" placeholder="名前" />
<label>名前</label><input type="text" />  {/* for と id が紐付いていない */}

// ✅ Good — htmlFor と id を紐付ける
<label htmlFor="name">名前</label>
<input id="name" type="text" />

// ✅ Better — useId で SSR でも安全なユニーク ID を生成
const nameId = useId();
const emailId = useId();

<label htmlFor={nameId}>名前</label>
<input id={nameId} type="text" />

<label htmlFor={emailId}>メールアドレス</label>
<input id={emailId} type="email" />
```

### フォームのエラーを aria で伝える

```tsx
// ❌ Bad — エラーがあっても視覚的にしか伝わらない
<input type="email" className="error" />
<p className="error-text">有効なメールアドレスを入力してください</p>

// ✅ Good — aria 属性でスクリーンリーダーにも伝える
const emailErrorId = useId();

<input
  type="email"
  aria-invalid={!!error}            // エラーがあることを伝える
  aria-describedby={emailErrorId}   // エラーメッセージのIDを紐付ける
/>
{error && (
  <p id={emailErrorId} role="alert"> {/* role="alert" で即座に読み上げ */}
    {error.message}
  </p>
)}
```

### キーボードナビゲーションを保証する

```tsx
// ❌ Bad — div に onClick だけではキーボード操作できない
<div onClick={handleClick} tabIndex={0}>クリックできます</div>

// ✅ Good — キーボードイベントも処理する
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
>
  クリックできます
</div>

// ✅ Better — そもそも button 要素を使う（キーボード操作が自動でサポートされる）
<button onClick={handleClick}>クリックできます</button>
```

### フォーカス管理

```tsx
// モーダルを開いたとき・閉じたときにフォーカスを適切に移動する
const Modal = ({ isOpen, onClose, children }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // モーダルを開いたとき → 最初の要素にフォーカス
  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  // モーダルを閉じたとき → 開いたボタンにフォーカスを戻す
  const handleClose = () => {
    onClose();
    triggerRef.current?.focus();
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button ref={closeButtonRef} onClick={handleClose} aria-label="閉じる">✕</button>
      {children}
    </div>,
    document.body
  );
};

// useId で一意の ID を生成してモーダルのタイトルと紐付ける
const titleId = useId();
<div role="dialog" aria-labelledby={titleId}>
  <h2 id={titleId}>モーダルのタイトル</h2>
</div>
```

### 画像の alt テキスト

```tsx
// ❌ Bad — alt がない・意味がない
<img src={avatar} />
<img src={avatar} alt="image" />
<img src={avatar} alt="avatar.jpg" />

// ✅ Good — 内容を説明する
<img src={avatar} alt="田中太郎のプロフィール写真" />

// 装飾的な画像は alt="" にする（スクリーンリーダーがスキップする）
<img src={decorativeBackground} alt="" role="presentation" />

// Next.js の Image コンポーネント
import Image from 'next/image';
<Image src={avatar} alt="田中太郎のプロフィール写真" width={48} height={48} />
```

### 色だけで情報を伝えない

```tsx
// ❌ Bad — 色盲の人には区別できない
<span style={{ color: 'red' }}>エラー</span>
<span style={{ color: 'green' }}>成功</span>

// ✅ Good — 色 + テキスト + アイコンで伝える
<span className="error">
  <ErrorIcon aria-hidden="true" />
  エラー: 入力内容を確認してください
</span>
<span className="success">
  <CheckIcon aria-hidden="true" />
  成功: 保存しました
</span>
```

## アクセシビリティチェックリスト

```
□ div / span をボタンとして使っていない（button 要素を使う）
□ 全ての input に label が紐付いている（htmlFor + id）
□ アイコンのみのボタンに aria-label がある
□ 画像に意味のある alt テキストがある（装飾は alt=""）
□ キーボードだけで全ての操作ができる
□ フォーカスの順序が論理的である
□ モーダルを開閉するときにフォーカスを適切に移動している
□ エラーメッセージが aria-describedby で紐付いている
□ 色だけで情報を伝えていない
□ コントラスト比が 4.5:1 以上ある（WCAG AA 基準）
□ target="_blank" に rel="noopener noreferrer" がある
□ eslint-plugin-jsx-a11y で自動チェックしている
```
