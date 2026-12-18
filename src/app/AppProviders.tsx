import { ClinicProvider } from '../context/ClinicProvider'
import { SaveProvider } from '../context/SaveProvider'
import type { PropsWithChildren } from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { I18nextProvider } from 'react-i18next'
import i18n from '../i18n'
import { theme } from '../theme/theme'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SaveProvider>
          <ClinicProvider>{children}</ClinicProvider>
        </SaveProvider>
      </ThemeProvider>
    </I18nextProvider>
  )
}
