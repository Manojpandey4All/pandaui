import { createTheme, alpha } from '@mui/material/styles'

const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif'

// Optional. The components style themselves from palette tokens, so they look
// right under any theme — this one just sets the defaults they look best with.
//
//   createUiKitTheme({ mode: 'dark', primary: '#4F46E5' })
//
// Any other MUI theme option is deep-merged over the result, so overriding one
// value keeps the rest:
//
//   createUiKitTheme({ typography: { fontSize: 15 } })
//   createUiKitTheme({ components: { MuiButton: { styleOverrides: { root: { borderRadius: 999 } } } } })
export function createUiKitTheme(options = {}) {
  const { mode = 'light', primary = '#4F46E5', radius = 10, fontFamily = FONT, ...overrides } = options
  const dark = mode === 'dark'
  const divider = dark ? 'rgba(255,255,255,0.10)' : 'rgba(17,24,39,0.08)'

  return createTheme({
    palette: {
      mode,
      primary: { main: primary },
      success: { main: dark ? '#4ADE80' : '#16A34A' },
      warning: { main: dark ? '#FBBF24' : '#D97706' },
      error: { main: dark ? '#F87171' : '#DC2626' },
      info: { main: dark ? '#60A5FA' : '#2563EB' },
      divider,
      background: {
        default: dark ? '#0B0D12' : '#F6F7F9',
        paper: dark ? '#12151C' : '#FFFFFF',
      },
      text: dark
        ? { primary: '#E7E9EE', secondary: '#9AA3B2', disabled: '#5C6474' }
        : { primary: '#111827', secondary: '#6B7280', disabled: '#9CA3AF' },
    },
    shape: { borderRadius: radius },
    typography: {
      fontFamily,
      h4: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 700, letterSpacing: '-0.02em' },
      h6: { fontWeight: 650, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, paddingInline: 14, minHeight: 36 },
          sizeSmall: { minHeight: 32, paddingInline: 12 },
        },
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: dark ? 'rgba(255,255,255,0.02)' : '#FFFFFF',
            '& fieldset': { borderColor: divider },
            '&:hover fieldset': { borderColor: alpha(primary, 0.45) },
          },
          input: { '&::placeholder': { opacity: 0.7 } },
        },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 7 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiTooltip: {
        styleOverrides: { tooltip: { fontSize: 12, borderRadius: 7, paddingBlock: 6 } },
      },
      MuiMenu: { styleOverrides: { paper: { borderRadius: 10, border: `1px solid ${divider}` } } },
    },
  }, overrides)
}
