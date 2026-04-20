'use client'

import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { styled } from '@mui/material/styles'
import AppHeader from '@/features/home/components/AppHeader'
import AppFooter from '@/features/home/components/AppFooter'
import DeleteForm from '@/features/auth/components/DeleteForm'
import { useProfileQuery } from '@/features/profile/api/useProfileQuery'

function DeletePageContent() {
  const { data: profile } = useProfileQuery()
  const userId = profile?.id !== undefined ? String(profile.id) : undefined

  return <DeleteForm userId={userId} />
}

export default function DeletePage() {
  return (
    <PageBox>
      <AppHeader />
      <MainContainer maxWidth="lg" component="main">
        <DeletePageContent />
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
