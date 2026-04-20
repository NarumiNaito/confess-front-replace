'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import { Button, Divider, Tooltip, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from '@mui/material'
import CommentIcon from '@mui/icons-material/Comment'
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism'
import { AccountCircle } from '@mui/icons-material'
import { styled } from '@mui/material/styles'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { useHomeFulfillmentPostsQuery } from '@/features/posts/api/usePostsQuery'
import { categoryItems } from '@/data/Category'
import { type ForgiveState, type Post } from '@/features/posts/types'
import SkeletonLoading from '@/components/loading/SkeletonLoading'
import easter from '@/assets/easter.jpg'

export default function HomeFulfillmentContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)
  const categoryId = parseInt(searchParams.get('category_id') || '0', 10)

  const { data, isLoading } = useHomeFulfillmentPostsQuery(page, categoryId)
  const posts = data?.data ?? []
  const pageCount = data?.last_page ?? 1
  const total = (data as any)?.total

  const [open, setOpen] = React.useState(false)
  const [forgiveState, setForgiveState] = React.useState<ForgiveState>({})

  React.useEffect(() => {
    if (posts.length > 0) {
      const forgiveInit: ForgiveState = posts.reduce((acc: ForgiveState, post: Post) => {
        acc[post.id] = {
          forgive: post.is_like || false,
          forgiveCount: post.forgives_count || 0,
        }
        return acc
      }, {})
      setForgiveState(forgiveInit)
    }
  }, [data])

  const handleChange = (event: SelectChangeEvent<number>) => {
    router.push(`/home/fulfillment?page=1&category_id=${event.target.value}`)
  }

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(`/home/fulfillment?page=${newPage}&category_id=${categoryId}`)
  }

  const handleClick = (catId: number) => {
    router.push(`/home/fulfillment?page=1&category_id=${catId}`)
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <HeroBox mb={2}>
          <motion.div initial={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} whileInView={{ opacity: 1, x: 0 }}>
            <Typography color="error" variant="h5" sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>
              成就した懺悔
            </Typography>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} transition={{ duration: 1 }} whileInView={{ opacity: 1, x: 0 }}>
            <Typography variant="subtitle1" sx={{ fontFamily: 'cursive', mb: 5, position: 'relative', zIndex: 2 }}>
              Fulfilled Confession
            </Typography>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} transition={{ duration: 1.5 }} whileInView={{ opacity: 1, y: 0 }}>
            <Typography sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>神より赦しを得て成就した懺悔一覧</Typography>
          </motion.div>
        </HeroBox>

        <MobileCategoryBox>
          <Button sx={{ mr: 6 }} color="error" onClick={() => setOpen(true)}>カテゴリー検索</Button>
          <Box>
            <FormControl sx={{ minWidth: 150 }} size="small">
              <InputLabel id="category-mobile-label">カテゴリー</InputLabel>
              <Select
                labelId="category-mobile-label"
                id="category-mobile"
                label="カテゴリー"
                open={open}
                onClose={() => setOpen(false)}
                onOpen={() => setOpen(true)}
                onChange={handleChange}
                value={categoryId}
              >
                {categoryItems.map((category, id) => (
                  <MenuItem
                    key={id}
                    value={id}
                    onClick={() => handleClick(category.id)}
                    sx={{
                      transition: 'all 0.3s',
                      backgroundColor: categoryId === category.id ? '#1976d2' : 'transparent',
                      color: categoryId === category.id ? '#fff' : 'inherit',
                    }}
                  >
                    {category.category_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </MobileCategoryBox>

        <DesktopCategoryBox>
          {categoryItems.map((category, id) => (
            <Box key={id} sx={{ flexDirection: 'row', gap: 3, overflow: 'auto' }}>
              <Chip
                onClick={() => handleClick(category.id)}
                size="medium"
                label={category.category_name}
                icon={category.icon}
                sx={{
                  transition: 'all 0.3s',
                  backgroundColor: categoryId === category.id && categoryId ? '#1976d2' : 'transparent',
                  color: categoryId === category.id && categoryId ? '#fff' : 'inherit',
                }}
              />
            </Box>
          ))}
        </DesktopCategoryBox>

        <Typography variant="h5" sx={{ m: 5, fontFamily: 'cursive' }}>
          {total} Number of Confession
        </Typography>
      </Box>

      {isLoading ? (
        <SkeletonLoading />
      ) : (
        <CenteredBox>
          <Grid sx={{ width: 800 }}>
            {posts.map((post, id) => (
              <Grid key={id} size={{ xs: 12, sm: 6 }}>
                <PostItemBox>
                  <Typography mt={3} variant="h6" component="div" color="error">「{post.category_name}」</Typography>
                  <Typography m={1} whiteSpace="pre-line" variant="h6">{post.content}</Typography>
                  <ActionRelativeBox>
                    <ActionAbsoluteBox>
                      <Tooltip title="赦す">
                        <Button
                          color="inherit"
                          component="label"
                          variant="outlined"
                          sx={{ mr: 1 }}
                          tabIndex={-1}
                          size="small"
                          startIcon={<VolunteerActivismIcon />}
                        >
                          ({forgiveState[post.id]?.forgiveCount || 0})
                        </Button>
                      </Tooltip>
                      <Tooltip title="コメント">
                        <Button
                          onClick={() =>
                            router.push(
                              `/home/comment/${post.id}?state=${encodeURIComponent(JSON.stringify(post))}`
                            )
                          }
                          component="label"
                          variant="outlined"
                          color="inherit"
                          tabIndex={-1}
                          size="small"
                          startIcon={<CommentIcon />}
                        >
                          ({post.comment_count})
                        </Button>
                      </Tooltip>
                    </ActionAbsoluteBox>
                  </ActionRelativeBox>
                  <PostMetaBox>
                    <Tooltip title={post.name}>
                      <Button
                        onClick={() =>
                          router.push(
                            `/home/detail/${post.user_id}?state=${encodeURIComponent(JSON.stringify(post))}`
                          )
                        }
                        color="inherit"
                        sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center', fontSize: 20 }}
                        startIcon={
                          post.image
                            ? <img src={post.image} alt="userIcon" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                            : <AccountCircle sx={{ width: 32, height: 32 }} />
                        }
                      >
                        {post.name}
                      </Button>
                    </Tooltip>
                    <Typography variant="subtitle1">
                      {format(new Date(post.created_at), 'yyyy年M月d日')}
                    </Typography>
                  </PostMetaBox>
                </PostItemBox>
                <Divider />
              </Grid>
            ))}
          </Grid>
        </CenteredBox>
      )}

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
  backgroundImage: `url(${easter.src})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  color: '#fff',
  padding: '6rem',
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

const MobileCategoryBox = styled(Box)(({ theme }) => ({
  display: 'block',
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}))

const DesktopCategoryBox = styled(Box)(({ theme }) => ({
  display: 'none',
  flexDirection: 'row',
  width: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 32,
  marginTop: 24,
  overflow: 'auto',
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}))

const CenteredBox = styled(Box)({
  flexGrow: 1,
  overflow: 'hidden',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'center',
  paddingLeft: 24,
  paddingRight: 24,
})

const PostItemBox = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 8,
  height: '100%',
})

const ActionRelativeBox = styled(Box)({
  position: 'relative',
  marginBottom: 24,
})

const ActionAbsoluteBox = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  position: 'absolute',
  right: 0,
})

const PostMetaBox = styled(Box)({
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
