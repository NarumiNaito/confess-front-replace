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
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useRegisterMutation } from '@/features/auth/api/useRegisterMutation'
import type { InputsRegister } from '@/features/auth/types'

export default function RegisterForm() {
  const registerMutation = useRegisterMutation()
  const { control, handleSubmit, getValues } = useForm<InputsRegister>({
    defaultValues: { name: '', email: '', password: '', reenter: '' },
  })
  const [showPassword, setShowPassword] = React.useState(false)

  const togglePassword = () => setShowPassword((prev) => !prev)

  const onSubmit: SubmitHandler<InputsRegister> = (data) => {
    registerMutation.mutate(data)
  }

  const errorStatus = (registerMutation.error as { response?: { status?: number } })?.response?.status

  return (
    <RegisterContainer direction="column" justifyContent="space-between">
      <Card variant="outlined" sx={{ mb: 5, bgcolor: 'rgba(255, 255, 255, 0.12)' }}>
        <Typography component="h2" variant="h2" color="error" sx={{ fontFamily: 'cursive', width: '100%', mt: 3 }}>
          Register
        </Typography>
        {registerMutation.isError && (
          <Typography color="error" variant="overline">
            {errorStatus === 410
              ? '入力されたメールアドレスは既に登録されています。'
              : '何かしらのエラーが発生しました。もう一度お試し下さい。'}
          </Typography>
        )}
        <FormBox onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormControl sx={{ mb: 2 }}>
            <FlexBetweenBox>
              <FormLabel htmlFor="name">名前</FormLabel>
            </FlexBetweenBox>
            <Controller
              control={control}
              name="name"
              defaultValue=""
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
          <FormControl>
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
                minLength: { value: 7, message: '8文字以上で入力してください' },
                maxLength: { value: 20, message: '20文字以内で入力してください' },
                pattern: { value: /^(?=.*?[a-z])(?=.*?\d)[a-z\d]{8,20}$/i, message: 'パスワードは英数文字で8文字以上、20文字以内で入力して下さい' },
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
          <Divider sx={{ mb: 2 }} />
          <Button sx={{ mb: 3 }} type="submit" fullWidth variant="contained" disabled={registerMutation.isPending}>
            登録
          </Button>
        </FormBox>
      </Card>
    </RegisterContainer>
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

const RegisterContainer = styled(Stack)({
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
