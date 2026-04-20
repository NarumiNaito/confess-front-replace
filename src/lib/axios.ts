import Axios from 'axios'

export const axios = Axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  withCredentials: true,
  withXSRFToken: true,
})

axios.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (Axios.isAxiosError(error)) {
      const status = error.response?.status

      if (status === 401) {
        // Zustand の認証状態クリアは各機能側で処理
        // middleware.ts がログインページへリダイレクト
      } else if (status === 404) {
        if (typeof window !== 'undefined') {
          window.location.href = '/not-found'
        }
      } else if (status !== undefined && status >= 500) {
        // Sentry への送信は sentry.ts の設定で自動処理
        // トースト通知は各機能側で処理
      }
    }
    return Promise.reject(error)
  }
)
