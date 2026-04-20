'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { postsKeys } from './usePostsQuery'
import type { PostInputs } from '@/features/posts/types'

export function usePostMutation() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: PostInputs) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/posts/register', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postsKeys.all })
      router.push('/mypage')
    },
    onError: () => {
      showToast('投稿に失敗しました', 'error')
    },
  })
}
