import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Divider from '@mui/material/Divider'
import ListSubheader from '@mui/material/ListSubheader'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { use, useState, type ReactNode } from 'react'
import { RUSSIAN, setLang, t, useLang, type Lang } from '../lang'
import { MONTHS, monthName, shortMonth } from '../plan'
import { setMode, useMode, type Mode } from '../mode'
import { MonthContext, ResetContext } from '../state'
import { CheckIcon, MoonIcon, ResetIcon, SettingsIcon, SunIcon } from './icons'
import { PILL } from './styles'

/** December to the month the goal ends in. */
const upTo = (end: number) => ['Dec', ...MONTHS.slice(0, end)]
const long = (i: number) => (i ? monthName(i - 1) : t('December', 'декабрь'))
const LANGS: { lang: Lang; name: string }[] = [{ lang: 'en', name: 'English' }, { lang: 'ru', name: 'Русский' }]

const MODES: { mode: Mode; name: () => string; Icon: typeof SunIcon }[] = [{ mode: 'day', name: () => t('Day', 'День'), Icon: SunIcon }, { mode: 'night', name: () => t('Night', 'Ночь'), Icon: MoonIcon }]

/** A line in the settings menu. */
const ITEM = { minHeight: 44, px: 'var(--space-16)', gap: 'var(--space-8)', '& svg': { width: 18, height: 18 } } as const

function Pick({ label, name, icon, on, disabled, onClick }: { label?: string; name: string; icon?: ReactNode; on: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <ButtonBase
      role="radio"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      sx={{ height: 44, gap: '8px', '& svg': { width: 18, height: 18 }, borderRadius: 'var(--radius-full)', background: on ? 'var(--color-action-bg)' : 'var(--color-bg-surface)', color: on ? 'var(--color-action-label)' : 'var(--color-text-primary)' }}
    >
      {icon}
      <Typography variant="body2" component="span">{name}</Typography>
    </ButtonBase>
  )
}

