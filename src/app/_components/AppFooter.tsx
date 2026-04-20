'use client'

import { useAuthStore } from '@/stores/auth'
import Footer from '@/components/footer/Footer'
import AuthFooter from '@/components/footer/AuthFooter'

export function AppFooter() {
  const user = useAuthStore((state) => state.user)
  // ログイン済み: Footer（myPage用）、未ログイン: AuthFooter（公開用）
  return user ? <Footer /> : <AuthFooter />
}
