'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { profileKeys } from './useProfileQuery'

interface ProfileUpdateInput {
  id: number
  name: string
  file?: File | null
}

export function useProfileUpdateMutation() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async ({ id, name, file }: ProfileUpdateInput) => {
      const formData = new FormData()
      formData.append('id', String(id))
      formData.append('name', name)
      if (file) {
        formData.append('image', file)
      }
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/user/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all })
      router.push('/mypage')
    },
    onError: (error: unknown) => {
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 422) {
        showToast('画像サイズが大きすぎます。2MBまでの別の画像でお試しください。', 'error')
      } else {
        showToast('更新に失敗しました', 'error')
      }
    },
  })
}
