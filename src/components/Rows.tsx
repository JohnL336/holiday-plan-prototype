import type { SvgIconComponent } from '@mui/icons-material'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { quote, t } from '../lang'
import { LIMIT_MAX, LIMIT_MIN, LIMIT_STEP, endOf, eur, monthName, type Clash, type Plan } from '../plan'
import { AmountInput } from './AmountInput'
import { Fold } from './Screen'
import { CheckIcon, CloseIcon, MicIcon, MinusIcon, PlusIcon, ShieldIcon } from './icons'
import { outline } from './styles'

/** What a goal is for, from MUI's icons. It stands in line with the shield in the account card. */
type GoalIcon = SvgIconComponent

/** The account on the first screen: what is in it, and the setting for what always stays. */
export function AccountCard({ amount, paid, limit, onChange }: { amount: number; paid: string; limit: number; onChange: (limit: number) => void }) {
  const [open, setOpen] = useState(false)
  // She may type any amount. The buttons go to the next round one.
  const step = (by: 1 | -1) => onChange((by > 0 ? Math.floor(limit / LIMIT_STEP) + 1 : Math.ceil(limit / LIMIT_STEP) - 1) * LIMIT_STEP)
  return (
    <Box sx={{ borderRadius: 'var(--radius-card)', boxShadow: 'inset 0 0 0 2px var(--color-border-card)' }}>
      <Box sx={{ p: 'var(--pad-text) var(--pad-card)' }}>
        <Typography variant="body2">{t('In your account now', 'Сейчас на счёте')}</Typography>
        <Typography variant="h1" component="p">{eur(amount)}</Typography>
        <Typography sx={{ color: 'var(--color-text-secondary)' }}>{t(`${paid}’s rent and bills are paid.`, `Аренда и счета за ${paid} оплачены.`)}</Typography>
      </Box>
      <Box aria-hidden sx={{ height: 2, mx: 'var(--pad-card)', background: 'var(--color-divider)' }} />
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-12)', p: 'var(--pad-text) var(--pad-card) 0' }}>
        <ShieldIcon aria-hidden />
        <Box>
          <Typography variant="h4" component="p" aria-live="polite">{t('Always keep', 'Всегда оставлять')} {eur(limit)}</Typography>
          <Typography sx={{ color: 'var(--color-text-secondary)' }}>{t('If saving would leave less in your account, your bank asks you first.', 'Если на счёте останется меньше, банк сначала спросит вас.')}</Typography>
        </Box>
      </Box>
      <Fold open={open}>
        {/* One small field in line with the text, so the buttons are next to the number they change. A soft fill, and an outline only while she types. */}
        <Box sx={{ p: 'var(--space-12) var(--pad-card) 0 calc(var(--pad-card) + 24px + var(--space-12))' }}>
          <Box role="group" aria-label={t('Always keep', 'Всегда оставлять')} sx={{ width: 188, maxWidth: '100%', minHeight: 64, px: 'var(--space-4)', display: 'flex', alignItems: 'center', background: 'var(--color-bg-button)', borderRadius: 'var(--radius-card)', '&:has(input:focus)': { boxShadow: 'inset 0 0 0 2px var(--color-border-strong)' } }}>
            <IconButton aria-label={t(`${eur(LIMIT_STEP)} less`, `На ${eur(LIMIT_STEP)} меньше`)} disabled={limit <= LIMIT_MIN} onClick={() => step(-1)} sx={bare}><MinusIcon /></IconButton>
            <AmountInput label={t('Always keep, in euros', 'Всегда оставлять, в евро')} note={t(`${eur(LIMIT_MIN)} to ${eur(LIMIT_MAX)}`, `${eur(LIMIT_MIN)} – ${eur(LIMIT_MAX)}`)} value={limit} min={LIMIT_MIN} max={LIMIT_MAX} onChange={onChange} />
            <IconButton aria-label={t(`${eur(LIMIT_STEP)} more`, `На ${eur(LIMIT_STEP)} больше`)} disabled={limit >= LIMIT_MAX} onClick={() => step(1)} sx={bare}><PlusIcon /></IconButton>
          </Box>
        </Box>
      </Fold>
      {/* Below what it changes, in line with the text. 44 px high to touch, and the dots end as far from the edge as the sides. */}
      <ButtonBase
        aria-expanded={open}
        aria-label={open ? t('Done', 'Готово') : t(`Change, always keep ${eur(limit)}`, `Изменить, всегда оставлять ${eur(limit)}`)}
        onClick={() => setOpen(!open)}
        sx={{ width: '100%', height: 'var(--size-touch)', justifyContent: 'flex-start', pl: 'calc(var(--pad-card) + 24px + var(--space-12))', mb: 'calc(var(--pad-card) - 12px)', borderRadius: 'var(--radius-card)' }}
      >
        <Typography variant="body2" component="span" sx={{ textDecoration: 'underline dotted 2px', textUnderlineOffset: '4px' }}>{open ? t('Done', 'Готово') : t('Change', 'Изменить')}</Typography>
      </ButtonBase>
    </Box>
  )
}
const bare = { flexShrink: 0, width: 'var(--size-touch)', height: 'var(--size-touch)', '&, &:hover, &.Mui-disabled': { background: 'none' } }

