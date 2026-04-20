'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import { Button, Divider, Tooltip, IconButton } from '@mui/material'
import CommentIcon from '@mui/icons-material/Comment'
import EditIcon from '@mui/icons-material/Edit'
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism'
import { styled } from '@mui/material/styles'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'
import { useMyPostListQuery } from '@/features/posts/api/usePostsQuery'

export default function MyPostListContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)

  const { data } = useMyPostListQuery(page)
  const posts = data?.data ?? []
  const pageCount = data?.last_page ?? 1

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(`/mypage/register?page=${newPage}`)
  }

  return (
    <>
      <PostListHeader>
        <Typography variant="h5" mb={3}>
          貴方の懺悔履歴
        </Typography>
        <Typography>過去を振り返る者は赦しへの第一歩となる。</Typography>
      </PostListHeader>

      <PostListContainer>
        <CenteredGrid sx={{ width: 800 }}>
          {posts.map((post, id) => (
            <Grid key={id} size={{ xs: 12, sm: 6 }}>
              <PostItemBox>
                <Typography mt={3} variant="h6" component="div" color="error">
                  「{post.category_name}」
                </Typography>
                <Typography m={1} whiteSpace="pre-line" variant="h6">
                  {post.content}
                </Typography>
                <ActionRelativeBox>
                  <ActionAbsoluteBox>
                    <Tooltip title="コメントを見る">
                      <IconButton
                        component="label"
                        sx={{ color: '#fff', mr: 2 }}
                        tabIndex={-1}
                        size="small"
                        onClick={() => router.push(`/comment?post_id=${post.id}&state=${encodeURIComponent(JSON.stringify(post))}`)}
                      >
                        <CommentIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="編集する">
                      <IconButton
                        component="label"
                        sx={{ color: '#fff' }}
                        tabIndex={-1}
                        size="small"
                        onClick={() => router.push(`/mypage/edit/${post.id}`)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </ActionAbsoluteBox>
                </ActionRelativeBox>
                <PostMetaBox>
                  <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
                    <Tooltip title="赦された数">
                      <Button
                        onClick={() => router.push(`/fulfillment/my?post_id=${post.id}&state=${encodeURIComponent(JSON.stringify(post))}`)}
                        component="label"
                        sx={{ color: '#fff', mr: 1 }}
                        tabIndex={-1}
                        size="small"
                        startIcon={<VolunteerActivismIcon />}
                      >
                        ({post.forgives_count})件成就
                      </Button>
                    </Tooltip>
                  </Box>
                  <Typography variant="subtitle2">
                    {format(new Date(post.created_at), 'yyyy年M月d日')}
                  </Typography>
                </PostMetaBox>
              </PostItemBox>
              <Divider />
            </Grid>
          ))}
        </CenteredGrid>
      </PostListContainer>

      <PaginationBox justifyContent="center">
        <Pagination hidePrevButton hideNextButton page={page} onChange={handleChangePage} count={pageCount} boundaryCount={1} />
      </PaginationBox>
    </>
  )
}

// --- Styled Components ---

const PostListHeader = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  marginBottom: 8,
})

const PostListContainer = styled(Box)({
  flexGrow: 1,
  overflow: 'hidden',
  margin: '0 auto',
  display: 'flex',
  justifyContent: 'center',
  paddingLeft: 24,
  paddingRight: 24,
})

const CenteredGrid = styled(Grid)({})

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
  paddingTop: 16,
})