/** Beside the phone on a computer there is room for everything at once. */
export function MonthPanel() {
  const lang = useLang()
  const now = useMode()
  const { month, end, open, go } = use(MonthContext)
  const reset = use(ResetContext)
  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" component="h3" id="month">{t('Month', 'Месяц')}</Typography>
      <Box role="radiogroup" aria-labelledby="month" sx={{ mt: '8px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
        {upTo(end).map((name, i) => (
          <Pick key={name} label={long(i)} name={shortMonth(name)} on={i === month} disabled={!open && i !== month} onClick={() => go(i)} />
        ))}
      </Box>
      <Typography sx={{ mt: '12px' }}>{t('The months open once the plan is approved. Each is shown just after payday, the 25th. In February more is left than usual, and in April less, so the bank asks what to move.', 'Месяцы открываются, когда план одобрен. Каждый показан сразу после зарплаты, 25-го числа. В феврале денег остаётся больше обычного, а в апреле меньше, и банк спрашивает, сколько отложить.')}</Typography>
      <Typography variant="h4" component="h3" id="mode" sx={{ mt: '24px' }}>{t('Colours', 'Цвета')}</Typography>
      <Box role="radiogroup" aria-labelledby="mode" sx={{ mt: '8px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {MODES.map(({ mode, name, Icon }) => <Pick key={mode} name={name()} icon={<Icon />} on={mode === now} onClick={() => setMode(mode)} />)}
      </Box>
      <Typography sx={{ mt: '12px' }}>{t('Starts with this device’s own light or dark setting.', 'Сначала как в настройках этого устройства.')}</Typography>
      {RUSSIAN && <><Typography variant="h4" component="h3" id="lang" sx={{ mt: '24px' }}>{t('Language', 'Язык')}</Typography>
      <Box role="radiogroup" aria-labelledby="lang" sx={{ mt: '8px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {LANGS.map((l) => <Pick key={l.lang} name={l.name} on={l.lang === lang} onClick={() => setLang(l.lang)} />)}
      </Box></>}
      <ButtonBase disabled={!reset} onClick={() => reset?.()} sx={{ mt: '24px', width: '100%', height: 44, gap: '8px', borderRadius: 'var(--radius-full)', background: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', '& svg': { width: 18, height: 18 } }}>
        <ResetIcon />
        <Typography variant="body2" component="span">{t('Start again', 'Начать заново')}</Typography>
      </ButtonBase>
    </Box>
  )
}

/** On phones there is no room beside the app, so the month sits in the top bar. A tap goes to the next month, and the last one goes back to December. Off until a plan is approved. */
export function MonthPill() {
  const { month, end, open, go } = use(MonthContext)
  const months = upTo(end)
  const next = (month + 1) % months.length
  return (
    <ButtonBase
      aria-label={!open ? t(`Prototype month, ${long(month)}. Opens once the plan is approved`, `Месяц прототипа: ${long(month)}. Откроется, когда план одобрен`) : t(`Prototype month, ${long(month)}. Go to ${long(next)}`, `Месяц прототипа: ${long(month)}. Дальше: ${long(next)}`)}
      disabled={!open}
      onClick={() => go(next)}
      // As wide as the widest month, so it stays still under the thumb.
      sx={{ ...PILL, minWidth: 68, px: 'var(--space-12)' }}
    >
      <Typography variant="body2" component="span">{shortMonth(months[month])}</Typography>
      <Box component="svg" aria-hidden viewBox="0 0 6 10" sx={{ width: 6, height: 10, ml: '6px', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="m1 1 4 4-4 4" /></Box>
    </ButtonBase>
  )
}

/** Everything else about the prototype on phones: day or night, and starting again. */
export function SettingsPill() {
  const lang = useLang()
  const now = useMode()
  const reset = use(ResetContext)
  const [button, setButton] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState(false)
  /** Closes first, so the change is in plain sight. */
  const pick = (change: () => void) => () => {
    setOpen(false)
    change()
  }
  const heading = (id: string, text: string) => (
    <ListSubheader key={id} role="presentation" disableSticky sx={{ px: 'var(--space-16)', pt: 'var(--space-8)', background: 'none', color: 'var(--color-text-secondary)', typography: 'caption' }}>{text}</ListSubheader>
  )
  const option = (key: string, group: string, name: string, on: boolean, change: () => void, icon?: ReactNode) => (
    <MenuItem key={key} role="menuitemradio" aria-checked={on} aria-label={`${group}: ${name}`} onClick={pick(change)} sx={ITEM}>
      {icon}
      <Typography variant="body2" component="span" sx={{ flexGrow: 1 }}>{name}</Typography>
      {on && <CheckIcon />}
    </MenuItem>
  )
  const language = t('Language', 'Язык')
  const colours = t('Colours', 'Цвета')
  return (
    <>
      <ButtonBase ref={setButton} aria-label={t('Prototype settings', 'Настройки прототипа')} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(true)} sx={{ ...PILL, width: 32 }}>
        <SettingsIcon />
      </ButtonBase>
      <Menu
        anchorEl={button}
        open={open}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: { sx: { mt: 'var(--space-8)', width: 224, borderRadius: 'var(--radius-card)', background: 'var(--color-bg-menu)', color: 'var(--color-text-primary)', boxShadow: '0 8px 32px rgb(19 10 33 / 0.24)' } },
          list: { 'aria-label': t('Prototype settings', 'Настройки прототипа') },
        }}
      >
        {RUSSIAN && heading('language', language)}
        {RUSSIAN && LANGS.map((l) => option(l.lang, language, l.name, l.lang === lang, () => setLang(l.lang)))}
        {heading('colours', colours)}
        {MODES.map(({ mode, name, Icon }) => option(mode, colours, name(), mode === now, () => setMode(mode), <Icon />))}
        <Divider key="line" sx={{ borderColor: 'color-mix(in srgb, currentColor 18%, transparent)' }} />
        <MenuItem key="reset" disabled={!reset} onClick={pick(() => reset?.())} sx={ITEM}>
          <ResetIcon />
          <Typography variant="body2" component="span">{t('Start again', 'Начать заново')}</Typography>
        </MenuItem>
      </Menu>
    </>
  )
}