/** The monthly amount and "Always keep" do not go together. She picks which one gives way. */
export function ClashCard({ clash, limit, onKeep, onPlan }: { clash: Clash; limit: number; onKeep: (limit: number) => void; onPlan: (plan: Plan) => void }) {
  const { amount, left, held, at, keep, plan, bonus } = clash
  const month = monthName(at)
  return (
    <Box role="group" aria-labelledby="clash" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)', '& .MuiButton-root': { width: '100%' } }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography id="clash" variant="h4" component="h2">{held ? t(`${month} is on hold`, `${month.replace(/^./, (c) => c.toUpperCase())} ждёт`) : t(`${eur(amount)} is too much to keep ${eur(limit)}`, `${eur(amount)} — слишком много`)}</Typography>
        <Typography>{held ? t(`${eur(amount)} would leave ${eur(left)}, under your ${eur(limit)}.`, `Если уйдут ${eur(amount)}, останется ${eur(left)}, а нужно ${eur(limit)}.`) : t(`It would leave ${eur(left)} in your account.`, `На счёте останется ${eur(left)}, а нужно ${eur(limit)}.`)}</Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
        <Button variant="contained" onClick={() => onKeep(keep)}>{t(`Always keep ${eur(keep)} instead`, `Всегда оставлять ${eur(keep)}`)}</Button>
        {plan && <Button variant="outlined" sx={outline} onClick={() => onPlan(plan)}>{bonus ? t(`Save ${eur(plan.monthly)}, plus your June bonus`, `По ${eur(plan.monthly)} и июньская премия`) : plan.june ? t(`Save ${eur(plan.monthly)} a month instead`, `Откладывать ${eur(plan.monthly)}`) : t(`Finish in ${monthName(endOf(plan) - 1)}, ${eur(plan.monthly)} a month`, `К ${monthName(endOf(plan) - 1, 'of')}, по ${eur(plan.monthly)}`)}</Button>}
      </Box>
    </Box>
  )
}

/** What the bank heard, then what it did with it. An answer that takes the place of a text has a close button, which brings the text back. */
export function Heard({ spoken, result, onClose }: { spoken: string; result: string; onClose?: () => void }) {
  const close = () => {
    onClose?.()
    // The button is gone now, so the keyboard goes back to the top of the screen.
    document.querySelector<HTMLElement>('.phone h1')?.focus({ preventScroll: true })
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-8)' }}>
    <Box role="status" sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <Box sx={{ display: 'flex', gap: 'var(--space-8)' }}>
        <MicIcon aria-hidden />
        <Typography variant="h4" component="p" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{quote(spoken)}</Typography>
      </Box>
      <Typography>{result}</Typography>
    </Box>
      {onClose && <IconButton aria-label={t('Close answer', 'Закрыть ответ')} onClick={close} sx={{ width: 'var(--size-touch)', height: 'var(--size-touch)', m: '-10px -10px -10px 0', background: 'none', '&:hover': { background: 'none' } }}><CloseIcon /></IconButton>}
    </Box>
  )
}

