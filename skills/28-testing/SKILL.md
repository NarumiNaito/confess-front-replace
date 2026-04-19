---
name: 28-testing
description: テスト・Testing Library・MSW・renderHook・vitest・jestを書く・レビューするとき。クエリ優先順位・userEvent・カスタムフックのテスト方法を確認する
---

テストの目的は「実装の詳細を検証すること」ではなく「ユーザーの体験を検証すること」。
Testing Library の哲学：**ユーザーがコードを使うのと同じ方法でテストする**。

## 基本方針

```tsx
// ❌ Bad — 実装詳細に依存（クラス名・内部状態を直接テスト）
const { container } = render(<Button />);
expect(container.querySelector('.btn-primary')).toBeInTheDocument();
expect(component.state.isLoading).toBe(false);

// ✅ Good — ユーザーが見るもの・操作するものをテスト
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('送信ボタンをクリックすると成功メッセージが表示される', async () => {
  const user = userEvent.setup();
  render(<ContactForm />);

  await user.type(screen.getByLabelText('名前'), '田中太郎');
  await user.type(screen.getByLabelText('メールアドレス'), 'tanaka@example.com');
  await user.click(screen.getByRole('button', { name: '送信' }));

  await waitFor(() => {
    expect(screen.getByText('送信が完了しました')).toBeInTheDocument();
  });
});
```

## クエリの優先順位

```tsx
// Testing Library 推奨の優先順位（高い方が良い）
// アクセシビリティツリーに近いクエリほど優先される

// 1. getByRole — 最優先（アクセシビリティツリーで取得）
screen.getByRole('button', { name: '送信' });
screen.getByRole('textbox', { name: 'メールアドレス' });
screen.getByRole('heading', { level: 1, name: 'ログイン' });
screen.getByRole('checkbox', { name: '利用規約に同意する' });
screen.getByRole('combobox', { name: '都道府県' });

// 2. getByLabelText — フォームフィールド
screen.getByLabelText('パスワード');
screen.getByLabelText(/名前/i); // 正規表現も使える

// 3. getByPlaceholderText — placeholder がある場合
screen.getByPlaceholderText('メールアドレスを入力');

// 4. getByText — テキスト内容
screen.getByText('ログイン');
screen.getByText(/ようこそ、.+さん/); // 正規表現

// 5. getByDisplayValue — 現在の値
screen.getByDisplayValue('田中太郎');

// 6. getByAltText — img の alt 属性
screen.getByAltText('プロフィール写真');

// 7. getByTitle — title 属性（最終手段）
screen.getByTitle('閉じる');

// 8. getByTestId — 最終手段（他の方法でとれないとき）
// ❌ これに頼りすぎるのは設計の問題
screen.getByTestId('submit-button');

// 存在確認・非存在確認
expect(screen.getByText('成功')).toBeInTheDocument();
expect(screen.queryByText('エラー')).not.toBeInTheDocument(); // なければ null を返す
await screen.findByText('非同期で表示されるテキスト'); // 非同期で現れるまで待つ
```

## userEvent vs fireEvent

```tsx
// ❌ fireEvent — 低レベルのイベントだけ発火（実際のブラウザ操作と異なる）
fireEvent.click(button);
fireEvent.change(input, { target: { value: 'hello' } });

// ✅ userEvent — 実際のユーザー操作をシミュレート（推奨）
const user = userEvent.setup();

// タイプ（フォーカス・キー入力・ブラー を含む）
await user.type(input, 'hello');

// クリア してからタイプ
await user.clear(input);
await user.type(input, '新しい値');

// クリック
await user.click(button);

// キーボード操作
await user.keyboard('{Enter}');
await user.keyboard('{Tab}');

// セレクト
await user.selectOptions(select, 'option-value');

// ホバー
await user.hover(element);
```

## MSW でAPIをモックする

テスト環境で実際の HTTP リクエストをインターセプトしてモックレスポンスを返す。

