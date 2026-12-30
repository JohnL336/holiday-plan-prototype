import HolidayIcon from '@mui/icons-material/BeachAccessOutlined'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { Fragment } from 'react'
import { useParty } from '../party'
import { t } from '../lang'
import { eur, monthName, type Result } from '../plan'
import { CloseIcon } from './icons'

/** What to say after a month that saved something. The amount saved so far is right below, so it is not said again. */
function words(r: Result, done: number, goal: number): [string, string] {
  const saved = r.steps[done - 1].total
  const before = done > 1 ? r.steps[done - 2].total : 0
  const added = eur(saved - before)
  const togo = r.steps.slice(done).filter((s) => s.add > 0).length
  if (saved >= goal) return [t('You did it!', 'Получилось!'), t(`All ${eur(goal)} saved. Enjoy your holiday!`, `Все ${eur(goal)} накоплены. Отличного отпуска!`)]
  if (togo === 1) return [t('So close!', 'Почти у цели!'), t('Just one payday to go.', 'Осталась всего одна зарплата.')]
  if (saved >= goal / 2 && before < goal / 2) return [t('Halfway there!', 'Полпути позади!'), t(`${added} more in ${monthName(done - 1)}.`, `Ещё ${added} за ${monthName(done - 1)}.`)]
  if (done === 1) return [t(`Your first ${added}!`, `Первые ${added}!`), t('Great start. Keep it up.', 'Отличное начало!')]
  return [t(`${added} more saved!`, `Ещё ${added}!`), r.steps.slice(0, done).every((s) => s.add > 0) ? t(`Bravo, ${done} months in a row.`, `Браво, ${done} месяца подряд.`.replace(/([5-8]) месяца/, '$1 месяцев')) : t(`Nice work, ${togo} paydays to go.`, `Так держать! Осталось зарплат: ${togo}.`)]
}

const LOOK = {
  /** She approved the plan. */
  start: { icon: 36, title: '1.375rem', line: '28px', background: 'var(--violet-500)', color: 'var(--white)' },
  /** A usual month: a kind word, quieter than the amount below it. */
  month: { icon: 28, title: '1.125rem', line: '24px', background: 'var(--color-bg-banner)', color: 'var(--color-text-primary)' },
  goal: { icon: 44, title: '1.75rem', line: '32px', background: 'var(--lime-300)', color: 'var(--ink-950)' },
}

/** It closes and stays closed. */
function Banner({ look, title, text, onClose }: { look: keyof typeof LOOK; title: string; text: string; onClose: () => void }) {
  const { icon, line, background, color, title: size } = LOOK[look]
  const quiet = look === 'month'
  const pop = !quiet && { animation: 'pop 500ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards', '@keyframes pop': { from: { opacity: 0, transform: 'scale(0.9)' } } }
  return (
    <Box role="status" sx={{ mb: 'var(--space-16)', display: 'flex', alignItems: 'center', gap: 'var(--space-12)', p: quiet ? 'var(--pad-text) var(--pad-card)' : 'var(--pad-card)', borderRadius: 'var(--radius-card)', background, color, ...pop }}>
      {/* The goal's own icon. This one is a holiday; another goal brings another icon. */}
      <HolidayIcon aria-hidden sx={{ width: icon, height: icon, flexShrink: 0, /* The empty edge of the drawing. */ ml: `${-icon / 8}px` }} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="h3" component="p" sx={{ fontSize: size, lineHeight: line, ...(quiet && { letterSpacing: 0 }) }}>{title}</Typography>
        {/* Where it does not fit on one line, it breaks between the sentences. */}
        <Typography sx={{ color: 'inherit', '& > span': { display: 'inline-block' } }}>{text.split(/(?<=[.!]) /).map((s, i) => <Fragment key={s}>{i > 0 && ' '}<span>{s}</span></Fragment>)}</Typography>
      </Box>
      <IconButton aria-label={t('Close', 'Закрыть')} onClick={onClose} sx={{ alignSelf: 'flex-start', width: 'var(--size-touch)', height: 'var(--size-touch)', m: '-8px -8px 0 -8px', color: 'inherit', background: 'none', '&:hover': { background: 'none' } }}><CloseIcon /></IconButton>
    </Box>
  )
}

/** Praise when a month has saved something. Quiet, and green and big for the month that reaches the goal. */
export function Reward({ result, done, goal, onClose }: { result: Result; done: number; goal: number; onClose: () => void }) {
  const [title, text] = words(result, done, goal)
  return <Banner look={result.steps[done - 1].total >= goal ? 'goal' : 'month'} title={title} text={text} onClose={onClose} />
}

/** Right after Face ID: the plan is on, and she has nothing more to do. */
export const Approved = ({ onClose }: { onClose: () => void }) => (
  <Banner look="start" title={t('Your plan is on!', 'План включён!')} text={t('Your bank does the rest.', 'Остальное сделает банк.')} onClose={onClose} />
)

const COLOURS = ['--lime-300', '--pink-500', '--violet-500']
/** Fixed numbers that look random, so a render never moves a piece. */
const scatter = (i: number, n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1

/** Falls over the phone once, and twice as much of it for the goal. Not drawn for people who asked for less motion. */
export function Confetti() {
  const { id, big } = useParty()
  if (!id || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  return (
    <Box key={id} aria-hidden sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2, '@keyframes fall': { from: { transform: 'translate(0, -30px) rotate(0)' }, '80%': { opacity: 1 }, to: { transform: 'translate(var(--drift), 640px) rotate(var(--turn))', opacity: 0 } } }}>
      {Array.from({ length: big ? 160 : 70 }, (_, i) => (
        <Box
          key={i}
          component="span"
          style={{
            left: `${scatter(i, 1) * 100}%`,
            width: 6 + scatter(i, 2) * 5,
            height: i % 3 ? 12 : 8,
            borderRadius: i % 3 ? 2 : 99,
            background: `var(${COLOURS[i % 3]})`,
            animation: `fall ${1500 + scatter(i, 3) * 1300}ms ${scatter(i, 4) * (big ? 2000 : 700)}ms cubic-bezier(0.2, 0.4, 0.6, 1) both`,
            ['--drift' as string]: `${(scatter(i, 5) - 0.5) * 140}px`,
            ['--turn' as string]: `${(scatter(i, 6) - 0.5) * 1100}deg`,
          }}
          sx={{ position: 'absolute', top: 0 }}
        />
      ))}
    </Box>
  )
}
