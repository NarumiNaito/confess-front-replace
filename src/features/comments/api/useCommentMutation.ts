'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { commentsKeys } from './useCommentsQuery'

interface CommentInput {
  content: string
  post_id: number
}

interface CommentDeleteInput {
  id: number
  post_id: string
}

export function useCommentMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: CommentInput) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/comments/register', data)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: commentsKeys.myComments(String(variables.post_id), 1),
      })
    },
    onError: () => {
      showToast('コメントの投稿に失敗しました', 'error')
    },
  })
}

export function useCommentDeleteMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async (data: CommentDeleteInput) => {
      await axios.delete('api/comments/delete', { data })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: commentsKeys.myComments(variables.post_id, 1),
      })
    },
    onError: () => {
      showToast('コメントの削除に失敗しました', 'error')
    },
  })
}
