import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { AskBar } from '../components/AskBar'
import { PlanChart } from '../components/Charts'
import { PlanWord, Sentence, Stop } from '../components/PlanWord'
import { Approved, Reward } from '../components/Reward'
import { ClashCard, Heard, OptionCard, Options } from '../components/Rows'
import { Actions, Divider, Facts, PanelBody, Row, Screen } from '../components/Screen'
import { MinusIcon, PlusIcon, ShieldIcon, UndoIcon } from '../components/icons'
import { t } from '../lang'
import { AmountInput } from '../components/AmountInput'
import { celebrate } from '../party'
import { clash, heldAnswered, keepNow, LOWEST_LEFT, STEP, goalDate, whenOf, laterGoal, lower, monthName, eur, understand, work, JUNE, JUNE_PAY, bonusOffer, nextPayday, savedAfter, settle, changeAhead, changeNext, changeNow, extraAdded, digits, endOf, fixes, aboveSafe, skipWays, undo, waysFor, fixedMonthly, GOAL, type Change, type Held, type Plan, type Way } from '../plan'
import { PlanSentence } from './PlanScreen'
import type { ScreenProps } from './StartScreens'
import { outline } from '../components/styles'

/** "every payday from May", or "in July" when it is the last one. */
const from = (i: number, end: number) => (i >= end - 1 ? t('in ', 'в ') + monthName(i, 'in') : t(`every payday from ${monthName(i)}`, `в месяц с ${monthName(i, 'of')}`))
const inAccount = () => t('It is still in your account.', 'Она ещё на вашем счёте.')
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase())
/** Why a payday was skipped. */
const under = (held: Held) => t(`It would have left ${eur(held.left)}, under your ${eur(held.limit)}.`, `Осталось бы ${eur(held.left)}, а нужно ${eur(held.limit)}.`)

/** The end of a sentence: "€3,000 by 25 July." */
const GoalWords = ({ plan }: { plan: Plan }) => (
  <><PlanWord colour="goal">{eur(work(plan).total)}</PlanWord> {t('by', 'к')} <Stop><PlanWord colour="goal">{goalDate(plan)}</PlanWord></Stop></>
)

