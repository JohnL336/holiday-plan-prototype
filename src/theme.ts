import { createTheme } from '@mui/material/styles'

const semi = 600
const px = (size: number, line: number, weight: number, spacing = 0) => ({
  fontSize: `${size / 16}rem`,
  lineHeight: line / size,
  fontWeight: weight,
  letterSpacing: spacing ? `${spacing}em` : 0,
})

/** Text styles, mapped to MUI variants. */
export const theme = createTheme({
  palette: {
    primary: { main: '#24123f', contrastText: '#ffffff' },
    text: { primary: '#24123f', secondary: '#665a78' },
    background: { default: '#e9eaee', paper: '#ffffff' },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Bricolage Grotesque Variable", "Onest Variable", system-ui, sans-serif',
    h1: px(60, 60, semi, -0.02), // Amount/Hero
    h2: px(34, 38, semi, -0.02), // Plan/Large
    h3: px(28, 32, semi, -0.02), // Plan/Medium
    h4: px(18, 24, semi), // Heading/Small
    body1: px(16, 22, 400), // Body/Regular
    body2: px(16, 22, 500), // Body/Medium
    button: { ...px(17, 24, semi), textTransform: 'none' }, // Action/Button
    caption: px(13, 18, 500), // Label/Chart
  },
  components: {
    MuiTypography: { styleOverrides: { root: { color: 'inherit' } } },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          '&:active': { opacity: 0.8 },
          '&.Mui-disabled': { opacity: 0.4 },
          '&.Mui-focusVisible': { outline: '3px solid var(--color-text-secondary)', outlineOffset: 2 },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          height: 'var(--size-button)',
          minWidth: 0,
          padding: '0 var(--space-16)',
          borderRadius: 'var(--radius-full)',
          whiteSpace: 'nowrap',
          background: 'var(--color-action-bg)',
          color: 'var(--color-action-label)',
          '&:hover': { background: 'var(--color-action-bg)', opacity: 0.92 },
          // Its words still say something, such as "Nothing changed", so they stay readable.
          '&.Mui-disabled': { opacity: 1, background: 'var(--color-bg-button)', color: 'var(--color-text-secondary)' },
          '&.MuiButton-outlined, &.MuiButton-outlined:hover': {
            border: 0,
            background: 'var(--color-bg-button)',
            color: 'var(--color-text-primary)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          width: 'var(--size-button)',
          height: 'var(--size-button)',
          flexShrink: 0,
          background: 'var(--color-bg-button)',
          color: 'var(--color-text-primary)',
          '&:hover': { background: 'var(--color-bg-button)', opacity: 0.92 },
          '&.Mui-disabled': { background: 'var(--color-bg-button)', color: 'var(--color-text-primary)' },
        },
      },
    },
  },
})
