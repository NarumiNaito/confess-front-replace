'use client'

import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Container from '@mui/material/Container'
import Button from '@mui/material/Button'
import { IconButton } from '@mui/material'
import GitHubIcon from '@mui/icons-material/GitHub'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { styled } from '@mui/material/styles'

interface AppFooterProps {
  isProtected?: boolean
}

export default function AppFooter({ isProtected = false }: AppFooterProps) {
  const router = useRouter()

  const footerItems = isProtected
    ? [
        { name: '利用規約', path: '/terms' },
        { name: 'プライバシーポリシー', path: '/privacy-policy' },
      ]
    : [
        { name: '利用規約', path: '/terms' },
        { name: 'プライバシーポリシー', path: '/privacy-policy' },
      ]

  const logoHref = isProtected ? '/mypage' : '/'

  return (
    <AppBar position="sticky">
      <Container sx={{ Bottom: 0, padding: 2, mt: 1 }}>
        <Box>
          <FooterLinksBox justifyContent="center">
            {footerItems.map((item, id) => (
              <Button onClick={() => router.push(item.path)} color="inherit" key={id}>
                {item.name}
              </Button>
            ))}
            <Button href="mailto:confess-customer-contact@gmail.com" color="inherit">
              お問合せ
            </Button>
          </FooterLinksBox>
          <Link href={logoHref}>
            <Typography variant="h6" sx={{ fontFamily: 'cursive', color: 'white' }}>懺悔の館</Typography>
          </Link>
          <Typography>
            ©since 2024 懺悔の館
            <IconButton color="inherit" size="large" href="https://github.com/NarumiNaito/confess-front" aria-label="GitHub" sx={{ alignSelf: 'center' }}>
              <GitHubIcon />
            </IconButton>
          </Typography>
        </Box>
      </Container>
    </AppBar>
  )
}

// --- Styled Components ---

const FooterLinksBox = styled(Box)({
  display: 'block',
})