export function Approve({ state, update }: ScreenProps) {
  const { plan, running, month, heard, limit } = state
  const next = nextPayday(work(plan), running ? month : 0)
  /** Answers stay on this screen. Nothing here changes the plan. */
  const ask = (words: string) => {
    const a = understand(words, plan)
    const result = /\b(tight|low|enough|rent|bills|less than|keep)\b|трудн|мало|хват|аренд|счета/i.test(words)
      ? t(`If saving would leave less than ${eur(limit)} in your account, your bank asks you first. You can also skip a month yourself.`, `Если на счёте останется меньше ${eur(limit)}, банк сначала спросит вас. Пропустить месяц можно и по своему желанию.`)
      : a.action === 'pause' || /\b(cancel|end)\b|отмен|прекрат/i.test(words)
        ? t('Once the plan is on, you can skip or change a month. What you have saved stays yours.', 'Когда план начнётся, месяц можно пропустить или изменить. Всё накопленное остаётся вашим.')
        : /\b(when|first|move|moves)\b|когда|перв/i.test(words)
          ? t(`${eur(next?.amount ?? plan.monthly)} moves on 25 ${next?.month}, right after payday.`, `${eur(next?.amount ?? plan.monthly)} уйдут 25 ${next?.month}, сразу после зарплаты.`)
          : a.to !== undefined
            ? t('Go back one step to change the amount. Nothing is approved yet.', 'Сумму можно изменить на шаг назад. Пока ничего не подтверждено.')
            : a.unknown ? t('This prototype doesn’t know that yet. Try “What if a month is tight?”', 'Этот прототип пока такого не знает. Попробуйте «А если месяц будет трудным?»') : a.text
    update({ heard: { words, result } })
  }
  const [checking, setChecking] = useState(false)
  useEffect(() => {
    if (!checking) return
    const t = setTimeout(() => {
      update({ screen: 'running', running: { ...plan, keep: limit }, draft: null, heard: null, approved: !running })
    }, 1100)
    return () => clearTimeout(t)
  }, [checking, plan, running, limit, update])
  return (
    <Screen
      id="approve"
      title={t('Approve plan', 'Проверка')}
      roomy
      onBack={() => update({ screen: 'plan', mode: 'read', heard: null })}
      top={
        <>
          <PlanSentence plan={plan} />
          <Divider />
          <Typography variant="h4" component="p">{t(`The ${running && month ? 'next' : 'first'} ${eur(next?.amount ?? plan.monthly)} moves on 25\u00a0${next?.month}.`, `${running && month ? 'Следующие' : 'Первые'} ${eur(next?.amount ?? plan.monthly)} уйдут 25\u00a0${next?.month}.`)}</Typography>
          {/* Where the money leaves, where it goes, and what stays. */}
          <Box component="dl" sx={{ m: 0, mt: 'var(--space-12)', borderTop: '1px solid var(--color-divider)', '& > div': { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-16)', py: 'var(--space-12)', borderBottom: '1px solid var(--color-divider)' }, '& dt, & dd': { m: 0 } }}>
            {[
              [t('From', 'Откуда'), t('Your account', 'Ваш счёт')],
              [t('To', 'Куда'), t('Holiday savings', 'Копилка «Отпуск»')],
              [t('Always kept', 'Всегда остаётся'), eur(limit)],
            ].map(([name, value], i) => (
              <div key={name}>
                <Typography component="dt" sx={{ color: 'var(--color-text-secondary)' }}>{name}</Typography>
                <Typography component="dd" variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', fontWeight: 600 }}>{i === 2 && <ShieldIcon aria-hidden sx={{ fontSize: 20 }} />}{value}</Typography>
              </div>
            ))}
          </Box>
          {/* One line. Where it does not fit, it breaks between the sentences. */}
          <Typography variant="caption" component="p" sx={{ mt: 'var(--space-12)', color: 'var(--color-text-secondary)', '& > span': { display: 'inline-block' } }}>
            <span>{t('You can change it later.', 'План можно изменить позже.')}</span> <span>{t('The money stays yours.', 'Деньги остаются вашими.')}</span>
          </Typography>
        </>
      }
      panel={
        <Actions>
          {heard && <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} />}
          <Row>
            <Button variant="contained" disabled={checking} onClick={() => setChecking(true)}>
              {checking ? t('Checking Face ID…', 'Проверяем Face ID…') : t('Approve with Face ID', 'Подтвердить с Face ID')}
            </Button>
          </Row>
          <Row>
            <Button variant="outlined" sx={outline} onClick={() => update({ screen: 'home', draft: plan, heard: null })}>{t('Not now, save as draft', 'Не сейчас, в черновики')}</Button>
          </Row>
          <AskBar prompt={t('Ask about this plan', 'Спросите о плане')} hears={t('What if a month is tight?', 'А если месяц будет трудным?')} onAsk={ask} />
        </Actions>
      }
    />
  )
}

/** The month's button takes the room its name needs. */
const fit = { flex: '1 1 auto !important', px: 'var(--space-12)', whiteSpace: 'nowrap' }

export function Running({ state, update }: ScreenProps) {
  const { running, heard, month, limit } = state
  if (!running) return null
  const r = work(running)
  const end = endOf(running)
  const next = nextPayday(r, month)
  const saved = savedAfter(r, month)
  const ahead = changeAhead(running, month)
  const offer = bonusOffer(running, month)
  const { held } = running
  const fix = fixes(running, month)
  const change = changeNow(running, month)
  /** The bank asks about this payday. Until she answers, the other choices wait. */
  const asks = change?.why ? change : undefined
  const waiting = asks?.why === 'tight' ? asks : undefined
  /** What still has to move does not go together with what she always keeps. That is settled first. */
  const off = waiting ? undefined : clash(running, month, limit)
  const goal = off?.goal ?? r.total + fix.short
  /** After June it is too late to change the monthly amount. */
  const canEdit = month < JUNE && end - month > 1
  // A change starts from a plan that still reaches the goal.
  const plan = { ...settle(fix.june ?? fix.paydays ?? running, month), bonus: undefined }
  const mayEdit = !!next && canEdit && !fixedMonthly(plan) && !asks && !off
  const mayChange = !!change && !asks && !off
  const heldName = held && monthName(held.at - 1)
  /** February's extra, or a held payday's lower amount, with the way the bank suggests. The answer takes one tap. */
  const extra = asks?.why === 'extra' && !off ? asks : undefined
  const offered = asks && waysFor(asks, asks.offer, month)[0]?.plan
  const skipped = waiting && waysFor(waiting, 0, month)[0]?.plan
  /** The same amount now, but a later goal. */
  const longer = waiting && laterGoal(waiting, month)
  const before = waiting && held ? held.before : asks?.base
  /** What an answer changes later. */
  const later = (before: Plan, after: Plan, now = false) => after.monthly === before.monthly
    ? t(`Your June bonus ${now ? 'now' : 'then'} covers ${eur(work(after).fromJune)}, not ${eur(work(before).fromJune)}.`, `Из июньской премии нужно ${eur(work(after).fromJune)}, а не ${eur(work(before).fromJune)}.`)
    : t(`Every payday from ${monthName(month)} is ${now ? 'now' : 'then'} ${eur(after.monthly)}, not ${eur(before.monthly)}.`, `С ${monthName(month, 'of')} нужно ${eur(after.monthly)} в месяц, а не ${eur(before.monthly)}.`)
  /** Her answer this month, which she can still take back. */
  const april = heldAnswered(running, month)
  const name = monthName(Math.max(0, month - 1))
  const extraWas = extraAdded(running, month) ? { ...undo(running), kept: false } : undefined
  const answered = april
    ? { title: april.moved ? t(`${eur(april.moved)} moved in ${name}`, `Отложено ${eur(april.moved)} за ${name}`) : t(`Nothing moved in ${name}`, `За ${name} ничего не отложено`), text: endOf(april.before) !== end ? t(`Your goal is now ${goalDate(running)}, with ${eur(running.monthly)} a month from ${monthName(month)}.`, `Теперь срок ${goalDate(running)}. С ${monthName(month, 'of')} нужно ${eur(running.monthly)} в месяц.`) : later(april.before, running, true), undone: april.undone }
    : extraWas && { title: t(`${eur(running.next! - extraWas.monthly)} added`, `Добавлено ${eur(running.next! - extraWas.monthly)}`), text: later(extraWas, running, true), undone: extraWas }
  // An open banner stays, with the new amount, so nothing above the panel moves. Where the month had none, none appears.
  const answer = (plan: Plan | undefined) => {
    if (plan) update({ running: plan, ...(!cheer && { cheered: month }), heard: null })
  }
  /** The bonus can reach the goal at once. That month gets the big banner, even if the usual one was closed. */
  const add = () => {
    if (!offer) return
    const o = work(offer)
    const reached = savedAfter(o, month) >= Math.max(o.total, GOAL)
    if (reached) celebrate(true)
    update({ running: offer, heard: null, ...(reached && { cheered: undefined }) })
  }
  const skips = skipWays(running, month)
  const maySkip = skips.length > 0
  const saves = month > 0 && saved > savedAfter(r, month - 1)
  // While money is missing, that comes first.
  const cheer = saves && !fix.short && !off && state.cheered !== month
  const approved = !!state.approved && !off && !cheer
  const open = (c: Change, amount: number, heard: { words: string; result: string } | null = null) => {
    const n = clampTo(c, amount)
    update({ screen: 'pause', plan: waysFor(c, n, month)[0]?.plan ?? { ...c.base, next: n }, heard })
  }
  const pause = () => {
    const c = changeNext(running, month)
    if (c) open(c, 0)
  }
  const edit = () => update({ screen: 'plan', mode: 'read', plan, was: plan.monthly, wasEnd: plan.end, heard: null })
  const changed = monthName(running.past?.length ?? 0, 'of')
  /** The buttons name the month, so it is clear what they change. */
  const changedName = monthName(running.past?.length ?? 0)
  /** One question for what the screen offers now. */
  const hears = off
    ? t('Why is it too much?', 'Почему слишком много?')
    : longer
    ? t(`Why finish in ${monthName(endOf(longer) - 1)}?`, `Зачем переносить на ${monthName(endOf(longer) - 1)}?`)
    : offer
    ? t('What happens if I add it?', 'Что будет, если добавить?')
    : waiting
      ? t('Why not the full amount?', 'Почему не вся сумма?')
      : !next
          ? t('Where did it come from?', 'Откуда эти деньги?')
          : fix.short
            ? t(`Can I still have ${eur(goal)}?`, `Получится ли собрать ${eur(goal)}?`)
            : ahead
              ? t('How much is left to save?', 'Сколько осталось накопить?')
              : maySkip
                ? t(`What if I skip ${next.month}?`, `А если пропустить ${monthName(next.index)}?`)
                : t('How much is left to save?', 'Сколько осталось накопить?')
  /** What a skip would do, without skipping anything. */
  const skipping = () => {
    const c = changeNext(running, month)
    const ways = c ? skips.map((w) => lower(wayWords(c, 0, w).title)) : []
    return t(`You’d still have ${eur(r.total)}, with ${ways.join(', or ')}.`, `Всё равно будет ${eur(r.total)}, если взять ${ways.join(' или ')}.`)
  }
  const left = () => eur(r.total - saved) + (next && next.index === end - 1 ? `, ${t('on ', '')}25 ${next.month}` : t(` by ${goalDate(running)}`, ` к ${goalDate(running)}`)) + t(`. Then you have ${eur(r.total)}.`, `. Тогда будет ${eur(r.total)}.`)
  const ask = (words: string) => {
    const say = (result: string) => update({ heard: { words, result } })
    if (off) return say(t(`On payday you usually have about ${eur(off.left + off.amount)}. ${eur(off.amount)} less leaves ${eur(off.left)}, and you always keep ${eur(limit)}.`, `В день зарплаты на счёте обычно около ${eur(off.left + off.amount)}. Минус ${eur(off.amount)} — это ${eur(off.left)}, а вы всегда оставляете ${eur(limit)}.`))
    if (offer && /\b(add|happens|bonus)\b|добав|что будет|преми/i.test(words)) {
      const o = work(offer)
      return say(t(`${eur(o.fromJune)} goes to your holiday, and ${eur(o.juneLeft)} stays in your account.`, `${eur(o.fromJune)} пойдут на отпуск, а ${eur(o.juneLeft)} останутся на счёте.`) + (offer.monthly ? '' : t(' You have it all then, so nothing more has to move.', ' Тогда вся сумма собрана, и больше ничего не нужно.')))
    }
    if (extra && offered && /\b(add|happens|extra)\b|добав|что будет/i.test(words)) return say(later(extra.base, offered))
    if (longer && offered && (typeof whenOf(words) === 'number' || /\b(later|finish|date)\b|позже|срок|перен/i.test(words))) return say(t(`${eur(offered.monthly)} is more than you had left in any of the last 6 months. By ${goalDate(longer)} it’s ${eur(longer.monthly)}.`, `${eur(offered.monthly)} — больше, чем оставалось в любом из последних 6 месяцев. А к ${goalDate(longer)} нужно ${eur(longer.monthly)}.`))
    if (waiting && !/\b(skip|pause)|пропус/i.test(words)) {
      const n = Number(digits(words).match(/\d+/)?.[0])
      if (n) return open(waiting, n, { words, result: t('This is what it changes. Nothing moves until you confirm.', 'Вот что изменится. Без вашего согласия ничего не уйдёт.') })
      if (held) return say(`${under(held)} ${t(`${eur(waiting.offer)} is what you can move and still keep it.`, `Без этого можно отложить ${eur(waiting.offer)}.`)}`)
      const ways = waysFor(waiting, waiting.offer, month).map((w) => lower(wayWords(waiting, waiting.offer, w).title))
      return say(t(`You’d still have ${eur(waiting.goal)}, with ${ways.join(', or ')}.`, `Всё равно будет ${eur(waiting.goal)}, но ${ways.join(' или ')}.`))
    }
    // "€350 just this month" changes one payday, not the plan.
    const once = Number(digits(words).match(/\d+/)?.[0])
    if (change && !asks && next && once && (/\b(once|only|just|this month|next month)\b|только|один раз|в этом месяце/i.test(words) || words.toLowerCase().includes(monthName(next.index, 'in').toLowerCase().slice(0, 4)))) return open(change, once, { words, result: t('This changes one payday, not your plan.', 'Это меняет одну зарплату, а не весь план.') })
    if (fix.short && /\bstill\b|получ|собрать/i.test(words)) {
      const ways = [fix.june && t(`${eur(fix.short)} more from your June bonus`, `ещё ${eur(fix.short)} из июньской премии`), fix.paydays && `${eur(fix.paydays.monthly)} ${from(month, end)}`].filter(Boolean)
      return say(t(`Yes, with ${ways.join(', or ')}.`, `Да, если взять ${ways.join(' или ')}.`))
    }
    if (ahead && /\bskip|пропус/i.test(words)) return say(t(`You’ll still have ${eur(r.total)} by ${goalDate(running)}. You can undo it until payday, 25 ${changed}.`, `К ${goalDate(running)} всё равно будет ${eur(r.total)}. Это можно отменить до зарплаты, 25 ${changed}.`))
    if (next && /\bskip|\bpause|пропус|пауз/i.test(words) && !maySkip) return say(fix.short ? t(`First adjust your plan to reach ${eur(goal)}.`, `Сначала измените план, чтобы собрать ${eur(goal)}.`) : t(`${next.month} has to stay, or you’d miss ${eur(r.total)}.`, `Без зарплаты 25 ${next.month} не получится собрать ${eur(r.total)}.`))
    if (next && /\b(what|if|can)\b.*\bskip|(что|если|можно).*пропус/i.test(words)) return say(skipping())
    if (next && /\bleft\b|остал/i.test(words)) return say(left())
    if (!next) return say(t(`You saved ${eur(saved)}, ${eur(r.fromPaydays)} from paydays${r.fromJune ? ` and ${eur(r.fromJune)} from your June bonus` : ''}.`, `Накоплено ${eur(saved)}: ${eur(r.fromPaydays)} с зарплат${r.fromJune ? ` и ${eur(r.fromJune)} из июньской премии` : ''}.`))
    const a = understand(words, plan)
    if (a.action === 'pause') return pause()
    if (a.to === undefined) return say(a.text)
    if (!canEdit) return say(t('The plan is almost done, so the amount stays.', 'План почти выполнен, поэтому сумма не меняется.'))
    update({ screen: 'plan', mode: 'voice', was: plan.monthly, wasEnd: plan.end, plan: { ...plan, monthly: a.to }, heard: { words, result: a.text } })
  }
  const due = waiting ?? off
  const date = next && `25 ${next.month}`
  /** What comes next. With everything saved, the amount says it all. */
  const line = due
    ? t(`${eur(waiting ? waiting.planned : off!.amount)} for ${monthName(due.at)} needs your answer.`, `${eur(waiting ? waiting.planned : off!.amount)} за ${monthName(due.at)} ждут ответа.`)
    : !next
      ? undefined
      : month === JUNE && running.june
        ? t(`Your June bonus added ${eur(r.steps[JUNE - 1].june)}. Next, ${eur(next.amount)} on ${date}.`, `Премия добавила ${eur(r.steps[JUNE - 1].june)}. Далее ${eur(next.amount)}, ${date}.`)
        : t(`Next, ${eur(next.amount)} on ${date}.`, `Далее ${eur(next.amount)}, ${date}.`)
  return (
    <Screen
      id="running"
      title={t('Holiday savings', 'Копилка «Отпуск»')}
      // Only an open banner takes this space, never what the panel says, so the chart stays where it is.
      roomy={!cheer && !approved}
      onBack={() => update({ screen: 'home', heard: null })}
      top={
        <>
          {approved && <Approved onClose={() => update({ approved: undefined })} />}
          {cheer && <Reward key={month} result={r} done={month} goal={Math.max(goal, GOAL)} onClose={() => update({ cheered: month })} />}
          {/* One headline: what she has. What comes next is a plain line under it. */}
          <Box className="facts" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-facts)', ...((cheer || approved) && { mt: 'var(--space-20)' }) }}>
            <Box>
              <Typography variant="h1" tabIndex={-1} sx={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-8)' }}>
                {eur(saved)}
                <Typography variant="h3" component="span" sx={{ whiteSpace: 'nowrap', '@media (max-width: 379px)': { fontSize: '1.5rem' }, color: 'var(--color-text-secondary)' }}>{next || fix.short ? `${t('of', 'из')} ${eur(goal)}` : t('saved', 'всего')}</Typography>
              </Typography>
              {line && <Typography variant="h4" component="p" sx={{ mt: 'var(--space-8)' }}>{line}</Typography>}
            </Box>
            <Divider inside />
            <PlanChart plan={running} running done={month} asking={waiting?.at ?? off?.at} />
            {month === JUNE && running.june && !cheer && <Typography>{t(`${eur(JUNE_PAY)} arrived in June. The other ${eur(JUNE_PAY - r.steps[JUNE - 1].june)} is still in your account.`, `В июне пришли ${eur(JUNE_PAY)}. На счёте ${eur(JUNE_PAY - r.steps[JUNE - 1].june)}.`)}</Typography>}
            {/* Already made up, so it is only a fact. Until then the assistant brings it up. */}
            {held && !april && !off && !fix.short && month === held.at && !r.steps[month - 1].add && <Typography>{t(`${heldName} was skipped.`, `${cap(heldName!)} пропущен.`)} {under(held)}</Typography>}
            {!off && !fix.short && r.total < GOAL && <Typography>{t(`That makes ${eur(r.total)} by ${goalDate(running)}, not ${eur(GOAL)}.`, `К ${goalDate(running)} будет ${eur(r.total)}, а не ${eur(GOAL)}.`)}</Typography>}
          </Box>
        </>
      }
      panel={
        <PanelBody>
          {heard && <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} />}
          {off && <ClashCard clash={off} limit={limit} onKeep={(limit) => update({ limit, running: keepNow(running, month, limit), heard: null })} onPlan={(running) => update({ running, heard: null })} />}
          {/* What the bank asks and confirms is straight on the panel, with the panel's own buttons. */}
          {asks && !off && (
            <Box role="group" aria-labelledby="asks" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Typography id="asks" variant="h4" component="h2">{waiting ? t(`${name} is on a diet. Move just ${eur(asks.offer)}?`, `${cap(name)} на диете. Отложим ${eur(asks.offer)}?`) : t(`${eur(asks.offer - asks.planned)} more left than usual. Add it?`, `Осталось на ${eur(asks.offer - asks.planned)} больше. Добавить?`)}</Typography>
                {waiting && held && <Typography>{t(`${eur(held.add)} would leave ${eur(held.left)}, under your ${eur(held.limit)}.`, `Если уйдут ${eur(held.add)}, останется ${eur(held.left)}, а нужно ${eur(held.limit)}.`)}</Typography>}
                {before && offered && <Typography>{longer ? t(`From ${monthName(month)} it’s then ${eur(offered.monthly)} a month, or ${eur(longer.monthly)} if you finish in ${monthName(endOf(longer) - 1)}.`, `С ${monthName(month, 'of')} нужно ${eur(offered.monthly)} в месяц, а если закончить в ${monthName(endOf(longer) - 1, 'in')} — ${eur(longer.monthly)}.`) : later(before, offered)}</Typography>}
              </Box>
              <Row>
                <Button variant="contained" onClick={() => answer(offered)}>{waiting ? t('Move', 'Отложить') : t('Add', 'Добавить')} {eur(waiting ? asks.offer : asks.offer - asks.planned)}</Button>
                {waiting
                  ? skipped && <Button variant="outlined" sx={outline} onClick={() => answer(skipped)}>{t('Move nothing', `0\u00a0€ ${/^[вВ]/.test(monthName(month - 1, 'in')) ? 'во' : 'в'} ${monthName(month - 1, 'in')}`)}</Button>
                  : <Button variant="outlined" sx={outline} onClick={() => update({ running: { ...running, kept: true }, heard: null })}>{t('Not now', 'Не сейчас')}</Button>}
              </Row>
              {/* No fill: a third way, quieter than the two above. The margins take off the air a button without a fill has around its word. */}
              {longer && <Button variant="outlined" sx={{ height: 'var(--size-touch)', m: '-4px 0 -8px', '&&, &&:hover': { background: 'none' } }} onClick={() => answer(longer)}>{t(`Finish in ${monthName(endOf(longer) - 1)} instead`, `Закончить в ${monthName(endOf(longer) - 1, 'in')}`)}</Button>}
            </Box>
          )}
          {answered && !heard && (
            <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-12)', '& .MuiButton-root': { height: 'var(--size-touch)', minHeight: 0, borderRadius: 'var(--radius-inner)' } }}>
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Typography variant="h4" component="h2">{answered.title}</Typography>
                <Typography>{answered.text}</Typography>
              </Box>
              {/* No fill: it is a way back, not a next step. Its word ends where the buttons below end. */}
              <Button variant="outlined" sx={{ flexShrink: 0, px: 'var(--space-12)', mr: 'calc(-1 * var(--space-12))', '&&, &&:hover': { background: 'none' } }} onClick={() => update({ running: answered.undone, heard: null })}>{t('Undo', 'Вернуть')}</Button>
            </Box>
          )}
          {held && !asks && !off && !offer && fix.short > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
              {/* An open answer already says it, so only the button stays. */}
              {!heard && <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Typography variant="h4" component="h2">{t(`${heldName} was skipped, ${eur(fix.short)} to make up`, `Без ${monthName(held.at - 1, 'of')} не хватает ${eur(fix.short)}`)}</Typography>
                <Typography>{under(held)}</Typography>
              </Box>}
              <Button variant="contained" onClick={() => update({ screen: 'fix', plan: fix.june ?? fix.paydays, heard: null })}>{t(`Adjust to reach ${eur(goal)}`, `Вернуться к ${eur(goal)}`)}</Button>
            </Box>
          )}
          {offer && !off && (
            <Box role="group" aria-labelledby="arrived" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Typography id="arrived" variant="h4" component="h2">{t(`Your June bonus arrived, ${eur(JUNE_PAY)}`, `Пришла июньская премия, ${eur(JUNE_PAY)}`)}</Typography>
                <Typography>{t(`Add ${eur(work(offer).fromJune)} to have ${eur(work(offer).total)}?`, `Добавить ${eur(work(offer).fromJune)}, чтобы было ${eur(work(offer).total)}?`)}</Typography>
              </Box>
              <Row>
                <Button variant="contained" onClick={add}>{t('Add', 'Добавить')} {eur(work(offer).fromJune)}</Button>
                {/* Only when the plan gets there without it. */}
                {r.total >= GOAL && <Button variant="outlined" sx={outline} onClick={() => update({ running: { ...running, declined: true }, heard: null })}>{t('Not now', 'Не сейчас')}</Button>}
              </Row>
            </Box>
          )}
          <Actions>
            {(!next || ahead || mayChange || mayEdit) && <Row>
              {!next && !ahead && <Button variant="outlined" sx={outline} onClick={() => update({ screen: 'home', heard: null })}>{t('See your savings goals', 'К моим целям')}</Button>}
              {ahead ? (
                <Button variant="outlined" sx={{ ...fit, ...outline }} startIcon={<UndoIcon />} onClick={() => update({ running: undo(running), heard: null })}>{mayEdit ? t(`Undo ${changedName}`, `Вернуть ${changedName}`) : running.next ? t(`Undo the ${changedName} change`, `Вернуть ${changedName}`) : t(`Undo skipping ${changedName}`, `Вернуть ${changedName}`)}</Button>
              ) : (
                mayChange && <Button variant="outlined" sx={{ ...fit, ...outline }} onClick={pause}>{t(`Change ${monthName(change!.at)}`, `Изменить ${monthName(change!.at)}`)}</Button>
              )}
              {mayEdit && <Button variant="outlined" sx={{ ...fit, ...outline }} onClick={edit}>{t('Change plan', 'Весь план')}</Button>}
            </Row>}
            <AskBar prompt={next ? t('Ask, or say a change', 'Спросите или измените') : t('Ask about your savings', 'Спросите о накоплениях')} hears={hears} onAsk={ask} />
          </Actions>
        </PanelBody>
      }
    />
  )
}

