import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { t } from '../lang'
import { GOAL, LEFT_OVER, eur, nextPayday, shortMonth, work, type Plan } from '../plan'

const paydays = (n: number) => t(`${n} paydays`, `${n} ${n === 1 ? 'зарплата' : n < 5 ? 'зарплаты' : 'зарплат'}`)

const BAR = 128 // px for the tallest bar, the same on every screen. Short phones scale it with --bars.
/** A share of the tallest bar. */
const share = (n: number) => `calc(${BAR * n}px * var(--bars))`
const ease = 'height 350ms ease-out'

function Column({ value, label, strong, tone = 'primary', children }: { value: string; label: string; strong?: boolean; tone?: 'primary' | 'secondary' | 'goal'; children: React.ReactNode }) {
  return (
    <Box sx={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 'var(--space-4)' }}>
      {/* No wider than its bar. The goal has the purple of its marker in the sentence. */}
      <Typography className="amount" variant="caption" sx={{ color: `var(--color-text-${tone})`, whiteSpace: 'nowrap', letterSpacing: '-0.02em', ...(tone === 'goal' && { fontWeight: 600, letterSpacing: '-0.04em' }) }}>{value}</Typography>
      {/* One bar, with round corners on every layer inside it. Each layer runs on behind the next one, so its colour fills those corners. */}
      <Box sx={{ width: '100%', flexShrink: 0, borderRadius: 'var(--radius-bar)', overflow: 'hidden', '& > *': { boxSizing: 'content-box', borderRadius: 'var(--radius-bar) var(--radius-bar) 0 0' }, '& > :not(:last-child)': { pb: 'var(--radius-bar)', mb: 'calc(-1 * var(--radius-bar))' } }}>{children}</Box>
      <Typography variant="caption" sx={{ color: strong ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', fontWeight: strong ? 600 : 500 }}>{label}</Typography>
    </Box>
  )
}

const Frame = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box role="img" aria-label={label} sx={{ flexShrink: 0, height: `calc(46px + ${BAR}px * var(--bars))`, display: 'flex', gap: '8px' }}>{children}</Box>
)

/** Saved after each payday, coloured by what that payday adds. In a running plan the next payday is named, and what is still to come is paler. In December that is every bar. */
export function PathChart({ plan, running, done = 0, asking }: { plan: Plan; running?: boolean; done?: number; asking?: number }) {
  const r = work(plan)
  // The payday that waits for her answer is named before the next one.
  const next = running ? (asking ?? nextPayday(r, done)?.index) : undefined
  // Plans with June bonus are drawn against €3,000, so a smaller total looks smaller.
  const full = plan.june ? r.total / GOAL : 1
  const summary = `${t('Saved after each payday', 'Накоплено после каждой зарплаты')}: ${r.steps.map((s) => `${shortMonth(s.month)} ${eur(s.total)}${s.month === 'Jun' && s.june ? t(` with the ${eur(s.june)} bonus`, ` с премией ${eur(s.june)}`) : ''}`).join(', ')}.`
  return (
    <Frame label={summary}>
      {r.steps.map((s, i) => {
        const later = running && i >= done && i !== next
        const pale = (running || done > 0) && i >= done
        const last = i === r.steps.length - 1
        // The last paydays are not skipped when the bonus has already paid for them.
        const skipped = s.add === 0 && !(plan.monthly === 0 && i >= (plan.past?.length ?? 0))
        const before = i > 0 ? r.steps[i - 1] : { pay: 0, june: 0, total: 0 }
        /** One part of a bar. The bonus has its amount in the legend, where it is large enough to read. */
        const bar = (amount: number, colour: string) =>
          amount > 0 && <Box sx={{ height: share((amount / r.total) * full), transition: ease, background: pale ? `color-mix(in srgb, var(${colour}) 45%, var(--color-bg-surface))` : `var(${colour})` }} />
        return (
          <Column
            key={s.month}
            value={eur(s.total)}
            label={i === asking ? `${shortMonth(s.month)}?` : skipped ? t('Skip', 'Проп.') : i === next ? t('Next', 'Далее') : shortMonth(s.month)}
            strong={i === next}
            tone={last ? 'goal' : skipped || later ? 'secondary' : 'primary'}
          >
            {bar(s.june - before.june, '--color-marker-june')}
            {/* A skipped payday adds nothing. Its bar is what was saved before, or a thin line when that is nothing. */}
            {skipped ? before.total === 0 && <Box sx={{ height: 2, background: 'var(--color-track-goal)' }} /> : bar(s.pay - before.pay, '--color-marker-payday')}
            {bar(before.total, '--color-chart-before')}
          </Column>
        )
      })}
    </Frame>
  )
}

const SPAN = 112 // px for €190, the widest spread of the three finish dates. One scale, so the bars compare when the date changes.
const TAG = 20 // px for an amount above or below a bar.

