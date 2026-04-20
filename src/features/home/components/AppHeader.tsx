'use client'

import * as React from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Menu from '@mui/material/Menu'
import MenuIcon from '@mui/icons-material/Menu'
import Container from '@mui/material/Container'
import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import MenuItem from '@mui/material/MenuItem'
import NotificationsIcon from '@mui/icons-material/Notifications'
import { Badge } from '@mui/material'
import AccountCircle from '@mui/icons-material/AccountCircle'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { styled } from '@mui/material/styles'
import ChurchIcon from '@mui/icons-material/Church'
import CelebrationIcon from '@mui/icons-material/Celebration'
import { useAuthStore } from '@/stores/auth'
import { useLogoutMutation } from '@/features/auth/api/useLogoutMutation'
import { useNotificationCountQuery } from '@/features/notifications/api/useNotificationsQuery'

const myPages = [
  { name: 'みんなの懺悔', path: '/mypage', icon: <ChurchIcon /> },
  { name: '成就した懺悔', path: '/mypage/fulfillment', icon: <CelebrationIcon /> },
]

export default function AppHeader() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()
  const { data: notificationData } = useNotificationCountQuery()
  const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(null)
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null)

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorElNav(event.currentTarget)
  const handleCloseNavMenu = () => setAnchorElNav(null)
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorElUser(event.currentTarget)
  const handleCloseUserMenu = () => setAnchorElUser(null)

  const handleLogout = () => {
    handleCloseUserMenu()
    logoutMutation.mutate()
  }

  const notificationCount = notificationData?.count ?? 0

  const settings = [
    { name: '懺悔する', clickEvent: () => { router.push('/mypage/register'); handleCloseUserMenu() } },
    { name: '懺悔一覧', clickEvent: () => { router.push('/mypage/register'); handleCloseUserMenu() } },
    { name: 'ブックマーク一覧', clickEvent: () => { router.push('/bookmark'); handleCloseUserMenu() } },
    { name: 'アカウント編集', clickEvent: () => { router.push(`/profile`); handleCloseUserMenu() } },
    { name: 'ログアウト', clickEvent: handleLogout },
  ]

  return (
    <AppBar position="sticky">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <DesktopLogoBox>
            <Link href="/mypage">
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
              sx={{ display: { xs: 'block', md: 'none' } }}
            >
              {myPages.map((page, i) => (
                <MenuItem key={i} onClick={handleCloseNavMenu}>
                  <Button onClick={() => router.push(page.path)} sx={{ textAlign: 'center', color: '#fff' }} startIcon={page.icon}>
                    {page.name}
                  </Button>
                </MenuItem>
              ))}
            </Menu>
            <MobileLogoBox>
              <Link href="/mypage">
                <Typography variant="h6" sx={{ fontFamily: 'cursive', color: 'white' }}>懺悔の館</Typography>
              </Link>
            </MobileLogoBox>
          </MobileMenuBox>

          <DesktopNavBox>
            {myPages.map((page, i) => (
              <Button key={i} onClick={() => router.push(page.path)} sx={{ my: 2, m: 1, color: '#fff' }} startIcon={page.icon}>
                {page.name}
              </Button>
            ))}
          </DesktopNavBox>

          <Box paddingRight={1}>
            <IconButton onClick={() => router.push('/notification')} color="inherit">
              <Tooltip title="通知">
                <Badge badgeContent={notificationCount} color="error">
                  {notificationCount > 0 ? <NotificationsIcon color="warning" /> : <NotificationsIcon />}
                </Badge>
              </Tooltip>
            </IconButton>
          </Box>

          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="マイページ">
              <Button
                onClick={handleOpenUserMenu}
                sx={{ p: 0, color: 'white', textTransform: 'none' }}
                startIcon={
                  user?.image
                    ? <img src={user.image} alt="userIcon" style={{ width: 24, height: 24, borderRadius: '50%' }} />
                    : <AccountCircle />
                }
              >
                {user?.name}
              </Button>
            </Tooltip>
            <Menu
              sx={{ mt: '45px' }}
              id="menu-appbar-user"
              anchorEl={anchorElUser}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {settings.map((setting, i) => (
                <MenuItem key={i} onClick={() => setting.clickEvent()}>
                  <Typography sx={{ textAlign: 'center' }}>{setting.name}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>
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
  marginRight: theme.spacing(1),
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}))

const HeaderTitle = styled(Typography)(({ theme }) => ({
  marginRight: theme.spacing(2),
  display: 'none',
  fontFamily: 'YuMincho',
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
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}))

const DesktopNavBox = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: 'none',
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}))
