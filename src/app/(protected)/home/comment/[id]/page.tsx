'use client'

import React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'
import HomeCommentContent from '@/features/posts/components/HomeCommentContent'
import { useParams, useSearchParams } from 'next/navigation'
import type { Post } from '@/features/posts/types'

function HomeCommentInner() {
  const params = useParams()
  const searchParams = useSearchParams()
  const postId = String(params.id)

  let post: Post | undefined
  const stateParam = searchParams.get('state')
  if (stateParam) {
    try {
      post = JSON.parse(decodeURIComponent(stateParam))
    } catch {
      // ignore
    }
  }

  return <HomeCommentContent postId={postId} post={post} />
}

export default function HomeCommentPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <MainContainer maxWidth="lg" component="main">
        <React.Suspense fallback={null}>
          <HomeCommentInner />
        </React.Suspense>
      </MainContainer>
      <FooterBox component="footer">
        <AppFooter isProtected={false} />
      </FooterBox>
    </PageBox>
  )
}

const PageBox = styled(Box)({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
})

const MainContainer = styled(Container)({
  display: 'flex',
  flexDirection: 'column',
  marginTop: 28,
  marginBottom: 28,
  gap: 16,
}) as typeof Container

const FooterBox = styled(Box)({
  marginTop: 'auto',
  width: '100%',
}) as typeof Box
