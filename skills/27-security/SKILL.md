---
name: 27-security
description: dangerouslySetInnerHTML・環境変数・認証トークン・localStorage・XSS・外部リンクを実装・レビューするとき。セキュリティ脆弱性を検出する
---

フロントエンドのセキュリティは「信用しない・サニタイズする・露出させない」の 3 原則。
ユーザー入力は全て悪意あるものとして扱う。

## dangerouslySetInnerHTML の危険性と XSS 対策

`dangerouslySetInnerHTML` に未サニタイズのユーザー入力を渡すと XSS（クロスサイトスクリプティング）の脆弱性になる。

```tsx
// ❌ Bad — ユーザー入力をそのまま HTML として挿入
const Comment = ({ content }) => (
  <div dangerouslySetInnerHTML={{ __html: content }} />
  // content = '<script>document.cookie → 攻撃者のサーバーに送信</script>'
  // → JavaScript が実行される
);

// ❌ Bad — URL にも注意
const Link = ({ url, children }) => <a href={url}>{children}</a>;
// url = 'javascript:alert(document.cookie)'
// → クリックで JavaScript が実行される

// ✅ Good — DOMPurify でサニタイズする（npm install dompurify @types/dompurify）
// ⚠️ DOMPurify はブラウザ（DOM）環境専用。SSR（Node.js）では動かない
// → Client Component 内でのみ使うか、isomorphic-dompurify を使う
import DOMPurify from 'dompurify';

const Comment = ({ content }: { content: string }) => {
  const sanitized = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    // href に javascript: が入ってもブロックされる
  });

  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};

// ✅ Good — URL のプロトコルを検証する
const isSafeUrl = (url: string): boolean => {
  try {
    const { protocol } = new URL(url);
    return ['https:', 'http:'].includes(protocol);
  } catch {
    return false; // パースできない URL は弾く
  }
};

const Link = ({ url, children }: { url: string; children: React.ReactNode }) => {
  if (!isSafeUrl(url)) return <span>{children}</span>; // unsafe な URL はリンクにしない

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer" // ← これも重要（タブナビゲーション攻撃の防止）
    >
      {children}
    </a>
  );
};

// ✅ Best — そもそも dangerouslySetInnerHTML を使わない設計にする
// Markdown → react-markdown で安全にレンダリング
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize'; // XSS サニタイズプラグイン

const Comment = ({ content }: { content: string }) => (
  <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
    {content}
  </ReactMarkdown>
);
```

## `target="_blank"` には必ず `rel="noopener noreferrer"` を付ける

```tsx
// ❌ Bad — タブナビゲーション攻撃の可能性
<a href={url} target="_blank">外部リンク</a>
// 開いたページから window.opener で元のページを操作できる

// ✅ Good
<a href={url} target="_blank" rel="noopener noreferrer">外部リンク</a>
// noopener: window.opener を null にする
// noreferrer: Referer ヘッダーを送らない
```

## 環境変数の扱い

```tsx
// NEXT_PUBLIC_ → JS バンドルに含まれる（ブラウザで誰でも見える）
// NEXT_PUBLIC_ なし → Server Component / API Route のみで使える

// ❌ Bad — 秘密情報をクライアントに露出
const apiKey = process.env.NEXT_PUBLIC_SECRET_API_KEY; // バンドルに含まれる！

// ✅ Good — サーバー専用（NEXT_PUBLIC_ なし）
// Server Component / API Route / Server Action でのみ使う
const apiKey = process.env.SECRET_API_KEY;

// ✅ 環境変数をアプリ起動時に検証する
// lib/env.ts
import { z } from 'zod';

const ServerEnvSchema = z.object({
  DATABASE_URL: z.string().url('DATABASE_URL は有効なURLである必要があります'),
  SECRET_KEY: z.string().min(32, 'SECRET_KEY は32文字以上必要です'),
  SENDGRID_API_KEY: z.string().startsWith('SG.'),
});

const ClientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url(),
});

// サーバー側のみ
export const serverEnv = ServerEnvSchema.parse(process.env);

// クライアントからも使える（NEXT_PUBLIC_ のみ）
export const clientEnv = ClientEnvSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
});

// 不正な環境変数があれば起動時にエラーを投げる（本番デプロイ前に気づける）
```

