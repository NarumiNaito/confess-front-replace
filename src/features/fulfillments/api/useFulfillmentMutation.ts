'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { axios } from '@/lib/axios'
import { useToastStore } from '@/stores/toast'
import { fulfillmentsKeys } from './useFulfillmentsQuery'

interface NotificationUpdateInput {
  id: number
  type: 'comment' | 'forgive'
}

export function useNotificationReadMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.show)

  return useMutation({
    mutationFn: async ({ id, type }: NotificationUpdateInput) => {
      if (type === 'comment') {
        await axios.post(`api/comments/update/notification/${id}`)
      } else {
        await axios.post(`api/forgives/update/notification/${id}`)
      }
    },
    onError: () => {
      showToast('通知の更新に失敗しました', 'error')
    },
  })
}
