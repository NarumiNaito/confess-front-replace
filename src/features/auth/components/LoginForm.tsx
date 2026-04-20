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
import { InputAdornment } from '@mui/material'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useLoginMutation } from '@/features/auth/api/useLoginMutation'
import type { InputsLogin } from '@/features/auth/types'

export default function LoginForm() {
  const router = useRouter()
  const loginMutation = useLoginMutation()
  const { control, handleSubmit } = useForm<InputsLogin>({
    defaultValues: { email: '', password: '' },
  })
  const [showPassword, setShowPassword] = React.useState(false)

  const togglePassword = () => setShowPassword((prev) => !prev)

  const onSubmit: SubmitHandler<InputsLogin> = (data) => {
    loginMutation.mutate(data)
  }

  return (
    <LoginContainer direction="column" justifyContent="space-between" sx={{ flexGrow: 1 }}>
      <Card variant="outlined" sx={{ mb: 5, bgcolor: 'rgba(255, 255, 255, 0.12)' }}>
        <Typography color="error" component="h2" variant="h2" sx={{ fontFamily: 'cursive', width: '100%', mt: 3 }}>
          Login
        </Typography>
        {loginMutation.isError && (
          <Typography color="error" variant="overline">
            {(loginMutation.error as { response?: { status?: number } })?.response?.status === 401
              ? 'ログインに失敗しました。もう一度お試し下さい。'
              : '何かしらのエラーが発生しました。もう一度お試し下さい。'}
          </Typography>
        )}
        <FormBox onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormControl sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <FormLabel htmlFor="email">メールアドレス</FormLabel>
            </Box>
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
                  autoFocus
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
          <FormControl>
            <PasswordLabelBox>
              <FormLabel htmlFor="password">パスワード</FormLabel>
              <InputAdornment position="end">
                {showPassword ? (
                  <VisibilityOffIcon onClick={togglePassword} className="Password__visual" sx={{ ':hover': { cursor: 'default' } }} />
                ) : (
                  <VisibilityIcon onClick={togglePassword} className="Password__visual" sx={{ ':hover': { cursor: 'default' } }} />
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
                  placeholder="パスワードを入力して下さい"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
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
          <Divider sx={{ mt: 2, mb: 2 }} />
          <Button type="submit" fullWidth variant="contained" disabled={loginMutation.isPending}>
            ログイン
          </Button>
          <Typography sx={{ textAlign: 'right' }}>
            <Button onClick={() => router.push('/register')} sx={{ color: 'red' }}>
              アカウントをお持ちでない方はこちら
            </Button>
          </Typography>
        </FormBox>
      </Card>
    </LoginContainer>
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

const LoginContainer = styled(Stack)({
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

const PasswordLabelBox = styled(Box)({
  display: 'flex',
})
