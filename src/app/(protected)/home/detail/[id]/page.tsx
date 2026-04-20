'use client'

import React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'
import HomeDetailContent from '@/features/posts/components/HomeDetailContent'
import { useParams, useSearchParams } from 'next/navigation'
import type { Post } from '@/features/posts/types'

function HomeDetailInner() {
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

  return <HomeDetailContent userId={userId} initialPost={initialPost} />
}

export default function HomeDetailPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <MainContainer maxWidth="lg" component="main">
        <React.Suspense fallback={null}>
          <HomeDetailInner />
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