## CSRF 対策

```tsx
// Next.js App Router + Server Actions は CSRF 保護が自動
// → Server Actions は同一オリジンからのリクエストのみ受け付ける

// API Route を使う場合は手動で CSRF トークンを実装する
// ❌ Bad — CSRF トークンなしの API
// POST /api/delete-account → 他のサイトから iframe で叩かれる可能性

// ✅ Good — SameSite Cookie を設定する（バックエンド側の設定）
// Set-Cookie: session=xxx; SameSite=Strict; Secure; HttpOnly
// SameSite=Strict: 同一サイトからのリクエストのみ Cookie を送る
```

## 機密データの取り扱い

```tsx
// ❌ Bad — 秘密情報を localStorage に保存（XSS で盗まれる）
localStorage.setItem('authToken', token);
localStorage.setItem('userPassword', password); // 絶対NG

// ✅ Good — 認証トークンは HttpOnly Cookie で管理（JS からアクセス不可）
// → バックエンドで Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict

// ❌ Bad — console.log に機密情報を出力（本番ログに残る）
console.log('User data:', { email, password, creditCard });

// ✅ Good — 機密フィールドは除外
console.log('User data:', { email, id: user.id }); // password は含めない
```

## 入力値のサニタイズ（表示時ではなく保存時も）

```tsx
// React の JSX は基本的に XSS を自動エスケープする
// → {userInput} はそのまま使っても安全（HTML タグがテキストとして表示される）

const SafeDisplay = ({ userInput }: { userInput: string }) => (
  <div>{userInput}</div>  // ✅ 自動エスケープされる
);

// ❌ Bad — エスケープをバイパスする方法
const UnsafeDisplay = ({ userInput }) => (
  <div dangerouslySetInnerHTML={{ __html: userInput }} /> // XSS の可能性
);

// URL パラメータのバリデーション（Server Component）
const ProductPage = async ({ params }: { params: { id: string } }) => {
  // ✅ Good — パスパラメータをバリデーション
  const id = z.string().uuid().safeParse(params.id);
  if (!id.success) notFound();

  // ❌ Bad — そのままDBクエリに使う（SQL インジェクションの可能性 → ORM を使う）
  // db.query(`SELECT * FROM products WHERE id = '${params.id}'`);

  // ✅ Good — ORM（Prisma など）を使う（プレースホルダーで安全）
  const product = await db.products.findUnique({ where: { id: id.data } });
};
```

## Content Security Policy（CSP）

```tsx
// next.config.js — CSP ヘッダーの設定
const cspHeader = `
  default-src 'self';
  script-src 'self' 'nonce-{NONCE}';
  style-src 'self' 'nonce-{NONCE}';
  img-src 'self' data: https://cdn.example.com;
  connect-src 'self' https://api.example.com;
  frame-ancestors 'none';
`.replace(/\n/g, '');

// middleware.ts — nonce を生成して CSP を設定
import { NextResponse, type NextRequest } from 'next/server';
import crypto from 'crypto';

export function middleware(request: NextRequest) {
  const nonce = crypto.randomBytes(16).toString('base64');
  const response = NextResponse.next();

  response.headers.set(
    'Content-Security-Policy',
    cspHeader.replace(/{NONCE}/g, nonce)
  );

  return response;
}
```

## セキュリティチェックリスト

```
□ dangerouslySetInnerHTML に未サニタイズの値を渡していない
□ target="_blank" に rel="noopener noreferrer" を付けている
□ URL のプロトコルを検証している（javascript: を弾く）
□ NEXT_PUBLIC_ の環境変数に秘密情報を入れていない
□ 認証トークンは HttpOnly Cookie で管理している
□ console.log に機密情報（パスワード・カード番号等）を出力していない
□ URL パラメータ・クエリストリングをバリデーションしている
□ 外部ライブラリの依存関係を定期的に監査している（npm audit）
□ Zod などでサーバーからのレスポンスを検証している
```
