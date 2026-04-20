'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'

export interface FulfillmentItem {
  id: number
  user_id: number
  post_id: number
  content: string
  name: string
  image: string
  created_at: string
  updated_at: string
}

interface PaginatedFulfillments {
  data: FulfillmentItem[]
  last_page: number
}

export const fulfillmentsKeys = {
  all: ['fulfillments'] as const,
  list: (postId: string | undefined, page: number) =>
    [...fulfillmentsKeys.all, 'list', postId, { page }] as const,
}

export function useFulfillmentsQuery(postId: string | undefined, page: number) {
  return useQuery({
    queryKey: fulfillmentsKeys.list(postId, page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedFulfillments>(
        `api/forgives/index/${postId}?page=${page}`
      )
      return data
    },
    enabled: !!postId,
  })
}
