'use client'

import React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppHeader from '@/features/home/components/AppHeader'
import AppFooter from '@/features/home/components/AppFooter'
import UserDetailContent from '@/features/posts/components/UserDetailContent'
import { useParams, useSearchParams } from 'next/navigation'
import type { Post } from '@/features/posts/types'

function DetailInner() {
  const params = useParams()
  const searchParams = useSearchParams()
  const userId = String(params.id)

  let initialPost: Post | undefined
  const stateParam = searchParams.get('state')
  if (stateParam) {
    try {
      initialPost = JSON.parse(decodeURIComponent(stateParam))
    } catch {
      // ignore
    }
  }

  return <UserDetailContent userId={userId} initialPost={initialPost} />
}

export default function DetailPage() {
  return (
    <PageBox>
      <AppHeader />
      <MainContainer maxWidth="lg" component="main">
        <React.Suspense fallback={null}>
          <DetailInner />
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
