import HolidayIcon from '@mui/icons-material/BeachAccessOutlined'
import LaptopIcon from '@mui/icons-material/LaptopOutlined'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Fragment, useEffect } from 'react'
import { AskBar, Wave } from '../components/AskBar'
import { LeftOverChart, Legend } from '../components/Charts'
import { PlanWord, Sentence } from '../components/PlanWord'
import { AccountCard, GoalCard, Heard, PlanCard } from '../components/Rows'
import { Actions, Divider, Facts, Fold, PanelBody, Row, Screen } from '../components/Screen'
import { t } from '../lang'
import { cancel, listen, stop, useSpeech } from '../speech'
import { LOWEST_LEFT, ENDS, GOAL, JUNE_PAY, LEFT_OVER, SAFE, START, account, changeNow, clash, dateOf, endOf, eur, fixes, fullFor, goalDate, keepNow, monthName, nextPayday, savedAfter, settle, shortMonth, understand, work, type Plan } from '../plan'
import type { AppState } from '../state'
import { outline } from '../components/styles'

export interface ScreenProps {
  state: AppState
  update: (change: Partial<AppState>) => void
}

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase())

/** The example of a goal. It plays when she taps the field. */
const exampleWish = () => t('I want to save €3,000 for a holiday next summer, but I don’t know how much I can afford to save every month.', 'Хочу накопить 3000\u00a0€ на отпуск следующим летом, но не знаю, сколько могу откладывать каждый месяц.')

const MONTH = 'june|july|august|(?:начал[оу] |конц[еу] )?(?:июн|июл|август)[а-я]*'
/** Amounts and times, the two things the plan is made from. */
const FACT = new RegExp(`(€\\s?\\d[\\d.,]*\\d|\\d[\\d.,\\s\\u00a0]*(?:€|euros?|евро)|(?:next|this|early|late) summer|(?:следующим|этим|следующее|это|следующего) лет(?:ом|о|а)|\\bsummer\\b|${MONTH})`, 'gi')
/** One item per word, so they can appear one by one. A fact stays in one piece. */
const spoken = (words: string) =>
  words.split(FACT).flatMap((part, i) => {
    if (i % 2) return [{ word: part.trim(), fact: true, space: true }]
    // Punctuation right after a fact belongs to it.
    return part.split(/ +/).filter(Boolean).map((word) => ({ word, fact: false, space: true }))
  }).reduce<{ word: string; fact: boolean; after: string }[]>((list, { word, fact }) => {
    if (!fact && /^[,.;:!?…]+$/.test(word) && list.length) list[list.length - 1].after = word
    else list.push({ word, fact, after: '' })
    return list
  }, [])

/**
 * Home and the wish are one screen. The panel slides up from the ask bar,
 * and what Marta says takes the place of the question.
 */
