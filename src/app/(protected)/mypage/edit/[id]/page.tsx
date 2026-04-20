'use client'

import React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppHeader from '@/features/home/components/AppHeader'
import AppFooter from '@/features/home/components/AppFooter'
import PostEditForm from '@/features/posts/components/PostEditForm'
import { useParams, useSearchParams } from 'next/navigation'

function PostEditInner() {
  const params = useParams()
  const searchParams = useSearchParams()
  const postId = Number(params.id)

  let initialCategoryId: string | undefined
  let initialContent: string | undefined

  const stateParam = searchParams.get('state')
  if (stateParam) {
    try {
      const state = JSON.parse(decodeURIComponent(stateParam))
      initialCategoryId = state.category_id !== undefined ? String(state.category_id) : undefined
      initialContent = state.content
    } catch {
      // ignore parse error
    }
  }

  return (
    <PostEditForm
      postId={postId}
      initialCategoryId={initialCategoryId}
      initialContent={initialContent}
    />
  )
}

export default function PostEditPage() {
  return (
    <PageBox>
      <AppHeader />
      <MainContainer maxWidth="lg" component="main">
        <React.Suspense fallback={null}>
          <PostEditInner />
        </React.Suspense>
      </MainContainer>
      <FooterBox component="footer">
        <AppFooter isProtected={true} />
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
