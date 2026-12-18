import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  breakpoints: { values: { xs: 0, sm: 600, md: 1000, lg: 1200, xl: 1536 } },
  palette: {
    primary: { main: '#08675e', light: '#dcf4ed', dark: '#103c39' },
    background: { default: '#f5f8fa', paper: '#ffffff' },
    text: { primary: '#163338', secondary: '#51666b' },
  },
  shape: { borderRadius: 10 },
  typography: {
    body1: { fontSize: '0.9rem' },
    body2: { fontSize: '0.8125rem' },
    fontFamily: '"Inter Variable", "Segoe UI", Arial, sans-serif',
    h1: { fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', fontWeight: 700, letterSpacing: '-0.03em' },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },

    MuiCssBaseline: {
      styleOverrides: {
        body: { overflowWrap: 'anywhere' },
        '#mock-api-review': { maxWidth: '95vw', pointerEvents: 'none' },
        'body:has(#mock-api-review) main': { paddingBottom: 100 },
        'body:has(#mock-api-review) .MuiDialog-paper': { paddingBottom: 76 },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            transitionDuration: '0.01ms !important',
            animationDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: { root: { flexWrap: 'wrap', gap: 4 } },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          '&.Mui-focusVisible': { outline: '2px solid currentColor' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          maxWidth: '100%',
          '&.Mui-focusVisible': {
            outline: '3px solid #08786c',
            outlineOffset: 2,
            boxShadow: '0 0 0 2px white',
          },
        },
      },
    },
  },
})