/** A payday was skipped by "Always keep". Every choice here still reaches the goal. */
export function Fix({ state, update }: ScreenProps) {
  const { plan, running, heard, month } = state
  if (!running?.held) return null
  const { held } = running
  const { june, paydays, short } = fixes(running, month)
  const viaPaydays = plan.monthly === paydays?.monthly
  const end = endOf(running)
  const monthly = <PlanWord colour="payday">{eur(plan.monthly)}</PlanWord>
  const extra = <PlanWord colour="june">{eur(short)}</PlanWord>
  const pick = (plan: Plan) => update({ plan, heard: null })
  const total = <GoalWords plan={plan} />
  const ask = (words: string) => {
    const base = { ...settle(june ?? running, month), bonus: undefined }
    const a = understand(words, base)
    if (a.to !== undefined && month < JUNE && end - month > 1) return update({ screen: 'plan', mode: 'voice', was: base.monthly, wasEnd: base.end, plan: { ...base, monthly: a.to }, heard: { words, result: a.text } })
    const why = /\b(why|skipped)\b|почему|пропущ/i.test(words)
    update({ heard: { words, result: why ? t(`Saving ${eur(held.add)} would have left ${eur(held.left)} in your account. You always keep ${eur(held.limit)}.`, `Если бы ушли ${eur(held.add)}, на счёте осталось бы ${eur(held.left)}. А вы всегда оставляете ${eur(held.limit)}.`) : a.text } })
  }
  return (
    <Screen
      id="fix"
      title={t(`${monthName(held.at - 1)} skipped`, 'Пропуск')}
      onBack={() => update({ screen: 'running', heard: null })}
      top={
        <>
        {viaPaydays ? (
          <Sentence>{t(<>Save {monthly} {from(month, end)}, and still have {total}</>, <>Откладывайте {monthly} {from(month, end)}, и всё равно будет {total}</>)}</Sentence>
        ) : (
          <Sentence>{t(<>Add {extra} from your June bonus, and still have {total}</>, <>Добавьте {extra} из премии, и всё равно будет {total}</>)}</Sentence>
        )}
        <Facts><PlanChart plan={plan} running done={month} /></Facts>
        </>
      }
      panel={
        <PanelBody>
          <Options label={t(`How to still reach ${eur(held.goal)}`, `Как всё-таки собрать ${eur(held.goal)}`)}>
            {june && <OptionCard title={t(`${eur(short)} from your June bonus`, `${eur(short)} из премии`)} detail={month < end ? t(`Every payday stays at ${eur(running.monthly)}.`, `С зарплат по-прежнему ${eur(running.monthly)}.`) : inAccount()} chosen={!viaPaydays} onClick={() => pick(june)} />}
            {paydays && <OptionCard title={`${eur(paydays.monthly)} ${from(month, end)}`} detail={aboveSafe(paydays.monthly, true)} chosen={viaPaydays} onClick={() => pick(paydays)} />}
          </Options>
          {heard && <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} />}
          <Actions>
            <Row>
              <Button variant="contained" onClick={() => update({ screen: 'running', running: plan, heard: null })}>{t('Change my plan', 'Изменить план')}</Button>
              <Button variant="outlined" sx={{ flex: '0 0 auto !important', ...outline }} onClick={() => update({ screen: 'running', heard: null })}>{t('Cancel', 'Отмена')}</Button>
            </Row>
            <AskBar prompt={t('Ask, or say a change', 'Спросите или измените')} hears={t(`Why was ${monthName(held.at - 1)} skipped?`, `Почему ${monthName(held.at - 1)} пропущен?`)} onAsk={ask} />
          </Actions>
        </PanelBody>
      }
    />
  )
}

