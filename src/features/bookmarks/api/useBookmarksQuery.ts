'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'
import type { PaginatedResponse, Post } from '@/features/posts/types'

export const bookmarksKeys = {
  all: ['bookmarks'] as const,
  list: (page: number, categoryId: number) =>
    [...bookmarksKeys.all, 'list', { page, categoryId }] as const,
}

export function useBookmarksQuery(page: number, categoryId: number) {
  return useQuery({
    queryKey: bookmarksKeys.list(page, categoryId),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/bookmark?page=${page}&category_id=${categoryId}`
      )
      return data
    },
  })
}
