'use client'

import { useMutation } from '@tanstack/react-query'
import { axios } from '@/lib/axios'

interface ForgiveToggleInput {
  post_id: number
  is_forgive: boolean
}

export function useForgiveToggleMutation() {
  return useMutation({
    mutationFn: async (data: ForgiveToggleInput) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/forgives/toggle', data)
    },
  })
}
