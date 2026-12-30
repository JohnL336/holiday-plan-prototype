import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useRef, useState } from 'react'
import { t } from '../lang'
import { eur } from '../plan'

interface Props {
  label: string
  note: string
  value: number
  /** The least and the most she can choose. */
  min: number
  max: number
  /** True while the number in the field cannot be used. */
  onWrong?: (wrong: boolean) => void
  onChange: (n: number) => void
}

/** The amount as a field. A number that works is used at once. One that does not is named, and moves to the nearest when she leaves the field. */
export function AmountInput({ label, note, value, min, max, onWrong, onChange }: Props) {
  /** What is typed, and the amount it belongs to. Once the buttons change the amount, it no longer counts: a phone may keep the field open while they are tapped. */
  const [entry, setEntry] = useState<{ text: string; at: number }>()
  const typed = entry?.at === value ? entry.text : undefined
  /** From the first tap until she types. The tap would put the cursor in the number, so it is selected again. */
  const fresh = useRef(false)
  const least = Math.max(min, 1)
  const fits = (n: number) => n >= least && n <= max
  const text = typed ?? String(value)
  const n = Number(text)
  const wrong = typed ? !fits(n) && !(n === 0 && min === 0) : false
  const type = (raw: string) => {
    const next = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 4)
    fresh.current = false
    setEntry({ text: next, at: fits(Number(next)) ? Number(next) : value })
    onWrong?.(!fits(Number(next)))
    if (fits(Number(next))) onChange(Number(next))
  }
  const leave = () => {
    setEntry(undefined)
    onWrong?.(false)
    // Nothing typed keeps the last amount. 0 is the same as skipping.
    if (typed && !fits(n)) onChange(n === 0 && min === 0 ? 0 : Math.min(max, Math.max(least, n)))
  }
  return (
    <Box component="label" sx={{ flex: '1 1 0', minWidth: 0, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)', cursor: 'text' }}>
      <Typography variant="h3" component="span" sx={{ position: 'relative', display: 'inline-flex', alignItems: 'baseline', lineHeight: '24px', whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums' }}>
        {t('€', '')}
        {/* The hidden copy gives the field the width of its number. */}
        <Box component="span" data-text={text || '0'} sx={{ position: 'relative', lineHeight: 'inherit', '&::before': { content: 'attr(data-text)', visibility: 'hidden' } }}>
        <Box
          component="input"
          type="text"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={label}
          aria-invalid={wrong}
          aria-describedby="amount-note"
          value={text}
          onFocus={(e: React.FocusEvent<HTMLInputElement>) => { setEntry({ text: String(value), at: value }); fresh.current = true; e.currentTarget.select() }}
          onClick={(e: React.MouseEvent<HTMLInputElement>) => { if (fresh.current) e.currentTarget.select(); fresh.current = false }}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => type(e.target.value)}
          onBlur={leave}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') e.currentTarget.blur() }}
          sx={{ font: 'inherit', letterSpacing: 'inherit', color: 'inherit', position: 'absolute', left: '-2px', top: 0, width: 'calc(100% + 4px)', height: 24, m: 0, p: 0, border: 0, borderRadius: 0, background: 'none', textAlign: 'center', '&, &:focus-visible': { outline: 0 } }}
        />
        </Box>
        {t('', '\u00a0€')}
      </Typography>
      <Typography id="amount-note" role="status" variant="caption" component="span" sx={{ lineHeight: '16px', whiteSpace: 'nowrap', color: wrong ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', fontWeight: wrong ? 600 : undefined }}>
        {wrong ? (n > max ? t(`most is ${eur(max)}`, `до ${eur(max)}`) : t(`least is ${eur(least)}`, `от ${eur(least)}`)) : note}
      </Typography>
    </Box>
  )
}
