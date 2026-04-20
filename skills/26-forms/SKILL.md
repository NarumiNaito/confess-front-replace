---
name: 26-forms
description: react-hook-form・フォーム・バリデーション・Zod・Controller・useFieldArray・Server Actionsとのフォーム連携を実装・レビューするとき
---

フォームは状態管理・バリデーション・エラーハンドリング・UX の全てが絡む複雑な領域。
react-hook-form（パフォーマンス）× Zod（型安全なバリデーション）で解決する。

## なぜ react-hook-form + Zod か

```
react-hook-form のメリット：
- 非制御コンポーネントベース → onChange でも再レンダリングが起きない
- バリデーションのタイミング制御（onBlur, onChange, onSubmit）
- isSubmitting, errors, isDirty など状態管理が充実

Zod のメリット：
- スキーマ定義からTypeScript型を自動生成（DRY）
- ランタイムバリデーション（APIレスポンス検証にも使える）
- 複雑なバリデーション（パスワード一致チェックなど）を型安全に書ける
```

## 基本的なセットアップ

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// 1. スキーマ定義（バリデーションルールと型が一体化）
const SignUpSchema = z.object({
  name: z
    .string()
    .min(1, '名前を入力してください')
    .max(50, '50文字以内で入力してください'),
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('有効なメールアドレスを入力してください'),
  password: z
    .string()
    .min(8, '8文字以上で入力してください')
    .regex(/[A-Z]/, '大文字を1文字以上含めてください')
    .regex(/[0-9]/, '数字を1文字以上含めてください'),
  confirmPassword: z.string().min(1, '確認用パスワードを入力してください'),
}).refine(
  data => data.password === data.confirmPassword,
  {
    message: 'パスワードが一致しません',
    path: ['confirmPassword'], // エラーをどのフィールドに紐付けるか
  }
);

// 2. 型を自動生成（手動定義不要）
type SignUpForm = z.infer<typeof SignUpSchema>;

