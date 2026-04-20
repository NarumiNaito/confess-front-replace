import { type NextRequest, NextResponse } from 'next/server'

const protectedPaths = ['/mypage', '/home', '/post', '/bookmark', '/notification', '/profile', '/fulfillment', '/comment', '/detail']
const authPaths = ['/login', '/register']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 認証状態の確認（Sanctum は cookie ベースのため XSRF-TOKEN の存在で簡易チェック）
  const isAuthenticated = request.cookies.has('XSRF-TOKEN') || request.cookies.has('laravel_session')

  const isProtectedPath = protectedPaths.some((path) => pathname.startsWith(path))
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path))

  if (isProtectedPath && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (isAuthPath && isAuthenticated) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
