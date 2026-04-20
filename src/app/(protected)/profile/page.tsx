'use client'

import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppHeader from '@/features/home/components/AppHeader'
import AppFooter from '@/features/home/components/AppFooter'
import ProfileContent from '@/features/profile/components/ProfileContent'

export default function ProfilePage() {
  return (
    <PageBox>
      <AppHeader />
      <MainContainer maxWidth="lg" component="main">
        <ProfileContent />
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
