'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useAuthStore, type AuthUser } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import type { InputsLogin } from '@/features/auth/types'

export function useLoginMutation() {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (credentials: InputsLogin) => {
      await axios.get('sanctum/csrf-cookie')
      const { data } = await axios.post<AuthUser>('api/login', credentials)
      return data
    },
    onSuccess: (user) => {
      setUser(user)
      router.push('/mypage')
    },
    onError: (error: unknown) => {
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 401) {
        showToast('ログインに失敗しました。もう一度お試し下さい。', 'error')
      } else {
        showToast('何かしらのエラーが発生しました。もう一度お試し下さい。', 'error')
      }
    },
  })
}
