'use client'

import { ThemeProvider, CssBaseline } from '@mui/material'
import { createTheme } from '@mui/material/styles'
import { getDesignTokens } from '@/components/Theme'
import { Providers } from '@/providers'

const theme = createTheme(getDesignTokens('light'))

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Providers>
        {children}
      </Providers>
    </ThemeProvider>
  )
}