const clampTo = (c: Change, n: number) => Math.min(c.max, Math.max(c.min, n === c.planned ? n : Math.round(n / STEP) * STEP))

/** A way in words. More saved now means less later. */
function wayWords(c: Change, amount: number, { by, plan }: Way): { title: string; detail: string } {
  const gap = eur(Math.abs(c.planned - amount))
  const less = amount < c.planned
  const later = c.at + 1
  const end = endOf(plan)
  if (by === 'june') return {
    title: less ? t(`${gap} more from June bonus`, `Ещё ${gap} из премии`) : t(`${gap} less from June bonus`, `Из премии на ${gap} меньше`),
    detail: later < end ? t(`Every other payday stays at ${eur(c.base.monthly)}.`, `С других зарплат те же ${eur(c.base.monthly)}.`) : inAccount(),
  }
  return {
    title: `${eur(plan.monthly)} ${from(later, end)}`,
    detail: less && plan.monthly > LOWEST_LEFT ? t(`${eur(plan.monthly - LOWEST_LEFT)} more than was left in August.`, `В августе осталось ${eur(LOWEST_LEFT)}.`) : t(`It was ${eur(c.base.monthly)}.`, `Было ${eur(c.base.monthly)}.`),
  }
}

const choice = (on: boolean) => ({ minWidth: 0, minHeight: 64, fontFamily: 'inherit', borderRadius: 'var(--radius-card)', fontSize: '1rem', fontWeight: 600, whiteSpace: 'nowrap', boxShadow: `inset 0 0 0 2px var(${on ? '--color-border-strong' : '--color-border-choice'})` }) as const

