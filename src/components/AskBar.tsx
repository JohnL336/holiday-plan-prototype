import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { quote, t } from '../lang'
import { cancel, listen, stop, useSpeech } from '../speech'
import { MicIcon } from './icons'

const WAVE = [6, 10, 16, 8, 20, 28, 14, 32, 22, 10, 26, 34, 18, 30, 12, 24, 16, 28, 20, 8, 14, 22, 10, 6]
const SMALL = [8, 16, 11, 20, 13]

const shell = { width: '100%', height: 'var(--size-button)', borderRadius: 'var(--radius-full)', background: 'var(--color-bg-control)', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center' }

function Bars({ heights }: { heights: number[] }) {
  return heights.map((h, i) => (
    <Box
      key={i}
      component="span"
      sx={{
        width: 4,
        height: h,
        flexShrink: 0,
        borderRadius: 'var(--radius-full)',
        background: 'currentColor',
        animation: `wave 700ms ${(i % 7) * 90}ms ease-in-out infinite alternate`,
        '@keyframes wave': { from: { transform: 'scaleY(0.5)' } },
      }}
    />
  ))
}

/** The microphone is on. A tap says she is done. `words` are shown here only when the screen has no other place for them. */
export function Wave({ words }: { words?: string }) {
  return (
    <ButtonBase aria-label={t('Listening. Tap when you are done.', 'Слушаю. Нажмите, когда закончите.')} onClick={stop} sx={{ ...shell, justifyContent: words ? 'flex-start' : 'center', gap: 'var(--space-4)', px: 'var(--space-20)', overflow: 'hidden' }}>
      <Bars heights={words ? SMALL : WAVE} />
      {/* A long sentence keeps its end in view. */}
      {words && <Box component="span" sx={{ ml: 'var(--space-8)', flexGrow: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-end', overflow: 'hidden' }}><Typography component="span" sx={{ flexGrow: 1, flexShrink: 0, textAlign: 'left', whiteSpace: 'nowrap' }}>{words}</Typography></Box>}
    </ButtonBase>
  )
}

interface Props {
  prompt: string
  onAsk?: (words: string) => void
  /** A question that fits this screen. The field shows it first, and it plays after a tap. */
  hears?: string
  /** Use instead of `hears` when listening has its own screen. */
  onMic?: () => void
}

/** Two soft rings, one after the other, then a short rest. They stay inside the field. */
const ring = (delay: number) => ({
  content: '""',
  position: 'absolute',
  inset: '-12px',
  borderRadius: '50%',
  background: 'var(--color-ring, var(--color-text-goal))',
  opacity: 0,
  animation: `ring 2400ms ${delay}ms ease-out infinite`,
  '@keyframes ring': { '0%': { transform: 'scale(0.5)', opacity: 0 }, '12%': { opacity: 0.4 }, '75%, 100%': { transform: 'scale(1)', opacity: 0 } },
})

/** The microphone she can tap. The rings say that it is there on every screen. */
export const Mic = () => (
  <Box component="span" sx={{ position: 'relative', display: 'flex', flexShrink: 0, '&::before': ring(0), '&::after': ring(600) }}>
    <MicIcon aria-hidden sx={{ position: 'relative', zIndex: 1 }} />
  </Box>
)

/** The whole field is the microphone, which is simulated. There is nothing to type. */
export function AskBar({ prompt, onAsk, hears, onMic }: Props) {
  /** The example that was showing when she last asked. A new example shows again. */
  const [asked, setAsked] = useState<string>()
  const speech = useSpeech('bar', (words) => {
    setAsked(hears)
    onAsk?.(words)
  })
  const { on } = speech
  // Leaving the screen turns the microphone off.
  useEffect(() => (on ? cancel : undefined), [on])

  if (on) return <Wave words={speech.text} />
  return (
    <ButtonBase
      aria-label={`${t('Speak', 'Говорить')}. ${prompt}`}
      onClick={() => (onMic ? onMic() : listen('bar', hears ?? prompt))}
      sx={{ ...shell, justifyContent: 'space-between', gap: 'var(--space-12)', px: 'var(--space-20)', textAlign: 'left' }}
    >
      <Typography component="span" noWrap>{hears && hears !== asked ? quote(hears) : prompt}</Typography>
      <Mic />
    </ButtonBase>
  )
}
