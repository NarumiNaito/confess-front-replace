'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'

export interface Comment {
  id: number
  user_id: string
  post_id: string
  content: string
  name: string
  image: string
  created_at: string
  updated_at: string
}

interface PaginatedComments {
  data: Comment[]
  last_page: number
}

export const commentsKeys = {
  all: ['comments'] as const,
  postComments: (postId: string | undefined, page: number) =>
    [...commentsKeys.all, 'post', postId, { page }] as const,
  myComments: (postId: string | undefined, page: number) =>
    [...commentsKeys.all, 'my', postId, { page }] as const,
}

export function usePublicCommentsQuery(postId: string | undefined, page: number) {
  return useQuery({
    queryKey: commentsKeys.postComments(postId, page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedComments>(
        `api/comments/show/${postId}?page=${page}`
      )
      return data
    },
    enabled: !!postId,
  })
}

export function useMyCommentsQuery(postId: string | undefined, page: number) {
  return useQuery({
    queryKey: commentsKeys.myComments(postId, page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedComments>(
        `api/comments/index/${postId}?page=${page}`
      )
      return data
    },
    enabled: !!postId,
  })
}