/**
 * One payday moves another amount, or nothing. Everything after it is worked out again, so the goal stays.
 * The bank suggests an amount and a way. Marta can change both.
 */
export function Pause({ state, update }: ScreenProps) {
  const { plan, running, heard, month } = state
  /** She opened the amount herself, so the keyboard goes there too. */
  const [picked, setPicked] = useState(false)
  /** The typed number cannot be used yet, so there is nothing to confirm. */
  const [wrong, setWrong] = useState(false)
  const c = running && changeNext(running, month)
  if (!running || !c) return null
  const { at, planned, min, max } = c
  const amount = plan.next ?? c.offer
  const name = monthName(at)
  const ways = waysFor(c, amount, month)
  const same = amount === planned
  const by = plan.bonus === undefined ? 'june' : 'paydays'
  const chosen = ways.find((w) => w.by === by) ?? ways[0]
  const shown = chosen?.plan ?? { ...c.base, goal: c.base.june ? c.goal : undefined }
  const words = chosen && wayWords(c, amount, chosen)
  /** The planned amount, which needs no way. It only remembers the one she picked. */
  const planAsIs = (by: Way['by']): Plan => ({ ...c.base, next: planned, bonus: by === 'paydays' ? c.bonus : undefined })
  /** Keeps the way she picked while the amount changes. */
  const set = (n: number, heard: { words: string; result: string } | null = null) => {
    const list = waysFor(c, n, month)
    update({ plan: (list.find((w) => w.by === by) ?? list[0])?.plan ?? planAsIs(by), heard })
  }
  const step = (d: 1 | -1) => set(Math.min(max, Math.max(min, d > 0 ? (Math.floor(amount / STEP) + 1) * STEP : (Math.ceil(amount / STEP) - 1) * STEP)))
  const ask = (said: string) => {
    const say = (result: string, way?: Way) => update({ ...(way && { plan: way.plan }), heard: { words: said, result } })
    const n = Number(digits(said).match(/\d+/)?.[0])
    if (/\bskip|пропус/i.test(said) && min === 0) return set(0, { words: said, result: t(`Nothing moves in ${name}.`, `За ${name} ничего не уйдёт.`) })
    if (n) {
      const to = clampTo(c, /\bless\b|меньше/i.test(said) ? amount - n : /\bmore\b|больше/i.test(said) ? amount + n : n)
      return set(to, { words: said, result: to === n || /less|more|меньше|больше/i.test(said) ? t(`Changed to ${eur(to)}.`, `Теперь ${eur(to)}.`) : n > to ? t(`${eur(to)} is the most for ${name}.`, `${eur(to)} — это максимум за ${name}.`) : t(`${eur(to)} is the least that still reaches ${eur(c.goal)}.`, `${eur(to)} — это минимум, чтобы собрать ${eur(c.goal)}.`) })
    }
    const other = ways.find((w) => w.by === (/\b(keep|without|later|leave)\b|не трогать|дальше|потом/i.test(said) ? 'paydays' : /\bbonus\b|преми/i.test(said) ? 'june' : ''))
    if (other) {
      const w = wayWords(c, amount, other)
      return say(`${t('Then it’s', 'Тогда')} ${lower(w.title)}. ${w.detail}`, other)
    }
    say(words ? t(`${words.title}. You still have ${eur(c.goal)} by ${goalDate(running)}.`, `${words.title}. К ${goalDate(running)} всё равно будет ${eur(c.goal)}.`) : t(`You can change what moves in ${name}.`, `Можно изменить сумму за ${name}.`))
  }
  const confirm = () => {
    update({ screen: 'running', running: chosen ? chosen.plan : running, ...(c.why && { cheered: month }), heard: null })
  }
  /** The amounts with the most to say below the number. Their room is always kept, so nothing moves while she changes it. */
  const widest = [min, planned - STEP, planned + STEP, max].filter((n) => n >= min && n <= max && n !== planned).map((n) => ({ n, list: waysFor(c, n, month) }))
  /** With one way there is nothing to pick, so it is plain text and does not look like a choice. */
  const pickable = widest.some(({ list }) => list.length > 1)
  const makeUp = (n: number, list: Way[], live: boolean) => {
    if (!list.length && pickable) return (
      <Options label={t('What makes up for a change', 'За счёт чего менять сумму')}>
        <OptionCard title={t('June bonus covers the change', 'Разницу покроет премия')} detail={t(`Every other payday stays at ${eur(c.base.monthly)}.`, `С других зарплат те же ${eur(c.base.monthly)}.`)} chosen={live && by === 'june'} onClick={() => update({ plan: planAsIs('june'), heard: null })} />
        <OptionCard title={t('Later paydays cover the change', 'Разницу покроют зарплаты')} detail={t(`The June bonus part stays at ${eur(c.bonus)}.`, `Из премии те же ${eur(c.bonus)}.`)} chosen={live && by === 'paydays'} onClick={() => update({ plan: planAsIs('paydays'), heard: null })} />
      </Options>
    )
    if (!list.length) return <Typography>{t(`As planned, you have ${eur(c.goal)} by ${goalDate(running)}.`, `По плану к ${goalDate(running)} будет ${eur(c.goal)}.`)}</Typography>
    if (!pickable) {
      const { title, detail } = wayWords(c, n, list[0])
      return <><Typography variant="h4" component="p">{title}</Typography><Typography>{detail}</Typography></>
    }
    return (
      <Options label={t(`How to still reach ${eur(c.goal)}`, `Как всё равно собрать ${eur(c.goal)}`)}>
        {list.map((w) => <OptionCard key={w.by} {...wayWords(c, n, w)} chosen={live && w === chosen} onClick={() => update({ plan: w.plan, heard: null })} />)}
      </Options>
    )
  }
  const word = <PlanWord colour="payday">{eur(amount)}</PlanWord>
  const total = <GoalWords plan={shown} />
  // The frame around the number already holds them, so they need no circle of their own.
  const round = { width: 'var(--size-touch)', height: 56, '@media (max-width: 379px)': { width: 36 }, '&, &:hover, &.Mui-disabled': { background: 'none' } }
  return (
    <Screen
      id="pause"
      title={t(`${name}’s amount`, `Сумма за ${name}`)}
      onBack={() => update({ screen: 'running', heard: null })}
      top={
        <>
          <Sentence>
            {amount
              ? t(<>{word} in {name}, and<br />{total}</>, <>{word} в {monthName(at, 'in')} — и<br />{total}</>)
              : t(<>Skip {name}, and still have {total}</>, <>Пропустите {name} — и&nbsp;{total}</>)}
          </Sentence>
          <Facts className="adjusting"><PlanChart plan={shown} running done={month} keepJune={c.bonus > 0} /></Facts>
        </>
      }
      panel={
        <PanelBody>
          {/* Two choices, so it is clear what each one does. The amount shows only when she wants another one. */}
          <Box role="group" aria-label={t(`What to do in ${name}`, `Что сделать за ${name}`)} sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(0, 1fr)', gap: 'var(--space-8)' }}>
            {min === 0 && <ButtonBase aria-pressed={!amount} onClick={() => { setPicked(false); set(0) }} sx={{ ...choice(!amount), px: 'var(--space-8)' }}>{t(`Skip ${name}`, 'Пропустить')}</ButtonBase>}
            {amount || min > 0 ? (
              <Box role="group" aria-label={t(`Amount for ${name}`, `Сумма за ${name}`)} sx={{ ...choice(true), '&:has(input:focus)': { boxShadow: 'inset 0 0 0 4px var(--color-border-strong)' }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 'var(--space-4)' }}>
                <IconButton autoFocus={picked} aria-label={t('€10 less', 'На 10 € меньше')} disabled={amount <= Math.max(min, STEP)} onClick={() => { setWrong(false); step(-1) }} sx={round}><MinusIcon /></IconButton>
                <AmountInput label={t(`Amount for ${name}, in euros`, `Сумма за ${name}, в евро`)} note={same ? t('as planned', 'по плану') : t(`plan ${eur(planned)}`, `план ${eur(planned)}`)} value={amount} min={min} max={max} onWrong={setWrong} onChange={set} />
                <IconButton aria-label={t('€10 more', 'На 10 € больше')} disabled={amount >= max} onClick={() => { setWrong(false); step(1) }} sx={round}><PlusIcon /></IconButton>
              </Box>
            ) : (
              <ButtonBase aria-pressed={false} onClick={() => { setPicked(true); set(c.why ? c.offer : planned) }} sx={{ ...choice(false), px: 'var(--space-8)' }}>{t('Change amount', 'Другая сумма')}</ButtonBase>
            )}
          </Box>
          <Box sx={{ display: 'grid', '& > *': { gridArea: '1 / 1', minWidth: 0 }, '& [role=radiogroup]': { gap: 'var(--space-8)' } }}>
            {widest.map(({ n, list }) => <Box key={n} aria-hidden inert sx={{ visibility: 'hidden' }}>{makeUp(n, list, false)}</Box>)}
            <Box>{makeUp(amount, ways, true)}</Box>
          </Box>
          {heard && <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} />}
          <Actions>
            <Row>
              <Button variant="contained" disabled={same || wrong} onClick={confirm}>{same ? t('Nothing changed', 'Без изменений') : t('Confirm', 'Подтвердить')}</Button>
              <Button variant="outlined" sx={{ flex: '0 0 auto !important', ...outline }} onClick={() => update({ screen: 'running', heard: null })}>{t('Cancel', 'Отмена')}</Button>
            </Row>
            <AskBar prompt={t('Ask, or say an amount', 'Спросите или назовите сумму')} hears={ways.length > 1 ? (amount < planned ? t('What if I keep the bonus?', 'А если не трогать премию?') : t('Can I pay less later instead?', 'Можно потом откладывать меньше?')) : t('How is it made up?', 'Откуда взять эти деньги?')} onAsk={ask} />
          </Actions>
        </PanelBody>
      }
    />
  )
}
