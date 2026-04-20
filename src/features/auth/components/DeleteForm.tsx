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
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  InputAdornment,
} from '@mui/material'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useDeleteAccountMutation } from '@/features/auth/api/useDeleteAccountMutation'

interface DeleteFormValues {
  id: string | undefined
  email: string
  password: string
  reenter: string
  check: boolean
}

interface DeleteFormProps {
  userId: string | undefined
}

export default function DeleteForm({ userId }: DeleteFormProps) {
  const router = useRouter()
  const deleteMutation = useDeleteAccountMutation()
  const { control, handleSubmit, getValues } = useForm<DeleteFormValues>({
    defaultValues: { id: userId, email: '', password: '', reenter: '', check: false },
  })
  const [showPassword, setShowPassword] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const togglePassword = () => setShowPassword((prev) => !prev)
  const handleClickOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const onSubmit: SubmitHandler<DeleteFormValues> = (data) => {
    deleteMutation.mutate({ id: userId, email: data.email, password: data.password })
  }

  const errorStatus = (deleteMutation.error as { response?: { status?: number } })?.response?.status

  return (
    <DeleteContainer sx={{ flexGrow: 1 }}>
      <CardBox>
        <Typography color="error" component="h3" variant="h3" sx={{ fontFamily: 'cursive', width: '100%', mt: 3 }}>
          AccountDelete
        </Typography>
        {deleteMutation.isError && (
          <Typography color="error" variant="overline">
            {errorStatus === 404
              ? 'メールアドレスが一致しません。もう一度お試し下さい。'
              : errorStatus === 405
              ? 'パスワードが一致しません。もう一度お試し下さい。'
              : ''}
          </Typography>
        )}
        <FormBox onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormControl sx={{ mb: 2 }}>
            <FlexBetweenBox>
              <FormLabel htmlFor="email">メールアドレス</FormLabel>
            </FlexBetweenBox>
            <Controller
              control={control}
              name="email"
              defaultValue=""
              rules={{
                required: { value: true, message: 'メールアドレスを入力して下さい' },
                pattern: { value: /^[a-z\d][\w.-]*@[\w.-]+\.[a-z\d]+$/i, message: 'メールアドレスを正しく入力して下さい' },
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  id="email"
                  type="email"
                  placeholder="メールアドレスを入力して下さい"
                  autoComplete="email"
                  required
                  fullWidth
                  variant="outlined"
                  {...field}
                  error={!!error?.message}
                  helperText={error?.message}
                />
              )}
            />
          </FormControl>
          <FormControl sx={{ mb: 2 }}>
            <PasswordLabelBox>
              <FormLabel htmlFor="password">パスワード</FormLabel>
              <InputAdornment position="end">
                {showPassword ? (
                  <VisibilityOffIcon onClick={togglePassword} sx={{ ':hover': { cursor: 'default' } }} />
                ) : (
                  <VisibilityIcon onClick={togglePassword} sx={{ ':hover': { cursor: 'default' } }} />
                )}
              </InputAdornment>
            </PasswordLabelBox>
            <Controller
              control={control}
              name="password"
              defaultValue=""
              rules={{
                required: { value: true, message: 'パスワードを入力して下さい' },
                minLength: { value: 7, message: '8文字以上で入力してください' },
                maxLength: { value: 20, message: '20文字以内で入力してください' },
                pattern: { value: /^(?=.*?[a-z])(?=.*?\d)[a-z\d]{8,20}$/i, message: 'パスワードは英数文字で8文字以上、20文字以内で入力して下さい' },
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="パスワードを入力して下さい"
                  autoComplete="current-password"
                  fullWidth
                  variant="outlined"
                  {...field}
                  error={!!error?.message}
                  helperText={error?.message}
                />
              )}
            />
          </FormControl>
          <FormControl sx={{ mb: 2 }}>
            <FlexBetweenBox>
              <FormLabel htmlFor="reenter">パスワードを再入力</FormLabel>
            </FlexBetweenBox>
            <Controller
              control={control}
              name="reenter"
              defaultValue=""
              rules={{
                required: { value: true, message: 'パスワードを入力して下さい' },
                validate: { value: (value) => value === getValues('password') || 'パスワードが一致しません。もう一度入力してください。' },
              }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  id="reenter"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="確認のためパスワードを再入力して下さい"
                  autoComplete="reenter"
                  fullWidth
                  variant="outlined"
                  {...field}
                  error={!!error?.message}
                  helperText={error?.message}
                />
              )}
            />
          </FormControl>
          <Divider sx={{ mt: 2, mb: 3 }} />
          <Button onClick={handleClickOpen} color="error" fullWidth variant="contained">
            削除
          </Button>
          <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogTitle sx={{ mt: 2 }} id="alert-dialog-title" color="error">
              {'アカウントを削除しますか？'}
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                一度削除すると利用者に紐づく情報も削除され復元することができません。
                <br />
                本当にアカウントを削除してもよろしいですか？
              </DialogContentText>
              <CheckboxBox>
                <Controller
                  control={control}
                  name="check"
                  defaultValue={false}
                  rules={{ required: { value: true, message: 'チェックを入れてください。' } }}
                  render={({ field, formState: { errors } }) => (
                    <FormGroup {...field}>
                      <FormControlLabel control={<Checkbox name="check" />} label="はい" value={field.value} />
                      <FormHelperText sx={{ color: 'error.main' }}>{errors.check?.message || ''}</FormHelperText>
                    </FormGroup>
                  )}
                />
              </CheckboxBox>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>戻る</Button>
              <Button color="error" onClick={handleSubmit(onSubmit)} disabled={deleteMutation.isPending}>
                削除する
              </Button>
            </DialogActions>
          </Dialog>
          <Button sx={{ mt: 3, mb: 3 }} variant="contained" onClick={() => router.back()}>
            戻る
          </Button>
        </FormBox>
      </CardBox>
    </DeleteContainer>
  )
}

// --- Styled Components ---

const CardBox = styled('div')<{ children: React.ReactNode }>({
  marginBottom: 20,
  backgroundColor: 'rgba(255, 255, 255, 0.12)',
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: 32,
  gap: 16,
  margin: 'auto',
  maxWidth: 450,
  border: '1px solid rgba(255,255,255,0.23)',
  borderRadius: 4,
})

const Card = styled(MuiCard)<{ children?: React.ReactNode }>(({ theme }) => ({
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DeleteContainer = styled(Box as any)({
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

const PasswordLabelBox = styled(Box)({
  display: 'flex',
})

const CheckboxBox = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  marginTop: 16,
  marginBottom: -16,
})
