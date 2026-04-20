'use client'

import { Box, Container, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import AppAuthHeader from '@/features/home/components/AppAuthHeader'
import AppFooter from '@/features/home/components/AppFooter'

export default function PrivacyPolicyPage() {
  return (
    <PageBox>
      <AppAuthHeader />
      <SectionBox component="section">
        <ContentContainer>
          <Typography color="error" variant="h4" component="h4" sx={{ m: 5, fontFamily: 'cursive', fontStyle: 'italic' }}>
            PrivacyPolicy
          </Typography>
          <Box>
            <Box m={1}>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>
                懺悔の館（以下、「当方」といいます。）は、本ウェブサイト上で提供するサービス（以下、「本サービス」といいます。）における、ユーザーの個人情報の取扱いについて、以下のとおりプライバシーポリシー（以下、「本ポリシー」といいます。）を定めます。
              </Typography>
            </Box>
            <Box m={1}>
              <Typography sx={{ fontSize: 15, color: 'info.main', textAlign: 'left' }}>第1条（個人情報）</Typography>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>
                「個人情報」とは、個人情報保護法にいう「個人情報」を指すものとし、生存する個人に関する情報であって、当該情報に含まれる氏名、生年月日、住所、電話番号、連絡先その他の記述等により特定の個人を識別できる情報及び容貌、指紋、声紋にかかるデータ、及び健康保険証の保険者番号などの当該情報単体から特定の個人を識別できる情報（個人識別情報）を指します。
              </Typography>
            </Box>
            <Box m={1}>
              <Typography sx={{ fontSize: 15, color: 'info.main', textAlign: 'left' }}>第10条（お問い合わせ窓口）</Typography>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>本ポリシーに関するお問い合わせは、下記の窓口までお願いいたします。</Typography>
            </Box>
            <Box m={1}>
              <Typography sx={{ textAlign: 'left', fontSize: 15 }}>
                <a href="mailto:confess-customer-contact@gmail.com" style={{ textDecoration: 'none', color: 'inherit' }}>
                  confess-customer-contact@gmail.com
                </a>
              </Typography>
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
