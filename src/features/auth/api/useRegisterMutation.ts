'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useAuthStore, type AuthUser } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import type { InputsRegister } from '@/features/auth/types'

export function useRegisterMutation() {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: InputsRegister) => {
      await axios.get('sanctum/csrf-cookie')
      const { data: user } = await axios.post<AuthUser>('api/register', {
        name: data.name,
        email: data.email,
        password: data.password,
      })
      return user
    },
    onSuccess: (user) => {
      setUser(user)
      router.push('/mypage')
    },
    onError: (error: unknown) => {
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 410) {
        showToast('入力されたメールアドレスは既に登録されています。', 'error')
      } else {
        showToast('何かしらのエラーが発生しました。もう一度お試し下さい。', 'error')
      }
    },
  })
}