```tsx
// npm install msw --save-dev

// mocks/handlers.ts — モックの定義
import { http, HttpResponse } from 'msw';

export const handlers = [
  // GET リクエスト
  http.get('/api/users/:id', ({ params }) => {
    return HttpResponse.json({
      id: params.id,
      name: '田中太郎',
      email: 'tanaka@example.com',
    });
  }),

  // POST リクエスト
  http.post('/api/users', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { id: '123', ...body },
      { status: 201 }
    );
  }),

  // エラーケース
  http.get('/api/users/not-found', () => {
    return HttpResponse.json({ message: 'User not found' }, { status: 404 });
  }),

  // ネットワークエラー
  http.get('/api/users/error', () => {
    return HttpResponse.error();
  }),
];

// mocks/server.ts — Node.js 環境のセットアップ（テスト用）
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

// vitest.setup.ts または jest.setup.ts
import { server } from '@/mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers()); // テストごとにリセット
afterAll(() => server.close());

// テスト内でハンドラを上書き
test('エラー時にエラーメッセージが表示される', async () => {
  server.use(
    http.get('/api/users/:id', () =>
      HttpResponse.json({ message: 'Server Error' }, { status: 500 })
    )
  );

  render(<UserProfile userId="1" />);

  await waitFor(() => {
    expect(screen.getByText('エラーが発生しました')).toBeInTheDocument();
  });
});
```

## カスタムフックのテスト

```tsx
import { renderHook, act, waitFor } from '@testing-library/react';

// ✅ renderHook でカスタムフックを独立してテスト
test('useCounter が正しく動作する', () => {
  const { result } = renderHook(() => useCounter(10));

  // 初期値の確認
  expect(result.current.count).toBe(10);

  // act でアクションをラップ（state 更新を同期的に完了させる）
  act(() => result.current.increment());
  expect(result.current.count).toBe(11);

  act(() => result.current.decrement());
  expect(result.current.count).toBe(10);

  act(() => result.current.reset());
  expect(result.current.count).toBe(10);
});

// TanStack Query を使うフックのテスト
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,           // テストで retryしない
      gcTime: Infinity,       // テスト中にキャッシュが消えないようにする
    },
  },
});

const createWrapper = () => {
  const queryClient = createTestQueryClient();
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

test('useUser がデータを正しく返す', async () => {
  // MSW がモックレスポンスを返す
  const { result } = renderHook(() => useUser('1'), {
    wrapper: createWrapper(),
  });

  // 最初は loading 状態
  expect(result.current.isLoading).toBe(true);

  // データが返ってくるまで待つ
  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.name).toBe('田中太郎');
});

test('useUser がエラーを正しく処理する', async () => {
  server.use(
    http.get('/api/users/:id', () =>
      HttpResponse.json({ message: 'Not found' }, { status: 404 })
    )
  );

  const { result } = renderHook(() => useUser('not-found'), {
    wrapper: createWrapper(),
  });

  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error?.message).toContain('404');
});
```

## テストの構造（AAA パターン）

```tsx
// Arrange（準備）→ Act（操作）→ Assert（検証）
test('フォーム送信が成功したら成功メッセージが表示される', async () => {
  // Arrange — テストの準備
  const user = userEvent.setup();
  render(<SignUpForm />);

  // Act — ユーザーの操作
  await user.type(screen.getByLabelText('メールアドレス'), 'test@example.com');
  await user.type(screen.getByLabelText('パスワード'), 'Password123');
  await user.click(screen.getByRole('button', { name: '登録' }));

  // Assert — 結果の検証
  await waitFor(() => {
    expect(screen.getByText('登録が完了しました')).toBeInTheDocument();
  });
  expect(screen.queryByRole('form')).not.toBeInTheDocument(); // フォームが消えた
});
```

## テストすべきこと・すべきでないこと

```tsx
// ✅ テストすべきこと
// - ユーザーの操作（クリック・入力・フォーム送信）
// - 条件によって表示が変わるコンポーネント（isLoading, isError, isEmpty）
// - 計算・変換ロジック（lib/order.ts の calcOrderTotal など）
// - カスタムフック（useCounter, useUser など）
// - エラーケース（API エラー・バリデーションエラー）

// ❌ テストしなくていいこと
// - CSS のクラス名（実装詳細）
// - コンポーネントの内部 state（実装詳細）
// - snapshot テスト（変更のたびに壊れる・意味が薄い）
// - 外部ライブラリの動作（react-hook-form のバリデーションなど）
// - 型チェック（TypeScript が担当する）
```

## カスタム render ヘルパー

共通 Provider を毎回書かなくて済むようにする。

```tsx
// test-utils.tsx
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterContext } from 'next/dist/shared/lib/router-context';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const AllProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {/* 他のProviderもここに追加 */}
      {children}
    </QueryClientProvider>
  );
};

// render をラップ
const customRender = (ui: React.ReactElement, options?: RenderOptions) =>
  render(ui, { wrapper: AllProviders, ...options });

// re-export
export * from '@testing-library/react';
export { customRender as render };

// テストでの使い方
import { render, screen } from '@/test-utils'; // カスタムrenderを使う

test('...', () => {
  render(<MyComponent />); // Provider が自動で付く
});
```
