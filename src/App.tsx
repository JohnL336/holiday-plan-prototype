import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useEffect, useRef, useState } from 'react'
import { Confetti } from './components/Reward'
import { MonthPanel } from './components/MonthControl'
import { t, useLang } from './lang'
import { LIMIT, START, clash, endOf, fixes, pass, work } from './plan'
import { Approve, Fix, Pause, Running } from './screens/LaterScreens'
import { PlanScreen } from './screens/PlanScreen'
import { Free, Start } from './screens/StartScreens'
import { celebrate } from './party'
import { cancel } from './speech'
import { INITIAL, MonthContext, ResetContext, useAppState } from './state'

const SCREENS = { home: Start, ask: Start, free: Free, plan: PlanScreen, approve: Approve, running: Running, fix: Fix, pause: Pause }

export default function App() {
  const [state, update] = useAppState()
  const [round, setRound] = useState(0)
  const lang = useLang()
  const spoken = useRef(lang)
  // An open answer is in the old language, so it closes.
  useEffect(() => {
    if (spoken.current === lang) return
    spoken.current = lang
    cancel()
    if (state.heard) update({ heard: null })
  }, [lang, state.heard, update])
  const Current = SCREENS[state.screen] ?? Start
  const untouched = state.screen === 'home' && !state.heard && !state.draft && !state.running && state.limit === LIMIT
  const reset = () => {
    cancel()
    update(INITIAL)
    setRound(round + 1)
  }
  // A later month needs a plan. Anything half done, such as a change to the plan, is left as it was.
  const go = (month: number) => {
    if (month === state.month) return
    cancel()
    const running = pass(state.running ?? START, state.running ? state.month : 0, month, state.limit)
    const { steps, total } = work(running)
    // Every month that saved something, and only going forward. Not while the plan needs an answer: that comes first.
    if (month > state.month && !fixes(running, month).short && !clash(running, month, state.limit) && steps[month - 1].total > (steps[month - 2]?.total ?? 0)) celebrate(steps[month - 1].total >= total)
    const change = { month, running, mode: 'read', heard: null, cheered: undefined, approved: undefined } as const
    if (!state.running) return update({ ...change, draft: null, screen: 'running' })
    update({ ...change, screen: state.screen === 'home' ? 'home' : 'running' })
  }
  // Home and Ask stay mounted as one screen, so the panel can slide between them.
  const view = state.screen === 'ask' ? 'home' : state.screen
  return (
    <MonthContext value={{ month: state.month, end: endOf(state.running ?? START), go }}>
    <ResetContext value={untouched ? null : reset}>
    <Box className="stage">
      <Box component="main" className="phone">
        <Box key={`${view}-${round}`} sx={{ height: '100%' }}>
          <Current state={state} update={update} />
        </Box>
        <Confetti />
      </Box>
      <Box component="aside" className="notes">
        <Typography variant="h4" component="h2">{t('Prototype', 'Прототип')}</Typography>
        <Typography>
          {t('Tap the field at the bottom to play an example. The microphone and Face ID are simulated.', 'Нажмите на поле внизу, и появится пример. Микрофон и Face ID здесь не настоящие.')}
        </Typography>
        <MonthPanel />
      </Box>
    </Box>
    </ResetContext>
    </MonthContext>
  )
}
