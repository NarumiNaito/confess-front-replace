'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'
import { Button, Divider, Tooltip, Fab, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, FormLabel, TextField } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import Slide from '@mui/material/Slide'
import { AccountCircle } from '@mui/icons-material'
import { styled } from '@mui/material/styles'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { TransitionProps } from '@mui/material/transitions'
import { Controller, useForm } from 'react-hook-form'
import { useMyCommentsQuery } from '@/features/comments/api/useCommentsQuery'
import { useCommentMutation, useCommentDeleteMutation } from '@/features/comments/api/useCommentMutation'
import { useProfileQuery } from '@/features/profile/api/useProfileQuery'
import revival from '@/assets/revival.jpg'
import type { Post } from '@/features/posts/types'

interface Props {
  postId: string
  post?: Post
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />
})

export default function CommentContent({ postId, post }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1', 10)

  const { data } = useMyCommentsQuery(postId, page)
  const { data: profileData } = useProfileQuery()
  const commentMutation = useCommentMutation()
  const deleteCommentMutation = useCommentDeleteMutation()

  const comments = data?.data ?? []
  const pageCount = data?.last_page ?? 1
  const userId = profileData?.id

  const [open, setOpen] = React.useState(false)

  const { control, handleSubmit, reset } = useForm({ defaultValues: { content: '' } })

  const onSubmit = async (formData: { content: string }) => {
    commentMutation.mutate(
      { content: formData.content, post_id: Number(postId) },
      {
        onSuccess: () => {
          reset()
          setOpen(false)
        },
      }
    )
  }

  const handleDeleteComment = (comment: any) => {
    deleteCommentMutation.mutate({ id: comment.id, post_id: comment.post_id })
  }

  const handleChangePage = (_e: React.ChangeEvent<unknown>, newPage: number) => {
    router.push(`/comment?post_id=${postId}&page=${newPage}${post ? `&state=${encodeURIComponent(JSON.stringify(post))}` : ''}`)
  }

  return (
    <>
      <Box sx={{ mb: 5, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <HeroBox mb={2}>
          <motion.div initial={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} whileInView={{ opacity: 1, x: 0 }}>
            <Typography color="error" variant="h5" sx={{ fontFamily: 'YuMincho', position: 'relative', zIndex: 2 }}>
              コメント一覧
            </Typography>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} transition={{ duration: 1 }} whileInView={{ opacity: 1, x: 0 }}>
            <Typography variant="subtitle1" sx={{ fontFamily: 'cursive', mb: 5, position: 'relative', zIndex: 2 }}>
              Comments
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
                  <Typography variant="subtitle1">{format(new Date(post.updated_at), 'yyyy年M月d日')}</Typography>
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
                {userId !== undefined && String(userId) === String(comment.user_id) && (
                  <ActionRelativeBox>
                    <ActionAbsoluteBox>
                      <Tooltip title="削除">
                        <Button
                          onClick={() => handleDeleteComment(comment)}
                          component="label"
                          variant="outlined"
                          color="error"
                          tabIndex={-1}
                          size="small"
                          startIcon={<DeleteIcon />}
                        >
                          削除
                        </Button>
                      </Tooltip>
                    </ActionAbsoluteBox>
                  </ActionRelativeBox>
                )}
                <CommentMetaBox>
                  <Tooltip title={comment.name}>
                    <Button
                      onClick={() => router.push(`/detail/${comment.user_id}`)}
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
                  <Typography variant="subtitle1">{format(new Date(comment.created_at), 'yyyy年M月d日')}</Typography>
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

      <Fab
        color="primary"
        aria-label="edit"
        onClick={() => setOpen(true)}
        sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}
      >
        <Tooltip title="コメントする">
          <EditIcon />
        </Tooltip>
      </Fab>

      <Dialog open={open} TransitionComponent={Transition} keepMounted onClose={() => setOpen(false)} aria-describedby="comment-dialog-description">
        <DialogFormBox
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <DialogTitle color="error">{'救いの言葉を送ろう'}</DialogTitle>
          <DialogContent>
            <DialogContentText id="comment-dialog-description">
              <FormControl fullWidth>
                <Box sx={{ display: 'flex' }}>
                  <FormLabel htmlFor="content">内容</FormLabel>
                </Box>
                <Controller
                  control={control}
                  name="content"
                  defaultValue=""
                  rules={{ required: { value: true, message: 'コメントの内容を入力して下さい' } }}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      placeholder="コメントを入力して下さい"
                      type="text"
                      id="content"
                      autoComplete="content"
                      autoFocus
                      required
                      fullWidth
                      variant="outlined"
                      multiline
                      rows={8}
                      {...field}
                      error={!!error?.message}
                      helperText={error?.message}
                    />
                  )}
                />
              </FormControl>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button color="inherit" onClick={() => setOpen(false)}>戻る</Button>
            <Button type="submit">コメント</Button>
          </DialogActions>
        </DialogFormBox>
      </Dialog>
    </>
  )
}

// --- Styled Components ---

const DialogFormBox = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: 500,
  margin: 'auto',
  padding: 8,
})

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
