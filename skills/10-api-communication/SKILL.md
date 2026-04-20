---
name: 10-api-communication
description: fetch・axios・APIクライアント・interceptors・JWT・Bearer token・トークンリフレッシュを実装・レビューするとき。グローバルエラーハンドリングと認証フローを確認する
---

## APIクライアントの基本設計

各コンポーネントで直接 fetch/axios を叩くのは禁止。必ず集約したクライアント経由で通信する。

```ts
// lib/apiClient.ts
import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})
```

---

## Request Interceptor — JWT自動付与

すべてのリクエストに Authorization ヘッダーを自動で付与する。

```ts
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// tokenStorage — アクセストークンをメモリで管理（XSS対策でlocalStorageより安全）
// ⚠️ ページリロードでトークンは消える → リフレッシュトークン（HttpOnly Cookie）で再取得する設計
// 起動時に /auth/refresh を叩いてアクセストークンを復元するのがセット
let _accessToken: string | null = null

export const tokenStorage = {
  getAccessToken: () => _accessToken,
  setAccessToken: (token: string) => { _accessToken = token },
  clear: () => { _accessToken = null },
}

// アプリ起動時（_app.tsx / layout.tsx）でトークンを復元する
// export const initAuth = async () => {
//   try {
//     const { data } = await axios.post('/auth/refresh', {}, { withCredentials: true })
//     tokenStorage.setAccessToken(data.accessToken)
//   } catch {
//     // リフレッシュトークンも切れていれば未ログイン状態のまま
//   }
// }
```

---

## Response Interceptor — グローバルエラー処理 + トークンリフレッシュ

401 発生時にリフレッシュトークンで自動再取得し、失敗したリクエストをリトライする。

```ts
let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token!)
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // error.config は ネットワークエラー等で undefined になりうる
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    if (!original) return Promise.reject(error)

    // ── 401: トークンリフレッシュ ──────────────────────────────
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        // リフレッシュ中の他リクエストはキューに積んで待機
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return apiClient(original)
        })
      }

      original._retry = true
      isRefreshing = true

      try {
        // リフレッシュトークンはHttpOnly Cookieに入っている前提
        const { data } = await axios.post<{ accessToken: string }>(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {},
          { withCredentials: true } // Cookie送信
        )
        tokenStorage.setAccessToken(data.accessToken)
        processQueue(null, data.accessToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        return apiClient(original)
      } catch (refreshError) {
        processQueue(refreshError)
        tokenStorage.clear()
        window.location.href = '/login' // リフレッシュ失敗 → ログアウト
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    // ── 403: 権限なし ─────────────────────────────────────────
    if (error.response?.status === 403) {
      // router.push('/forbidden') や toast 通知
      console.error('権限がありません')
    }

    // ── 5xx: サーバーエラー ────────────────────────────────────
    if (error.response?.status && error.response.status >= 500) {
      // toast.error('サーバーエラーが発生しました')
      // Sentry.captureException(error)
    }

    // ── ネットワークエラー（response なし）─────────────────────
    if (!error.response) {
      // toast.error('ネットワークに接続できません')
    }

    return Promise.reject(error)
  }
)
```

---

## 型安全なAPIレイヤー

```ts
// lib/api/users.ts — ドメインごとにファイルを分ける
import { z } from 'zod'
import { apiClient } from '@/lib/apiClient'

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
})

type User = z.infer<typeof UserSchema>

export const usersApi = {
  getUser: async (id: string): Promise<User> => {
    const { data } = await apiClient.get(`/users/${id}`)
    return UserSchema.parse(data) // ランタイムバリデーション
  },

  updateUser: async (id: string, body: Partial<User>): Promise<User> => {
    const { data } = await apiClient.patch(`/users/${id}`, body)
    return UserSchema.parse(data)
  },
}

// 使う側（コンポーネントは直接apiClientを叩かない）
const { data } = useQuery({
  queryKey: ['user', id],
  queryFn: () => usersApi.getUser(id),
})
```

---

## アンチパターン検出

```
❌ 各コンポーネントで直接 fetch/axios を呼ぶ → 指摘（apiClient経由に統一）
❌ Authorization ヘッダーを各リクエストに手書き → 指摘（interceptorで一元化）
❌ 401時にリフレッシュなしでログインページにリダイレクト → 指摘
❌ アクセストークンをlocalStorageに保存 → 指摘（XSSで盗まれる。メモリ管理を推奨）
❌ タイムアウト設定なし → 指摘
❌ APIレスポンスをZodで検証していない → 指摘
```
