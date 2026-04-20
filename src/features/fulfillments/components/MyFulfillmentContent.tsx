'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import { Button, Divider, Tooltip } from '@mui/material'
import { AccountCircle } from '@mui/icons-material'
import { styled } from '@mui/material/styles'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { useFulfillmentsQuery } from '@/features/fulfillments/api/useFulfillmentsQuery'
import type { Post } from '@/features/posts/types'
import angels from '@/assets/angels.jpg'

interface Props {
  postId: string
  post?: Post
}

export default function MyFulfillmentContent({ postId, post }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)

  const { data } = useFulfillmentsQuery(postId, page)
  const fulfillments = data?.data ?? []
  const pageCount = data?.last_page ?? 1

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(`/fulfillment/my?post_id=${postId}&page=${newPage}${post ? `&state=${encodeURIComponent(JSON.stringify(post))}` : ''}`)
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <HeroBox mb={8}>
          <motion.div initial={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} whileInView={{ opacity: 1, y: 0 }}>
            <Typography color="error" variant="h5" sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>
              神より赦しを得た懺悔
            </Typography>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} transition={{ duration: 1 }} whileInView={{ opacity: 1, y: 0 }}>
            <Typography variant="subtitle1" sx={{ fontFamily: 'cursive', position: 'relative', zIndex: 2 }}>
              Confession with forgiveness
            </Typography>
          </motion.div>
        </HeroBox>
      </Box>

      {post && (
        <PostBox>
          <Grid sx={{ width: 900 }}>
            <PostContentBox>
              <Box sx={{ mb: 5, display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}>
                <Button
                  color="inherit"
                  sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center', fontSize: 20 }}
                  startIcon={
                    post.image
                      ? <img src={post.image} alt="userIcon" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                      : <AccountCircle sx={{ width: 32, height: 32 }} />
                  }
                >
                  {post.name}
                </Button>
              </Box>
              <Typography mt={3} variant="h6" component="div" color="error">「{post.category_name}」</Typography>
              <Typography m={1} whiteSpace="pre-line" variant="h6">{post.content}</Typography>
              <Divider sx={{ mt: 3 }} />
            </PostContentBox>
          </Grid>
        </PostBox>
      )}

      <CenteredBox>
        <Grid sx={{ width: 900 }}>
          <Box sx={{ mb: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h5">赦した人一覧</Typography>
          </Box>
          {fulfillments.map((item, id) => (
            <Grid key={id} size={{ xs: 12, sm: 6 }}>
              <FulfillmentItemBox>
                <FulfillmentMetaBox>
                  <Tooltip title={item.name}>
                    <Button
                      onClick={() => router.push(`/detail/${item.user_id}`)}
                      color="inherit"
                      sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center', fontSize: 20 }}
                      startIcon={
                        item.image
                          ? <img src={item.image} alt="userIcon" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                          : <AccountCircle sx={{ width: 32, height: 32 }} />
                      }
                    >
                      {item.name}
                    </Button>
                  </Tooltip>
                  <Typography variant="subtitle1">{format(new Date(item.created_at), 'yyyy年M月d日')}</Typography>
                </FulfillmentMetaBox>
                <Divider />
              </FulfillmentItemBox>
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
  backgroundImage: `url(${angels.src})`,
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

const PostBox = styled(Box)({
  flexGrow: 1,
  overflow: 'hidden',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'center',
  paddingLeft: 24,
  paddingRight: 24,
})

const PostContentBox = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 8,
  height: '100%',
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

const FulfillmentItemBox = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 8,
  height: '100%',
  marginBottom: 16,
})

const FulfillmentMetaBox = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  gap: 16,
  alignItems: 'center',
  justifyContent: 'space-between',
})

const PaginationBox = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  padding: 56,
})
