'use client'

import { Box, Container, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'

export default function TermsPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <SectionBox component="section">
        <ContentContainer>
          <Typography color="error" variant="h4" component="h4" sx={{ m: 5, fontFamily: 'cursive', fontStyle: 'italic' }}>
            TermsOfService
          </Typography>
          <Box>
            <Box m={1}>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>
                この利用規約（以下、「本規約」といいます。）は、懺悔の館（以下、「当方」といいます。）がこのウェブサイト上で提供するサービス（以下、「本サービス」といいます。）の利用条件を定めるものです。登録ユーザーの皆さま（以下、「ユーザー」といいます。）には、本規約に従って、本サービスをご利用いただきます。
              </Typography>
            </Box>
            <Box m={1}>
              <Typography sx={{ fontSize: 15, color: 'info.main', textAlign: 'left' }}>第12条（準拠法・裁判管轄）</Typography>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>規約の解釈にあたっては、日本法を準拠法とします。</Typography>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>本サービスに関して紛争が生じた場合には、当方の本店所在地を管轄する裁判所を専属的合意管轄とします。</Typography>
            </Box>
          </Box>
        </ContentContainer>
      </SectionBox>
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

const SectionBox = styled(Box)({
  bgcolor: 'rgba(255, 255, 255, 0.12)',
  display: 'flex',
  overflow: 'hidden',
}) as typeof Box

const ContentContainer = styled(Container)({
  marginTop: 40,
  marginBottom: 40,
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
})

const FooterBox = styled(Box)({
  marginTop: 'auto',
  width: '100%',
}) as typeof Box
