'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

interface DeleteAccountInput {
  id: string | undefined
  email: string
  password: string
}

export function useDeleteAccountMutation() {
  const router = useRouter()
  const clearUser = useAuthStore((state) => state.clearUser)
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: DeleteAccountInput) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.delete('api/user/delete', { data })
    },
    onSuccess: () => {
      clearUser()
      router.push('/')
    },
    onError: (error: unknown) => {
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 404) {
        showToast('メールアドレスが一致しません。もう一度お試し下さい。', 'error')
      } else if (status === 405) {
        showToast('パスワードが一致しません。もう一度お試し下さい。', 'error')
      } else {
        showToast('何かしらのエラーが発生しました。', 'error')
      }
    },
  })
}
