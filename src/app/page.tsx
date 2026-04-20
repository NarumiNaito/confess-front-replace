'use client'

import Box from '@mui/material/Box'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'
import TopContent from './_components/TopContent'

export default function TopPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <TopContent />
      <FooterBox component="footer">
        <AppFooter isProtected={false} />
      </FooterBox>
    </PageBox>
  )
}

import { styled } from '@mui/material/styles'

const PageBox = styled(Box)({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
})

const FooterBox = styled(Box)({
  marginTop: 'auto',
  width: '100%',
}) as typeof Box
