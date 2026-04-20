'use client'

import Box from '@mui/material/Box'
import { styled } from '@mui/material/styles'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'
import RegisterForm from '@/features/auth/components/RegisterForm'

export default function RegisterPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <RegisterForm />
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

const FooterBox = styled(Box)({
  marginTop: 'auto',
  width: '100%',
}) as typeof Box
