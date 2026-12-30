import '@fontsource-variable/bricolage-grotesque/opsz.css'
// Russian letters only. The first font has none.
import '@fontsource-variable/onest'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './layout.css'
import { fullScreenOnFirstTap } from './fullScreen.ts'
import { startMode } from './mode.ts'
import { theme } from './theme.ts'
import './tokens.css'

fullScreenOnFirstTap()
startMode()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
