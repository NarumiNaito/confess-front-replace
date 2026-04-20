'use client'

import * as React from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Button from '@mui/material/Button'
import { IconButton, MenuItem, Toolbar, Typography } from '@mui/material'
import Menu from '@mui/material/Menu'
import MenuIcon from '@mui/icons-material/Menu'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { styled } from '@mui/material/styles'
import PeopleAltIcon from '@mui/icons-material/PeopleAlt'
import ChurchIcon from '@mui/icons-material/Church'
import CelebrationIcon from '@mui/icons-material/Celebration'
import LoginIcon from '@mui/icons-material/Login'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import { axios } from '@/lib/axios'
import { useAuthStore } from '@/stores/auth'

const pages = [
  { name: 'みんなの懺悔', path: '/home', icon: <ChurchIcon /> },
  { name: '成就した懺悔', path: '/fulfillment', icon: <CelebrationIcon /> },
]

const navItems = [
  { name: '新規登録', path: '/register', icon: <PersonAddIcon /> },
  { name: 'ログイン', path: '/login', icon: <LoginIcon /> },
]

export default function AppAuthHeader() {
  const router = useRouter()
  const setUser = useAuthStore((state) => state.setUser)
  const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(null)
  const [anchorElItem, setAnchorElItem] = React.useState<null | HTMLElement>(null)

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorElNav(event.currentTarget)
  const handleCloseNavMenu = () => setAnchorElNav(null)
  const handleOpenItemMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorElItem(event.currentTarget)
  const handleCloseItemMenu = () => setAnchorElItem(null)

  const handleGuestLogin = async () => {
    await axios.get('sanctum/csrf-cookie')
    const { data } = await axios.post('api/login', { email: 'welcome@guest.com', password: 'welcome4649' })
    setUser(data)
    router.push('/mypage')
  }

  return (
    <AppBar position="sticky">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <DesktopLogoBox>
            <Link href="/">
              <Typography variant="h6" sx={{ fontFamily: 'cursive', color: 'white' }}>懺悔の館</Typography>
            </Link>
          </DesktopLogoBox>
          <HeaderTitle variant="h5" noWrap component="a">
            信じる者は救われる
          </HeaderTitle>

          <MobileMenuBox>
            <IconButton size="large" aria-controls="menu-appbar" aria-haspopup="true" onClick={handleOpenNavMenu} color="inherit">
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: 'block', lg: 'none' } }}
            >
              {pages.map((page, i) => (
                <MenuItem key={i} onClick={handleCloseNavMenu}>
                  <Button onClick={() => router.push(page.path)} sx={{ color: '#fff', textAlign: 'center' }} startIcon={page.icon}>
                    {page.name}
                  </Button>
                </MenuItem>
              ))}
            </Menu>
            <MobileLogoBox>
              <Link href="/">
                <Typography variant="h6" sx={{ fontFamily: 'cursive', color: 'white' }}>懺悔の館</Typography>
              </Link>
            </MobileLogoBox>
          </MobileMenuBox>

          <MobileNavItemBox>
            <IconButton size="large" aria-controls="menu-appbar-item" aria-haspopup="true" onClick={handleOpenItemMenu} color="inherit">
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar-item"
              anchorEl={anchorElItem}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              open={Boolean(anchorElItem)}
              onClose={handleCloseItemMenu}
              sx={{ display: { xs: 'block', lg: 'none' } }}
            >
              {navItems.map((item, i) => (
                <MenuItem key={i} onClick={handleCloseItemMenu}>
                  <Button onClick={() => router.push(item.path)} sx={{ color: '#fff', textAlign: 'center' }} startIcon={item.icon}>
                    {item.name}
                  </Button>
                </MenuItem>
              ))}
              <Button type="button" onClick={handleGuestLogin} sx={{ color: '#fff', textAlign: 'center' }} startIcon={<PeopleAltIcon />}>
                ゲストログイン
              </Button>
            </Menu>
          </MobileNavItemBox>

          <DesktopNavBox>
            {pages.map((page, i) => (
              <Button key={i} onClick={() => router.push(page.path)} sx={{ color: '#fff' }} startIcon={page.icon}>
                {page.name}
              </Button>
            ))}
          </DesktopNavBox>

          <DesktopNavItemBox>
            {navItems.map((item, i) => (
              <Button key={i} onClick={() => router.push(item.path)} sx={{ color: '#fff' }} startIcon={item.icon}>
                {item.name}
              </Button>
            ))}
            <Button type="button" onClick={handleGuestLogin} sx={{ color: '#fff' }} startIcon={<PeopleAltIcon />}>
              ゲストログイン
            </Button>
          </DesktopNavItemBox>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

// --- Styled Components ---

const DesktopLogoBox = styled(Box)(({ theme }) => ({
  display: 'none',
  marginRight: theme.spacing(1),
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}))

const MobileLogoBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  marginRight: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}))

const HeaderTitle = styled(Typography)(({ theme }) => ({
  fontFamily: 'YuMincho',
  marginRight: theme.spacing(2),
  display: 'none',
  fontWeight: 100,
  letterSpacing: '.2rem',
  color: 'inherit',
  textDecoration: 'none',
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
})) as typeof Typography

const MobileMenuBox = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: 'flex',
  [theme.breakpoints.up('lg')]: {
    display: 'none',
  },
}))

const MobileNavItemBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  [theme.breakpoints.up('lg')]: {
    display: 'none',
  },
}))

const DesktopNavBox = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: 'none',
  [theme.breakpoints.up('lg')]: {
    display: 'flex',
  },
}))

const DesktopNavItemBox = styled(Box)(({ theme }) => ({
  display: 'none',
  [theme.breakpoints.up('lg')]: {
    display: 'flex',
  },
}))
