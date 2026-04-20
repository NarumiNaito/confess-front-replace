'use client'

import { useQuery } from '@tanstack/react-query'
import { axios } from '@/lib/axios'
import type { PaginatedResponse, Post } from '@/features/posts/types'

export const postsKeys = {
  all: ['posts'] as const,
  publicList: (page: number, categoryId: number) =>
    [...postsKeys.all, 'public', 'list', { page, categoryId }] as const,
  myList: (page: number, categoryId: number) =>
    [...postsKeys.all, 'my', 'list', { page, categoryId }] as const,
  myPostList: (page: number) =>
    [...postsKeys.all, 'my', 'post-list', { page }] as const,
  userPosts: (userId: string | undefined, page: number) =>
    [...postsKeys.all, 'user', userId, { page }] as const,
  homeUserPosts: (userId: string | undefined, page: number) =>
    [...postsKeys.all, 'home-user', userId, { page }] as const,
  fulfillment: (page: number, categoryId: number) =>
    [...postsKeys.all, 'fulfillment', { page, categoryId }] as const,
  homeFulfillment: (page: number, categoryId: number) =>
    [...postsKeys.all, 'home-fulfillment', { page, categoryId }] as const,
}

export function usePublicPostsQuery(page: number, categoryId: number) {
  return useQuery({
    queryKey: postsKeys.publicList(page, categoryId),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts?page=${page}&category_id=${categoryId}`
      )
      return data
    },
  })
}

export function useMyPostsQuery(page: number, categoryId: number) {
  return useQuery({
    queryKey: postsKeys.myList(page, categoryId),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/myIndex?page=${page}&category_id=${categoryId}`
      )
      return data
    },
  })
}

export function useMyPostListQuery(page: number) {
  return useQuery({
    queryKey: postsKeys.myPostList(page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/show?page=${page}`
      )
      return data
    },
  })
}

export function useUserPostsQuery(userId: string | undefined, page: number) {
  return useQuery({
    queryKey: postsKeys.userPosts(userId, page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/userIndex/${userId}?page=${page}`
      )
      return data
    },
    enabled: !!userId,
  })
}

export function useHomeUserPostsQuery(userId: string | undefined, page: number) {
  return useQuery({
    queryKey: postsKeys.homeUserPosts(userId, page),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/homeUserIndex/${userId}?page=${page}`
      )
      return data
    },
    enabled: !!userId,
  })
}

export function useFulfillmentPostsQuery(page: number, categoryId: number) {
  return useQuery({
    queryKey: postsKeys.fulfillment(page, categoryId),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/fulfillment?page=${page}&category_id=${categoryId}`
      )
      return data
    },
  })
}

export function useHomeFulfillmentPostsQuery(page: number, categoryId: number) {
  return useQuery({
    queryKey: postsKeys.homeFulfillment(page, categoryId),
    queryFn: async () => {
      const { data } = await axios.get<PaginatedResponse<Post>>(
        `api/posts/homeFulfillment?page=${page}&category_id=${categoryId}`
      )
      return data
    },
  })
}