export function Start({ state, update }: ScreenProps) {
  const { screen, draft, running, heard, month } = state
  const home = screen === 'home'
  const example = exampleWish()
  const end = endOf(state.plan)
  const r = running && work(running)
  const saved = r ? savedAfter(r, month) : 0
  const next = r && nextPayday(r, month)
  const short = running ? fixes(running, month).short : 0
  const last = running ? endOf(running) : 7
  const asks = running ? changeNow(running, month) : undefined
  const waiting = asks?.why === 'tight'
  const off = running && !waiting ? clash(running, month, state.limit) : undefined
  /** The running plan follows the setting at once. */
  const keep = (limit: number) => ({ limit, running: running && keepNow(running, month, limit) })
  const nextLine = waiting
    ? t(`Your bank has a question about ${monthName(month - 1)}.`, `У банка есть вопрос про ${monthName(month - 1)}.`)
    : off
    ? t(`${eur(off.amount)} is too much to keep ${eur(state.limit)}.`, `${eur(off.amount)} — слишком много, чтобы оставлять ${eur(state.limit)}.`)
    : short && r
      ? t(`${monthName(running!.held!.at - 1)} was skipped. Adjust your plan to reach ${eur(r.total + short)}.`, `${cap(monthName(running!.held!.at - 1))} пропущен. Измените план, чтобы собрать ${eur(r.total + short)}.`)
      : next
        ? (running?.held?.at === month && !r.steps[month - 1].add ? t(`${monthName(month - 1)} was skipped. `, `${cap(monthName(month - 1))} пропущен. `) : '') + t(`Next, ${eur(next.amount)} on 25 ${next.month}.`, `Следующие ${eur(next.amount)} уйдут 25 ${next.month}.`)
        : month < last && running?.monthly
          ? t(`${monthName(last - 1)} is skipped.`, `${monthName(last - 1)} пропущен.`.replace(/^./, (c) => c.toUpperCase()))
          : t(`Reached in ${monthName(month - 1)}`, `Собрано в ${monthName(month - 1, 'in')}`)
  /** Once money is moving, the holiday is a plan to follow, not a new wish. */
  const progress = (words: string) => update({ heard: { words, result: t(`${eur(saved)} saved for your holiday`, `На отпуск накоплено ${eur(saved)}`) + (short || next || (month < last && running?.monthly) ? `. ${nextLine}` : t(', ready to spend.', ', можно тратить.')) } })

  const speak = () => {
    listen('wish', example)
    update(home ? { screen: 'ask', heard: null } : { heard: null })
  }
  const speech = useSpeech('wish', () => update({ plan: START, heard: null }))
  const listening = !home && speech.on

  // Back while listening turns the microphone off.
  useEffect(() => {
    if (home && speech.on) cancel()
  }, [home, speech.on])
  const words = spoken(example)
  const count = home ? 0 : listening ? spoken(speech.text).length : words.length
  /** The question stays until her first word. */
  const asking = !count
  return (
    <Screen
      id={screen}
      title={home ? t('Savings goals', 'Мои цели') : t('New goal', 'Новая цель')}
      bigTitle={home}
      ink={home}
      roomy
      onBack={home ? undefined : () => update({ screen: 'home', heard: null })}
      top={
        <>
          <Fold open={home}>
            <Box sx={{ pb: r || draft ? 'var(--space-20)' : 0, display: 'flex', flexDirection: 'column', gap: 'var(--gap-cards)' }}>
              {r && (
                <GoalCard
                  Icon={HolidayIcon}
                  title={t('Holiday savings', 'Копилка «Отпуск»')}
                  saved={saved}
                  goal={off?.goal ?? r.total + short}
                  detail={nextLine}
                  onClick={() => update({ screen: 'running', heard: null })}
                />
              )}
              {draft && (
                <PlanCard
                  Icon={HolidayIcon}
                  title={running ? t('Changed holiday plan, draft', 'Новый план отпуска, черновик') : t('Holiday plan, draft', 'План отпуска, черновик')}
                  detail={t(`${eur(work(draft).total)} by ${goalDate(draft)}. No money moves yet.`, `${eur(work(draft).total)} к ${goalDate(draft)}. Деньги пока на месте.`)}
                  onClick={() => {
                    const plan = running ? { ...draft, past: settle(running, month).past } : draft
                    // If it no longer fits what she always keeps, that is settled first.
                    update({ screen: clash({ ...plan, held: undefined }, month, state.limit) ? 'plan' : 'approve', mode: 'read', plan, heard: null })
                  }}
                />
              )}
            </Box>
          </Fold>
          {/* The invitation. Tapping the bar leaves the question where it is and folds the rest away. Her words then take its place. A running plan does too. */}
          <Box sx={{ display: 'grid', '& > *': { gridArea: '1 / 1', minWidth: 0 } }}>
            <Fold open={!home || !running}>
              <Typography variant="h2" component={home ? 'h2' : 'p'} aria-hidden={!asking} sx={{ opacity: asking ? 1 : 0, transition: `opacity ${asking ? 200 : 60}ms ease-out` }}>{t('What do you want to save for?', 'На что хотите накопить?')}</Typography>
            </Fold>
            <Fold open={!home}>
              <Sentence size="large">
                {words.map(({ word, fact, after }, i) => (
                  <Fragment key={i}>
                    {/* Words of the example already have their place, so the lines never jump. */}
                    <Box component="span" sx={{ whiteSpace: 'nowrap', opacity: i < count ? 1 : 0, transition: 'opacity 200ms ease-out' }}>
                      {fact ? <PlanWord colour="goal" plain={listening}>{word}</PlanWord> : word}{after}
                    </Box>{' '}
                  </Fragment>
                ))}
              </Sentence>
            </Fold>
          </Box>
          <Fold open={home}>
            <Box sx={{ pb: 'var(--space-20)', display: 'flex', flexDirection: 'column', gap: 'var(--gap-cards)' }}>
              {!running && (
                <Typography sx={{ pt: 'var(--space-8)', pb: 'var(--space-12)', color: 'var(--color-text-secondary)' }}>{t('One sentence is enough, like “€3,000 for a holiday next summer”.', 'Хватит одной фразы, например: «3000\u00a0€ на отпуск следующим летом».')}</Typography>
              )}
              <AccountCard amount={account(month, running)} paid={monthName(month)} limit={state.limit} onChange={(limit) => update({ ...keep(limit), heard: null })} />
              <Typography variant="h4" component="h2" sx={{ pt: 'var(--space-16)', pb: 'var(--space-4)' }}>{t('Past goals', 'Прошлые цели')}</Typography>
              {/* A finished goal, so it takes nothing from the money being planned. */}
              <GoalCard Icon={LaptopIcon} title={t('New laptop', 'Новый ноутбук')} saved={900} goal={900} detail={t('Reached in May', 'Собрано в мае')} />
            </Box>
          </Fold>
        </>
      }
      panel={
        <Box sx={{ px: 'var(--space-24)', overflow: 'clip' }}>
          {/* No room is kept for this while she speaks. The panel grows when there is something to answer. */}
          <Fold still open={!home && !listening}>
            <Box sx={{ pt: 'var(--space-20)' }}>
              {!home && heard ? <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} /> : (
                <>
                  <Typography id="by">
                    {t('Summer can be June, July or August. By when do you need the money?', 'Лето — это июнь, июль или август. К какому месяцу нужны деньги?')}
                  </Typography>
                  <Box role="radiogroup" aria-labelledby="by" sx={{ pt: 'var(--space-12)', display: 'flex', gap: 'var(--space-8)' }}>
                    {ENDS.map((n) => (
                      <ButtonBase key={n} role="radio" aria-checked={n === end} onClick={() => update({ plan: { ...START, end: n } })} sx={{ flex: '1 1 0', minHeight: 'var(--size-button)', flexDirection: 'column', borderRadius: 'var(--radius-card)', boxShadow: `inset 0 0 0 2px var(${n === end ? '--color-border-strong' : '--color-border-card'})` }}>
                        <Typography variant="h4" component="span">{dateOf(n).replace(monthName(n - 1, 'of'), shortMonth(['Jun', 'Jul', 'Aug'][n - 6]).toLowerCase().replace(/^[a-z]/, (c) => c.toUpperCase()))}</Typography>
                        <Typography variant="caption" component="span">{t(`${eur(fullFor(n))} a month`, `${eur(fullFor(n))} в месяц`)}</Typography>
                      </ButtonBase>
                    ))}
                  </Box>
                </>
              )}
            </Box>
          </Fold>
          <Actions><Box>
            {home && heard && <Box sx={{ pb: 'var(--space-16)' }}><Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} /></Box>}
            <Fold still open={!home}>
              <Box sx={{ pb: 'var(--space-12)' }}>
                {listening ? (
                  <Row>
                    <Button variant="contained" onClick={stop}>{t('Done', 'Готово')}</Button>
                    <Button variant="outlined" sx={{ flex: '0 0 auto !important', ...outline }} onClick={() => update({ screen: 'home', heard: null })}>{t('Cancel', 'Отмена')}</Button>
                  </Row>
                ) : (
                  <Row><Button variant="contained" onClick={() => update({ screen: 'free', plan: { ...START, end }, heard: null })}>{t('Show me what I can save', 'Показать, сколько получится')}</Button></Row>
                )}
              </Box>
            </Fold>
            {listening ? (
              <Wave />
            ) : home && running ? (
              <AskBar key="ask" prompt={t('Ask about your savings', 'Спросите о накоплениях')} hears={t('How is my holiday going?', 'Как там мой отпуск?')} onAsk={progress} />
            ) : (
              <AskBar key="wish" prompt={home ? t('Say what you want to save for', 'Скажите, на что накопить') : t('Not right? Say it again', 'Не так? Скажите ещё раз')} onMic={speak} />
            )}
          </Box></Actions>
        </Box>
      }
    />
  )
}

