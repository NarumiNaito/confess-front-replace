'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { postsKeys } from './usePostsQuery'

interface PostUpdateInput {
  id: number
  category_id: string
  content: string
}

export function usePostUpdateMutation() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: PostUpdateInput) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/posts/update', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postsKeys.all })
      router.push('/mypage/register')
    },
    onError: () => {
      showToast('更新に失敗しました', 'error')
    },
  })
}
