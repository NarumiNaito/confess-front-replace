'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import FormLabel from '@mui/material/FormLabel'
import FormControl from '@mui/material/FormControl'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import MuiCard from '@mui/material/Card'
import { styled } from '@mui/material/styles'
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputLabel,
  MenuItem,
  Select,
  Slide,
} from '@mui/material'
import { TransitionProps } from '@mui/material/transitions'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { usePostUpdateMutation } from '@/features/posts/api/usePostUpdateMutation'
import { usePostDeleteMutation } from '@/features/posts/api/usePostDeleteMutation'
import { categoryItems } from '@/data/Category'
import type { PostInputs } from '@/features/posts/types'

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />
})

interface PostEditFormProps {
  postId: number
  initialCategoryId?: string
  initialContent?: string
}

export default function PostEditForm({ postId, initialCategoryId, initialContent }: PostEditFormProps) {
  const updateMutation = usePostUpdateMutation()
  const deleteMutation = usePostDeleteMutation()
  const { control, handleSubmit } = useForm<PostInputs>({
    defaultValues: { category_id: initialCategoryId, content: initialContent },
  })
  const [open, setOpen] = React.useState(false)
  const [dialog, setDialog] = React.useState(false)

  const handleClose = () => setOpen(false)
  const handleOpen = () => setOpen(true)

  const getCategories = () => categoryItems.filter((category) => category.id !== 0)

  const onSubmit: SubmitHandler<PostInputs> = (data) => {
    updateMutation.mutate({ id: postId, category_id: data.category_id, content: data.content })
  }

  const handleDelete = () => {
    deleteMutation.mutate(postId)
  }

  return (
    <FormContainer direction="column" justifyContent="space-between" sx={{ flexGrow: 1 }}>
      <Card variant="outlined" sx={{ bgcolor: 'rgba(255, 255, 255, 0.12)' }}>
        <Typography color="error" component="h4" variant="h4" sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)', mt: 4 }}>
          懺悔を編集
        </Typography>
        {(updateMutation.isError || deleteMutation.isError) && (
          <Typography color="error" variant="overline">
            更新対象の懺悔が存在しません。
          </Typography>
        )}
        <FormBox onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormControl sx={{ mb: 2 }}>
            <FlexBetweenBox>
              <Controller
                control={control}
                name="category_id"
                defaultValue=""
                rules={{ required: { value: true, message: 'カテゴリーを選択して下さい' } }}
                render={({ field, fieldState: { error } }) => (
                  <Box>
                    <Button sx={{ mr: 6 }} color="error" onClick={handleOpen}>
                      カテゴリー選択
                    </Button>
                    <FormControl sx={{ minWidth: 150 }} size="small">
                      <InputLabel id="category-label">カテゴリー</InputLabel>
                      <Select
                        {...field}
                        labelId="category-label"
                        id="category-select"
                        open={open}
                        onClose={handleClose}
                        onOpen={handleOpen}
                        value={field.value}
                        label="カテゴリー"
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {getCategories().map((category, id) => (
                          <MenuItem key={id} value={category.id}>
                            {category.category_name}
                          </MenuItem>
                        ))}
                      </Select>
                      {error && (
                        <Typography variant="caption" color="error">
                          {error.message}
                        </Typography>
                      )}
                    </FormControl>
                  </Box>
                )}
              />
            </FlexBetweenBox>
          </FormControl>
          <FormControl>
            <ContentLabelBox>
              <FormLabel htmlFor="content">懺悔の内容</FormLabel>
            </ContentLabelBox>
            <Controller
              control={control}
              name="content"
              defaultValue=""
              rules={{ required: { value: true, message: '懺悔の内容を入力して下さい' } }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  sx={{ whiteSpace: 'pre-line' }}
                  placeholder="懺悔の内容を入力して下さい"
                  type="text"
                  id="content"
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
          <Divider />
          <Typography color="error" variant="subtitle1">
            過去に犯した過ちを神の前で告白し,
            <br />
            赦しを請うため懺悔しますか？
          </Typography>
          <Button type="submit" fullWidth variant="contained" disabled={updateMutation.isPending}>
            懺悔する
          </Button>
          <Divider />
          <Typography color="error" variant="subtitle1">
            悔い改めたため削除しますか？
          </Typography>
        </FormBox>
        <Button color="error" fullWidth variant="contained" onClick={() => setDialog(true)}>
          削除する
        </Button>
        <Dialog open={dialog} TransitionComponent={Transition} onClose={() => setDialog(false)}>
          <DialogTitle id="alert-dialog-title" color="error">
            {'この懺悔を削除しますか?'}
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="alert-dialog-description">
              一度削除した内容は復元することができません。
              <br />
              本当に削除しますか？
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialog(false)}>戻る</Button>
            <Button color="error" onClick={handleDelete} disabled={deleteMutation.isPending} autoFocus>
              削除
            </Button>
          </DialogActions>
        </Dialog>
      </Card>
    </FormContainer>
  )
}

// --- Styled Components ---

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '450px',
  },
}))

const FormContainer = styled(Stack)({
  padding: 20,
  marginTop: '10vh',
  marginBottom: '5vh',
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
  },
})

const FormBox = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: 16,
})

const FlexBetweenBox = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
})

const ContentLabelBox = styled(Box)({
  display: 'flex',
})
