'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'
import type { UserProfile } from '@/features/profile/types'

export const profileKeys = {
  all: ['profile'] as const,
  current: () => [...profileKeys.all, 'current'] as const,
}

export function useProfileQuery() {
  return useQuery({
    queryKey: profileKeys.current(),
    queryFn: async () => {
      const { data } = await axios.get<UserProfile[]>('api/user')
      return data[0]
    },
  })
}
