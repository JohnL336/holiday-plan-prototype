import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Slider from '@mui/material/Slider'
import Typography from '@mui/material/Typography'
import { clash, minMonthly, SAFE, STEP, advice, clampMonthly, eur, maxMonthly, stepMonthly, type Plan } from '../plan'
import { t } from '../lang'
import { Mic } from './AskBar'
import { MinusIcon, PlusIcon } from './icons'
import { Actions, Row } from './Screen'
import { outline } from './styles'

interface Props {
  plan: Plan
  was: number
  /** What always stays in the account. */
  limit: number
  month: number
  onChange: (monthly: number) => void
  onDone: () => void
  onCancel: () => void
  onMic: () => void
}

export function AdjustSheet({ plan, was, limit, month, onChange, onDone, onCancel, onMic }: Props) {
  const value = plan.monthly
  const max = maxMonthly(plan)
  const min = minMonthly(plan)
  const share = (n: number) => Math.max(0, ((n - min) / (max - min)) * 100)
  const over = value > SAFE
  const changed = value !== was
  const off = clash(plan, month, limit)
  const line = off ? t(`Leaves ${eur(off.left)}. You always keep ${eur(limit)}.`, `Останется ${eur(off.left)}, а нужно ${eur(limit)}.`) : advice(plan)
  const round = { width: 'var(--size-stepper)', height: 'var(--size-stepper)' }

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}
    >
      <Box>
        <Typography variant="body2" sx={{ mb: 'var(--space-4)', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          {t('Every payday', 'С каждой зарплаты')}{value !== was && t(`, was ${eur(was)}`, `, было ${eur(was)}`)}
        </Typography>
        {/* The buttons stand next to the amount. Digits of one width keep them still while it changes. */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-16)' }}>
          <IconButton aria-label={t('€10 less', 'На 10 € меньше')} disabled={value <= min} onClick={() => onChange(stepMonthly(value, -1, plan))} sx={round}><MinusIcon /></IconButton>
          <Typography variant="h1" component="p" aria-live="polite" sx={{ fontVariantNumeric: 'tabular-nums' }}>{eur(value)}</Typography>
          <IconButton aria-label={t('€10 more', 'На 10 € больше')} disabled={value >= max} onClick={() => onChange(stepMonthly(value, 1, plan))} sx={round}><PlusIcon /></IconButton>
        </Box>
      </Box>

      <Box sx={{ position: 'relative', height: 30 }}>
        <Slider
          aria-label={t('Every payday', 'С каждой зарплаты')}
          value={value}
          min={min}
          max={max}
          step={STEP}
          onChange={(_, v) => onChange(clampMonthly(v as number, plan))}
          getAriaValueText={(v) => `${eur(v)}, ${v > SAFE ? t('more than fits your lowest month', 'больше, чем по силам в августе') : t('fits your lowest month', 'по силам и в августе')}`}
          sx={{
            position: 'absolute', top: 0, left: 0, height: 30, p: '0 !important', color: 'inherit', containerType: 'inline-size',
            '& .MuiSlider-rail': { height: 10, opacity: 1, background: 'var(--color-track-rest)', borderRadius: 'var(--radius-full)' },
            '& .MuiSlider-track': {
              height: 10, border: 0, borderRadius: 'var(--radius-full) 0 0 var(--radius-full)',
              // The colour changes at the line, measured on the whole slider (cqw). So it stays there while the filled part grows.
              background: `linear-gradient(to right, var(--color-marker-payday) ${share(SAFE)}cqw, var(--color-track-over) 0)`,
            },
            '& .MuiSlider-thumb': { width: 30, height: 30, background: 'var(--color-marker-payday)', border: '3px solid var(--color-border-strong)', zIndex: 1, '&::before': { boxShadow: 'none' }, '&::after': { width: 48, height: 48 }, '&:hover, &.Mui-active': { boxShadow: 'none' }, '&.Mui-focusVisible': { boxShadow: '0 0 0 4px var(--color-text-secondary)' } },
          }}
        />
        {min <= SAFE && <Box aria-hidden sx={{ position: 'absolute', left: `calc(${share(SAFE)}% - 1.5px)`, top: 5, width: 3, height: 20, background: 'var(--color-track-over)', pointerEvents: 'none' }} />}
      </Box>

      <Typography variant="body2" sx={{ textAlign: 'center' }}>{line}</Typography>

      <Actions>
        <Row>
          {over && value > was ? (
            <>
              <Button variant="contained" onClick={onCancel}>{t(`Keep ${eur(was)}`, 'Не менять')}</Button>
              <Button variant="outlined" sx={outline} onClick={onDone}>{t('Use', 'Взять')} {eur(value)}</Button>
            </>
          ) : (
            <Button variant="contained" onClick={onDone}>{changed ? t('Change to', 'Изменить на') : t('Keep', 'Оставить')} {eur(value)}</Button>
          )}
          <IconButton aria-label={t('Say a change', 'Сказать, что изменить')} onClick={onMic} sx={outline}><Mic /></IconButton>
        </Row>
      </Actions>
    </Box>
  )
}
