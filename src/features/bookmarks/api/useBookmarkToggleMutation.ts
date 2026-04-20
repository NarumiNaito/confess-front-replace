'use client'

import { useMutation } from '@tanstack/react-query'
import { axios } from '@/lib/axios'

interface BookmarkToggleInput {
  post_id: number
  is_bookmarks: boolean
}

export function useBookmarkToggleMutation() {
  return useMutation({
    mutationFn: async (data: BookmarkToggleInput) => {
      await axios.get('sanctum/csrf-cookie')
      await axios.post('api/bookmarks/toggle', data)
    },
  })
}
