'use client'

import { useAuthStore } from '@/stores/auth'
import Header from '@/components/header/Header'
import AuthHeader from '@/components/header/AuthHeader'

export function AppHeader() {
  const user = useAuthStore((state) => state.user)
  // ログイン済み: Header（myPage用）、未ログイン: AuthHeader（公開用）
  return user ? <Header /> : <AuthHeader />
}
