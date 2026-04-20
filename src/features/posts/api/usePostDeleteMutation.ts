'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { postsKeys } from './usePostsQuery'

export function usePostDeleteMutation() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (id: number) => {
      await axios.delete('api/posts/delete', { data: { id } })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postsKeys.all })
      router.push('/mypage/register')
    },
    onError: () => {
      showToast('削除に失敗しました', 'error')
    },
  })
}
