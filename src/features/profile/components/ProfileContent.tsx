'use client'

import * as React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import FormLabel from '@mui/material/FormLabel'
import FormControl from '@mui/material/FormControl'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import MuiCard from '@mui/material/Card'
import { styled } from '@mui/material/styles'
import { Avatar } from '@mui/material'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useProfileQuery } from '@/features/profile/api/useProfileQuery'
import { useProfileUpdateMutation } from '@/features/profile/api/useProfileUpdateMutation'
import useFileInput from '@/hooks/useFileInput'
import type { InputsProfile } from '@/features/profile/types'

export default function ProfileContent() {
  const router = useRouter()
  const { data: user } = useProfileQuery()
  const updateMutation = useProfileUpdateMutation()
  const [currentImage, setCurrentImage] = React.useState<string | null>(null)

  const { control, handleSubmit, register, reset } = useForm<InputsProfile>({
    defaultValues: { name: '', image: '' },
  })

  const inputProps = register('image')
  const { file, imageData, resets, selectFile, contextHolder } = useFileInput(inputProps)

  React.useEffect(() => {
    if (user) {
      setCurrentImage(user.image ?? null)
      reset({ name: user.name || '', image: user.image || '' })
    }
  }, [user, reset])

  const onSubmit: SubmitHandler<InputsProfile> = (data) => {
    if (!user) return
    updateMutation.mutate({ id: user.id, name: data.name, file: file ?? null })
  }

  return (
    <>
      <ProfileContainer direction="column" justifyContent="space-between" sx={{ flexGrow: 1 }}>
        <Card variant="outlined" sx={{ mb: 7, bgcolor: 'rgba(255, 255, 255, 0.12)' }}>
          <Typography color="error" component="h4" variant="h4" sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)', mt: 3 }}>
            アカウント編集
          </Typography>
          {updateMutation.isError && (
            <Typography color="error" variant="subtitle2" sx={{ width: '100%' }}>
              画像サイズが大きすぎます。2MBまでの別の画像でお試しください。
            </Typography>
          )}
          <FormBox onSubmit={handleSubmit(onSubmit)} noValidate>
            <Controller
              control={control}
              name="image"
              render={() => (
                <Box marginTop={2}>
                  {contextHolder}
                  {file ? (
                    <Box>
                      <IconButton onClick={selectFile} sx={{ p: 0, color: 'white', textTransform: 'none' }}>
                        <ProfileImage src={imageData} alt="imageData" />
                      </IconButton>
                      <Box marginTop={1}>
                        <Button variant="outlined" size="small" color="error" onClick={resets}>
                          削除
                        </Button>
                      </Box>
                    </Box>
                  ) : (
                    <Box>
                      <IconButton onClick={selectFile} sx={{ p: 0, color: 'white' }}>
                        <ProfileAvatar src={currentImage || undefined} />
                      </IconButton>
                      {currentImage && (
                        <Box marginTop={1}>
                          <Button variant="outlined" size="small" color="error" onClick={() => setCurrentImage(null)}>
                            削除
                          </Button>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              )}
            />
            <FormControl sx={{ mb: 2 }}>
              <FlexBetweenBox>
                <FormLabel htmlFor="name">名前</FormLabel>
              </FlexBetweenBox>
              <Controller
                control={control}
                name="name"
                rules={{ required: { value: true, message: '名前を入力して下さい' }, maxLength: { value: 255, message: '255文字以内で入力してください' } }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    id="name"
                    type="text"
                    placeholder="名前を入力して下さい"
                    autoComplete="name"
                    autoFocus
                    fullWidth
                    variant="outlined"
                    color="primary"
                    {...field}
                    error={!!error?.message}
                    helperText={error?.message}
                  />
                )}
              />
            </FormControl>
            <Divider />
            <Button sx={{ mb: 1, mt: 1 }} type="submit" fullWidth variant="contained" disabled={updateMutation.isPending}>
              登録
            </Button>
          </FormBox>
          {user?.id !== 1 && (
            <>
              <Divider>または</Divider>
              <DeleteButtonBox>
                <Button onClick={() => router.push(`/delete`)} color="error" fullWidth variant="contained">
                  アカウント削除はこちら
                </Button>
              </DeleteButtonBox>
            </>
          )}
        </Card>
      </ProfileContainer>
    </>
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

const ProfileContainer = styled(Stack)({
  padding: 20,
  marginTop: '10vh',
  marginBottom: '5vh',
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

const ProfileImage = styled('img')({
  margin: 'auto',
  width: '10rem',
  height: '10rem',
  borderRadius: '50%',
  objectFit: 'cover',
})

const ProfileAvatar = styled(Avatar)({
  width: 120,
  height: 120,
})

const DeleteButtonBox = styled(Box)({
  marginBottom: 8,
  marginTop: 8,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
})