// 3. コンポーネント
const SignUpPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    setError,
    reset,
    watch,
  } = useForm<SignUpForm>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onBlur', // バリデーションのタイミング（onBlur / onChange / onSubmit）
  });

  const onSubmit = async (data: SignUpForm) => {
    try {
      await api.signUp(data);
      reset(); // 成功したらフォームをリセット
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_TAKEN') {
        // サーバーエラーを特定のフィールドにセット
        setError('email', {
          type: 'server',
          message: 'このメールアドレスは既に使用されています',
        });
      } else {
        // ルートエラー（フォーム全体のエラー）
        setError('root', { message: '登録に失敗しました。再度お試しください' });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* ルートエラーの表示 */}
      {errors.root && <p className="error">{errors.root.message}</p>}

      <div>
        <label htmlFor="name">名前</label>
        <input id="name" {...register('name')} aria-invalid={!!errors.name} />
        {errors.name && <p role="alert">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="email">メールアドレス</label>
        <input id="email" type="email" {...register('email')} />
        {errors.email && <p role="alert">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="password">パスワード</label>
        <input id="password" type="password" {...register('password')} />
        {errors.password && <p role="alert">{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="confirmPassword">パスワード確認</label>
        <input id="confirmPassword" type="password" {...register('confirmPassword')} />
        {errors.confirmPassword && <p role="alert">{errors.confirmPassword.message}</p>}
      </div>

      <button type="submit" disabled={isSubmitting || !isDirty}>
        {isSubmitting ? '送信中...' : '登録'}
      </button>
    </form>
  );
};
```

## Controller — カスタムコンポーネントを統合する

`register` が使えない（DOM の input 要素でない）カスタムコンポーネントには `Controller` を使う。

```tsx
import { Controller } from 'react-hook-form';

const ProfileForm = () => {
  const { control, handleSubmit } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* カスタム Select コンポーネント */}
      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <CustomSelect
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      {/* DatePicker など */}
      <Controller
        name="birthDate"
        control={control}
        render={({ field }) => (
          <DatePicker
            selected={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
    </form>
  );
};
```

## useWatch — 特定フィールドをリアルタイムに監視する

```tsx
import { useWatch } from 'react-hook-form';

const Form = () => {
  const { control, register } = useForm<FormValues>();

  // ❌ Bad — watch() は全フィールドを購読する（余計な再レンダリングが起きる）
  const allValues = watch();

  // ✅ Good — 特定フィールドだけ購読
  const plan = useWatch({ control, name: 'plan' });
  const [firstName, lastName] = useWatch({ control, name: ['firstName', 'lastName'] });

  // 条件付きフィールドの表示
  return (
    <form>
      <select {...register('plan')}>
        <option value="individual">個人</option>
        <option value="enterprise">法人</option>
      </select>

      {/* plan が enterprise のときだけ表示 */}
      {plan === 'enterprise' && (
        <div>
          <label>会社名</label>
          <input {...register('companyName')} />
        </div>
      )}

      {/* 派生値の表示 */}
      <p>フルネーム: {firstName} {lastName}</p>
    </form>
  );
};
```

## 再利用可能なフィールドコンポーネント

```tsx
import { useFormContext, Controller, Path, FieldValues, Control } from 'react-hook-form';

// 型安全なフィールドコンポーネント
type TextFieldProps<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: React.InputHTMLAttributes<HTMLInputElement>['type'];
};

const TextField = <T extends FieldValues>({
  name,
  label,
  placeholder,
  type = 'text',
}: TextFieldProps<T>) => {
  const { register, formState: { errors } } = useFormContext<T>();
  const error = errors[name];

  return (
    <div>
      <label htmlFor={String(name)}>{label}</label>
      <input
        id={String(name)}
        type={type}
        placeholder={placeholder}
        aria-invalid={!!error}
        {...register(name)}
      />
      {error?.message && (
        <p role="alert" className="error">
          {String(error.message)}
        </p>
      )}
    </div>
  );
};

// FormProvider で useFormContext を使う
const SignUpForm = () => {
  const methods = useForm<SignUpForm>({ resolver: zodResolver(SignUpSchema) });

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <TextField<SignUpForm> name="name" label="名前" />
        <TextField<SignUpForm> name="email" label="メールアドレス" type="email" />
        <TextField<SignUpForm> name="password" label="パスワード" type="password" />
        <button type="submit">登録</button>
      </form>
    </FormProvider>
  );
};
```

## 動的フィールドリスト（useFieldArray）

```tsx
import { useFieldArray } from 'react-hook-form';

const TaskListSchema = z.object({
  tasks: z.array(z.object({
    title: z.string().min(1, 'タイトルを入力してください'),
    priority: z.enum(['low', 'medium', 'high']),
  })).min(1, 'タスクを1件以上追加してください'),
});

type TaskListForm = z.infer<typeof TaskListSchema>;

const TaskListForm = () => {
  const { control, register, handleSubmit, formState: { errors } } = useForm<TaskListForm>({
    resolver: zodResolver(TaskListSchema),
    defaultValues: { tasks: [{ title: '', priority: 'medium' }] },
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'tasks',
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {fields.map((field, index) => (
        <div key={field.id}> {/* field.id を key に使う（index は使わない）*/}
          <input {...register(`tasks.${index}.title`)} />
          {errors.tasks?.[index]?.title && (
            <p>{errors.tasks[index].title?.message}</p>
          )}
          <select {...register(`tasks.${index}.priority`)}>
            <option value="low">低</option>
            <option value="medium">中</option>
            <option value="high">高</option>
          </select>
          <button type="button" onClick={() => remove(index)}>削除</button>
        </div>
      ))}

      {errors.tasks?.root && <p>{errors.tasks.root.message}</p>}

      <button type="button" onClick={() => append({ title: '', priority: 'medium' })}>
        タスクを追加
      </button>
      <button type="submit">保存</button>
    </form>
  );
};
```

## Next.js Server Actions との連携

```tsx
// actions/signup.ts
'use server';
import { SignUpSchema } from '@/schemas/auth';

export const signUpAction = async (prevState: unknown, formData: FormData) => {
  const result = SignUpSchema.safeParse(Object.fromEntries(formData));

  if (!result.success) {
    return { success: false, errors: result.error.flatten().fieldErrors };
  }

  try {
    await db.users.create({ data: result.data });
    return { success: true };
  } catch (err) {
    return { success: false, errors: { root: ['登録に失敗しました'] } };
  }
};

// Client Component
'use client';
import { useFormState } from 'react-dom';
import { signUpAction } from '@/actions/signup';

const SignUpForm = () => {
  const [state, formAction] = useFormState(signUpAction, null);

  return (
    <form action={formAction}>
      <input name="name" />
      {state?.errors?.name && <p>{state.errors.name[0]}</p>}
      <input name="email" type="email" />
      {state?.errors?.email && <p>{state.errors.email[0]}</p>}
      <button type="submit">登録</button>
    </form>
  );
};
```
