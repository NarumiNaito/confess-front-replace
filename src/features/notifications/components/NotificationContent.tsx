'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { Button, Divider, Pagination, Tooltip } from '@mui/material'
import { AccountCircle } from '@mui/icons-material'
import { styled } from '@mui/material/styles'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import angel from '@/assets/angel.jpg'
import { useNotificationsQuery } from '@/features/notifications/api/useNotificationsQuery'
import { axios } from '@/lib/axios'

export default function NotificationContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)

  const { data } = useNotificationsQuery(page)
  const notifications = data?.data ?? []
  const pageCount = data?.last_page ?? 1

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(`/notification?page=${newPage}`)
  }

  const commentNotification = async (post: any) => {
    const id = post.comment_id
    const state = {
      id: post.post.id,
      content: post.post.content,
      image: post.image,
      name: post.post.user.name,
      category_name: post.post.category.category_name,
    }
    await axios.post(`api/comments/update/notification/${id}`)
    router.push(`/comment?post_id=${post.post.id}&state=${encodeURIComponent(JSON.stringify(state))}`)
  }

  const forgiveNotification = async (post: any) => {
    const id = post.forgive_id
    const state = {
      id: post.user.id,
      content: post.post.content,
      image: post.image,
      name: post.post.user.name,
      category_name: post.post.category.category_name,
    }
    await axios.post(`api/forgives/update/notification/${id}`)
    router.push(`/fulfillment/my?post_id=${post.post.id}&state=${encodeURIComponent(JSON.stringify(state))}`)
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <HeroBox mb={8}>
          <motion.div initial={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} whileInView={{ opacity: 1, y: 0 }}>
            <Typography color="error" variant="h5" sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>
              神より通知一覧
            </Typography>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} transition={{ duration: 1 }} whileInView={{ opacity: 1, y: 0 }}>
            <Typography variant="subtitle1" sx={{ fontFamily: 'cursive', position: 'relative', zIndex: 2 }}>
              Notification List
            </Typography>
          </motion.div>
        </HeroBox>
      </Box>

      <CenteredBox>
        <Grid sx={{ width: 800 }}>
          {notifications.map((post) => (
            <Grid key={post.id} xs={12} sm={6}>
              <UserBox>
                <UserInfoRow>
                  <Tooltip title={post.user.name}>
                    <Button
                      onClick={() => router.push(`/detail/${post.user.id}`)}
                      color="inherit"
                      sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center', fontSize: 20 }}
                      startIcon={
                        post.userImage
                          ? <img src={post.userImage} alt="userIcon" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                          : <AccountCircle sx={{ width: 32, height: 32 }} />
                      }
                    >
                      {post.user.name}
                    </Button>
                  </Tooltip>
                  <Typography variant="subtitle1">より下記懺悔に対して</Typography>
                </UserInfoRow>
              </UserBox>
              <NotificationItemBox>
                <Typography m={1} whiteSpace="pre-line" variant="h6">
                  {post.post.content}
                </Typography>
                <NotificationActionBox>
                  {post.type === 'comment' ? (
                    <>
                      <Button
                        onClick={() => commentNotification(post)}
                        color="inherit"
                        sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center', fontSize: 20 }}
                      >
                        コメント
                      </Button>
                      <Typography variant="subtitle1">をいただきました</Typography>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={() => forgiveNotification(post)}
                        color="inherit"
                        sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center', fontSize: 20 }}
                      >
                        赦す
                      </Button>
                      <Typography variant="subtitle1">をいただきました</Typography>
                    </>
                  )}
                </NotificationActionBox>
                <DateText variant="subtitle1">
                  {format(new Date(post.user.updated_at), 'yyyy年M月d日')}
                </DateText>
                <Divider />
              </NotificationItemBox>
            </Grid>
          ))}
        </Grid>
      </CenteredBox>

      <PaginationBox justifyContent="center">
        <Pagination hidePrevButton hideNextButton page={page} onChange={handleChangePage} count={pageCount} boundaryCount={1} />
      </PaginationBox>
    </>
  )
}

// --- Styled Components ---

const HeroBox = styled(Box)({
  fontStyle: 'italic',
  position: 'relative',
  backgroundImage: `url(${angel.src})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  color: '#fff',
  padding: '7rem',
  borderRadius: '8px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 'inherit',
    zIndex: 1,
  },
  zIndex: 2,
})

const CenteredBox = styled(Box)({
  flexGrow: 1,
  overflow: 'hidden',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'center',
  paddingLeft: 24,
  paddingRight: 24,
})

const UserBox = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
})

const UserInfoRow = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
})

const NotificationItemBox = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 8,
  height: '100%',
  marginBottom: 40,
})

const NotificationActionBox = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'row',
  gap: 16,
})

const DateText = styled(Typography)({
  marginLeft: 'auto',
})

const PaginationBox = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  paddingBottom: 16,
})
