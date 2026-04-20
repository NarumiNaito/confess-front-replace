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
import { usePublicCommentsQuery } from '@/features/comments/api/useCommentsQuery'
import type { Post } from '@/features/posts/types'
import revival from '@/assets/revival.jpg'

interface Props {
  postId: string
  post?: Post
}

export default function HomeCommentContent({ postId, post }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)

  const { data } = usePublicCommentsQuery(postId, page)
  const comments = data?.data ?? []
  const pageCount = data?.last_page ?? 1

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(
      `/home/comment/${postId}?page=${newPage}${post ? `&state=${encodeURIComponent(JSON.stringify(post))}` : ''}`
    )
  }

  return (
    <>
      <Box sx={{ mb: 5, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <HeroBox>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <Typography color="error" variant="h5" sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>
              迷える子羊への助言
            </Typography>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            transition={{ duration: 1 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: 'cursive', position: 'relative', zIndex: 2 }}>
              Advice on Confession
            </Typography>
          </motion.div>
        </HeroBox>

        {post && (
          <PostBox>
            <Grid sx={{ width: 900 }}>
              <PostContentBox>
                <Typography mt={5} variant="h6" component="div" color="error">
                  「{post.category_name}」
                </Typography>
                <Typography m={1} whiteSpace="pre-line" variant="h6">
                  {post.content}
                </Typography>
                <PostMetaRow>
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
                  <Typography variant="subtitle1">
                    {format(new Date(post.updated_at), 'yyyy年M月d日')}
                  </Typography>
                </PostMetaRow>
                <Divider />
              </PostContentBox>
            </Grid>
          </PostBox>
        )}
      </Box>

      <CenteredBox>
        <Grid sx={{ width: 800 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Box my={7}>
              <Typography variant="h5">コメント一覧</Typography>
            </Box>
          </Box>
          {comments.map((comment, id) => (
            <Grid key={id} size={{ xs: 12, sm: 6 }}>
              <CommentItemBox>
                <Typography m={1} whiteSpace="pre-line" variant="h6">
                  {comment.content}
                </Typography>
                <CommentMetaBox>
                  <Tooltip title={comment.name}>
                    <Button
                      onClick={() => router.push(`/home/detail/${comment.user_id}`)}
                      color="inherit"
                      sx={{ textTransform: 'none', display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center', fontSize: 20 }}
                      startIcon={
                        comment.image
                          ? <img src={comment.image} alt="userIcon" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                          : <AccountCircle sx={{ width: 32, height: 32 }} />
                      }
                    >
                      {comment.name}
                    </Button>
                  </Tooltip>
                  <Typography variant="subtitle1">
                    {format(new Date(comment.created_at), 'yyyy年M月d日')}
                  </Typography>
                </CommentMetaBox>
                <Divider />
              </CommentItemBox>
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
  backgroundImage: `url(${revival.src})`,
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

const PostMetaRow = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  gap: 16,
  alignItems: 'center',
  justifyContent: 'space-between',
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

const CommentItemBox = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 8,
  height: '100%',
  marginBottom: 20,
})

const CommentMetaBox = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  gap: 16,
  alignItems: 'center',
  justifyContent: 'space-between',
})

const PaginationBox = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  paddingBottom: 56,
})