export function OptionCard({ title, detail, chosen, onClick }: { title: string; detail?: string; chosen: boolean; onClick: () => void }) {
  return (
    <ButtonBase
      role="radio"
      aria-checked={chosen}
      onClick={onClick}
      sx={{
        width: '100%', minHeight: 'var(--size-touch)', textAlign: 'left', justifyContent: 'flex-start', gap: 'var(--space-12)',
        // Tighter than a card: with 24 px, two of them cover the chart they change.
        p: 'calc(var(--space-16) - 4px) var(--space-16)',
        borderRadius: 'var(--radius-card)',
        // Only an outline, so a choice does not look like a button. An inset shadow takes no space, so the text stays still.
        boxShadow: `inset 0 0 0 2px var(${chosen ? '--color-border-strong' : '--color-border-choice'})`,
      }}
    >
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography variant="h4" component="span">{title}</Typography>
        {detail && <Typography component="span">{detail}</Typography>}
      </Box>
      <CheckIcon aria-hidden sx={{ visibility: chosen ? 'visible' : 'hidden' }} />
    </ButtonBase>
  )
}

export function Options({ label, children }: { label: string; children: React.ReactNode }) {
  return <Box role="radiogroup" aria-label={label} sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>{children}</Box>
}

const goalCard = { width: '100%', display: 'flex', alignItems: 'flex-start', textAlign: 'left', gap: 'var(--space-12)', p: 'var(--pad-text) var(--pad-card)', borderRadius: 'var(--radius-card)', background: 'var(--color-bg-control)' } as const

/** A goal on the first screen, with how full it is. Only a goal that opens has a fill. A finished one is an outline in quiet colours, so it does not look like a button. */
export function GoalCard({ Icon, title, saved, goal, detail, onClick }: { Icon: GoalIcon; title: string; saved: number; goal: number; detail: string; onClick?: () => void }) {
  const quiet = onClick ? {} : { color: 'var(--color-text-secondary)' }
  const open = saved < goal
  const content = (
    <>
      <Icon aria-hidden sx={quiet} />
      <Box component="span" sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
        {/* Two amounts are too long to stand next to the title. */}
        <Box component="span" sx={{ display: 'flex', ...(open ? { flexDirection: 'column' } : { justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-8)' }) }}>
          <Typography variant="h4" component="span" sx={quiet}>{title}</Typography>
          <Typography variant="body2" component="span" sx={{ whiteSpace: 'nowrap', ...quiet }}>{open ? `${eur(saved)} ${t('of', 'из')} ${eur(goal)}` : eur(goal)}</Typography>
        </Box>
        <Box component="span" aria-hidden sx={{ display: 'block', height: 8, borderRadius: 'var(--radius-full)', background: 'var(--color-track-goal)', overflow: 'hidden' }}>
          <Box component="span" sx={{ display: 'block', height: '100%', width: `${(saved / goal) * 100}%`, ...(onClick ? { background: 'var(--color-marker-goal)' } : { background: 'var(--color-text-secondary)', opacity: 0.4 }) }} />
        </Box>
        <Typography component="span" sx={{ color: 'var(--color-text-secondary)' }}>{detail}</Typography>
      </Box>
    </>
  )
  return onClick ? <ButtonBase onClick={onClick} sx={goalCard}>{content}</ButtonBase> : <Box sx={{ ...goalCard, background: 'none', border: '2px solid var(--color-border-card)', p: 'calc(var(--pad-text) - 2px) calc(var(--pad-card) - 2px)' }}>{content}</Box>
}

/** A saved plan on the first screen. */
export function PlanCard({ Icon, title, detail, onClick }: { Icon: GoalIcon; title: string; detail: string; onClick: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{ width: '100%', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', textAlign: 'left', gap: 'var(--space-12)', p: 'var(--pad-text) var(--pad-card)', borderRadius: 'var(--radius-card)', background: 'var(--color-bg-control)' }}
    >
      <Icon aria-hidden />
      <Box component="span" sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Typography variant="h4" component="span">{title}</Typography>
        <Typography component="span" sx={{ color: 'var(--color-text-secondary)' }}>{detail}</Typography>
      </Box>
    </ButtonBase>
  )
}