/** What the goal takes without the bonus. */
const without = (end: number): Plan => ({ monthly: fullFor(end), june: false, end })

/** Her goal first: what it takes every month. Then the bonus, which makes it easier. */
export function Free({ state, update }: ScreenProps) {
  const { heard } = state
  const { unsure } = state.plan
  const end = endOf(state.plan)
  const full = fullFor(end)
  const hard = LEFT_OVER.filter((m) => m.left < full)
  const off = clash(without(end), 0, state.limit)
  const names = hard.map((m) => shortMonth(m.month)).join(', ')
  const notSure = () => {
    update({ plan: { ...without(end), unsure: true }, heard: null })
    // The card folds away, so the keyboard goes back to the top of the screen.
    document.querySelector<HTMLElement>('.phone h1')?.focus({ preventScroll: true })
  }
  const ask = (words: string) => {
    const plan = unsure ? state.plan : { ...START, end }
    const a = understand(words, plan)
    // Another month changes the numbers on this screen.
    if (a.end) return update({ plan: { ...(unsure ? { ...without(a.end), unsure } : { ...START, end: a.end }) }, heard: { words, result: t(`By ${dateOf(a.end)} it takes ${eur(fullFor(a.end))} a month.`, `К ${dateOf(a.end)} нужно ${eur(fullFor(a.end))} в месяц.`) } })
    const result = /\b(manage|every month|why|too much|average|lowest)\b|потян|хватит|справл|почему|много|средн/i.test(words)
      ? hard.length === LEFT_OVER.length
        ? t(`Not from what is left now. All 6 months had less than ${eur(full)}.`, `Пока нет: во всех 6 месяцах осталось меньше ${eur(full)}.`)
        : t(`In ${6 - hard.length} of the last 6 months, yes. Less than ${eur(full)} was left in: ${names}.`, `В ${6 - hard.length} из последних 6 месяцев — да. Меньше ${eur(full)} осталось: ${names}.`)
      : a.to !== undefined ? t('You can set your own amount in the next step.', 'Свою сумму можно задать на следующем шаге.') : a.text
    update({ heard: { words, result } })
  }
  return (
    <Screen
      id="free"
      title={t('Monthly amount', 'В месяц')}
      onBack={() => update({ screen: 'ask', heard: null })}
      top={
        <>
          <Sentence size="large">
            {t(
              <><PlanWord colour="goal">{eur(GOAL)}</PlanWord> by {goalDate(state.plan).replace(' ', '\u00a0')} takes <PlanWord colour="payday">{eur(full)}</PlanWord> a&nbsp;month.</>,
              <><PlanWord colour="goal">{eur(GOAL)}</PlanWord> к&nbsp;{goalDate(state.plan).replace(' ', '\u00a0')} — это <PlanWord colour="payday">{eur(full)}</PlanWord> в&nbsp;месяц.</>,
            )}
          </Sentence>
          <Facts>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <Typography variant="h4" component="h2">{t(`Left over in the last 6 months, on top of your ${eur(state.limit)}`, `Остаток за последние 6 месяцев сверх ваших ${eur(state.limit)}`)}</Typography>
              <Legend items={[...(hard.length < 6 ? [{ colour: 'over' as const, label: t(`More than ${eur(full)}`, `Больше ${eur(full)}`) }] : []), { colour: 'under', label: t(`Less than ${eur(full)}`, `Меньше ${eur(full)}`) }]} />
            </Box>
            <LeftOverChart amount={full} />
            <Divider inside />
            <Box>
            <Typography>
              {hard.length === 6 ? t(`All 6 months had less than ${eur(full)} left.`, `Во всех 6 месяцах осталось меньше ${eur(full)}.`) : t(`${hard.length} of these 6 months had less than ${eur(full)} left.`, `В ${hard.length} из этих 6 месяцев осталось меньше ${eur(full)}.`)} {off ? t(`It would also leave ${eur(off.left)} in your account, under your ${eur(state.limit)}.`, `И на счёте останется ${eur(off.left)}, а нужно ${eur(state.limit)}.`) : unsure ? t('If your June bonus arrives, you can add it then.', 'Если июньская премия придёт, её можно будет добавить.') : t(`You can easily save ${eur(SAFE)} a month and still keep your ${eur(state.limit)}. Even August had ${eur(LOWEST_LEFT)} left on top of it.`, `Откладывать ${eur(SAFE)} легко, и ваши ${eur(state.limit)} останутся. Даже в августе сверх них осталось ${eur(LOWEST_LEFT)}.`)}
            </Typography>
            {/* Optional: the question and its answers are one block, and the main button skips it. "Not sure" folds it away. */}
            <Fold open={!unsure}>
            <Box sx={{ pt: 'var(--space-16)' }}>
            {/* One size smaller than other cards, because it is optional. The buttons still take taps on 44 px. */}
            <Box role="group" aria-labelledby="bonus" sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)', p: 'var(--pad-text) var(--pad-card) var(--pad-card)', borderRadius: 'var(--radius-card)', boxShadow: 'inset 0 0 0 2px var(--color-border-card)', '& .MuiButton-root': { borderRadius: 'var(--radius-inner)', height: 36, minHeight: 0, fontSize: '0.9375rem', lineHeight: '20px', position: 'relative', '&::after': { content: '""', position: 'absolute', inset: '-4px 0' } } }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <Typography id="bonus" variant="body2" component="p" sx={{ fontWeight: 600 }}>{t('You got a €1,600 bonus last June. Expecting it again?', `В июне была премия ${eur(JUNE_PAY)}. Ждёте её снова?`)}</Typography>
              <Typography sx={{ fontSize: '0.875rem', lineHeight: '20px' }}>{t('Then €300 a month is enough.', `Тогда хватит ${eur(SAFE)} в месяц.`)}</Typography>
              </Box>
              <Row>
                <Button variant="outlined" onClick={() => update({ screen: 'plan', mode: 'read', plan: { ...START, end }, heard: null })}>{t('Yes, use part of it', 'Да, взять часть')}</Button>
                <Button variant="outlined" sx={{ flex: '0 0 auto !important' }} onClick={notSure}>{t('Not sure', 'Не знаю')}</Button>
              </Row>
            </Box>
            </Box>
            </Fold>
            </Box>
          </Facts>
        </>
      }
      panel={
        <PanelBody>
          {heard && <Heard spoken={heard.words} result={heard.result} onClose={() => update({ heard: null })} />}
          <Actions>
            <Row><Button variant="contained" onClick={() => update({ screen: 'plan', mode: 'read', plan: { ...without(end), unsure }, heard: null })}>{t(`Continue with ${eur(full)} a month`, `Дальше с ${eur(full)} в месяц`)}</Button></Row>
            <AskBar prompt={t('Ask about these numbers', 'Спросите об этих цифрах')} hears={t(`Can I manage ${eur(full)} a month?`, `Потяну ли я ${eur(full)} в месяц?`)} onAsk={ask} />
          </Actions>
        </PanelBody>
      }
    />
  )
}
