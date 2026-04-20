'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

export function useLogoutMutation() {
  const router = useRouter()
  const clearUser = useAuthStore((state) => state.clearUser)
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async () => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/user/logout')
    },
    onSuccess: () => {
      clearUser()
      router.push('/')
    },
    onError: () => {
      showToast('ログアウトに失敗しました', 'error')
    },
  })
}