/** How much more or less than the monthly amount was left each month. The line is the amount: bars go up from it when more was left, and down when less was. The labels are what was left, as the title says. */
export function LeftOverChart({ amount }: { amount: number }) {
  const height = (n: number) => share((n / 190) * (SPAN / BAR))
  const up = Math.max(0, ...LEFT_OVER.map((m) => m.left - amount))
  const short = LEFT_OVER.filter((m) => m.left < amount).length
  const line = `calc(${TAG}px + ${height(up)})`
  return (
    <Box role="img" aria-label={`${t('Left over each month', 'Остаток по месяцам')}: ${LEFT_OVER.map((m) => `${shortMonth(m.month)} ${eur(m.left)}`).join(', ')}. ${short ? t(`${short} of them had less than ${eur(amount)}`, `Меньше ${eur(amount)}: ${short}`) : t(`${eur(amount)} fits in all of them`, `${eur(amount)} хватает везде`)}.`} sx={{ flexShrink: 0 }}>
      <Box sx={{ position: 'relative', height: `calc(${2 * TAG}px + ${height(190)})`, display: 'flex', gap: '8px' }}>
        {LEFT_OVER.map((m) => {
          const more = m.left >= amount
          const by = Math.abs(m.left - amount)
          return (
            <Box key={m.month} sx={{ position: 'relative', flex: '1 1 0', minWidth: 0 }}>
              <Box sx={{ position: 'absolute', left: 0, right: 0, top: more ? `calc(${line} - ${height(by)} - ${TAG}px)` : line, display: 'flex', flexDirection: more ? 'column' : 'column-reverse', textAlign: 'center' }}>
                <Typography className="amount" variant="caption" sx={{ height: TAG, lineHeight: `${TAG}px`, color: 'var(--color-text-primary)', fontWeight: 600, whiteSpace: 'nowrap', letterSpacing: '-0.04em' }}>{eur(m.left)}</Typography>
                <Box sx={{ height: height(by), transition: ease, borderRadius: more ? 'var(--radius-bar) var(--radius-bar) 0 0' : '0 0 var(--radius-bar) var(--radius-bar)', background: more ? 'var(--color-chart-over)' : 'var(--color-chart-under)' }} />
              </Box>
            </Box>
          )
        })}
        <Box sx={{ position: 'absolute', left: 0, right: 0, top: `calc(${line} - 1px)`, height: 2, background: 'var(--color-chart-line)' }} />
      </Box>
      <Box sx={{ mt: 'var(--space-4)', display: 'flex', gap: '8px' }}>
        {LEFT_OVER.map((m) => <Typography key={m.month} variant="caption" sx={{ flex: '1 1 0', minWidth: 0, textAlign: 'center', color: 'var(--color-text-secondary)' }}>{shortMonth(m.month)}</Typography>)}
      </Box>
    </Box>
  )
}

/** Without a colour, an item names what the whole bars show. */
export function Legend({ items, stacked, lines }: { stacked?: boolean; /** One line each on short phones too. */ lines?: boolean; items: { colour?: 'payday' | 'june' | 'before' | 'over' | 'under'; label: string }[] }) {
  return (
    <Box className={lines ? 'legend lines' : 'legend'} sx={{ mb: stacked ? '-4px' : 0, display: 'flex', flexDirection: stacked ? 'column' : 'row', flexWrap: 'wrap', gap: 'var(--space-4) var(--space-16)' }}>
      {items.map((i) => (
        <Box key={i.label} sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
          {i.colour && <Box aria-hidden sx={{ width: 10, height: 10, boxSizing: 'border-box', borderRadius: '50%', background: i.colour === 'payday' || i.colour === 'june' ? `var(--color-marker-${i.colour})` : `var(--color-chart-${i.colour})` }} />}
          <Typography variant="caption">{i.label}</Typography>
        </Box>
      ))}
    </Box>
  )
}

export function PlanChart({ plan, running, done, asking, keepJune }: { plan: Plan; /** Keeps the bonus line at €0, so the chart stays put while an amount changes. On a running plan it also leaves out the amount per payday, which comes and goes. */ keepJune?: boolean; running?: boolean; done?: number; asking?: number }) {
  const r = work(plan)
  const count = r.steps.filter((s) => s.add > 0).length
  // After a change the paydays differ, so one amount would be wrong.
  const same = [...(plan.past ?? []), plan.next ?? 0].every((n) => n === 0 || n === plan.monthly)
  return (
    <>
      <Legend
        stacked
        items={[
          { colour: 'payday', label: `${paydays(count)}${same && !(running && keepJune) ? t(` of ${eur(plan.monthly)}`, ` по ${eur(plan.monthly)}`) : ''}` },
          ...(r.fromJune || keepJune ? [{ colour: 'june' as const, label: t(`${eur(r.fromJune)} June bonus`, `${eur(r.fromJune)} из июньской премии`) }] : []),
          { colour: 'before', label: t('Saved before', 'Накоплено раньше') },
        ]}
      />
      <PathChart plan={plan} running={running} done={done} asking={asking} />
    </>
  )
}
