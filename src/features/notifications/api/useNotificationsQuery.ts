'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'

export interface NotificationItem {
  id: number
  user_id: string
  post_id: string
  forgive_id: number
  comment_id: number
  content: string
  name: string
  image: string
  created_at: string
  updated_at: string
  type: string
  postName: string
  userImage: string
  user: {
    id: number
    name: string
    updated_at: string
  }
  post: {
    id: number
    content: string
    user: {
      name: string
    }
    category: {
      category_name: string
    }
  }
}

interface PaginatedNotifications {
  data: NotificationItem[]
  last_page: number
}

export const notificationsKeys = {
  all: ['notifications'] as const,
  list: (page: number) => [...notificationsKeys.all, 'list', { page }] as const,
  count: () => [...notificationsKeys.all, 'count'] as const,
}

export function useNotificationsQuery(page: number) {
  return useQuery({
    queryKey: notificationsKeys.list(page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedNotifications>(
        `api/notifications?page=${page}`
      )
      return data
    },
  })
}

export function useNotificationCountQuery() {
  return useQuery({
    queryKey: notificationsKeys.count(),
    queryFn: async () => {
      const { data } = await axios.get<{ count: number }>('api/notifications/count')
      return data
    },
  })
}
