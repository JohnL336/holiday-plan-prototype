import { t } from './lang'

/** Marta's numbers and every calculation. No screen does its own maths. */
export const GOAL = 3000
export const JUNE_PAY = 1600
export const SAFE = 300
export const LOWEST_LEFT = 310
/** What always stays in the account. Marta changes it on the first screen. */
export const LIMIT = 400
export const LIMIT_MIN = 100
export const LIMIT_MAX = 1000
export const LIMIT_STEP = 50
export const clampLimit = (n: number) => Math.min(LIMIT_MAX, Math.max(LIMIT_MIN, Math.round(n)))
export const MIN = 200
export const STEP = 10
/** The goal can end in June, July or August, after this many paydays. July unless she says otherwise. */
export const ENDS = [6, 7, 8]
const PAYDAYS = 7
/** What reaches the goal without the June bonus: €429 a month by July. */
export const fullFor = (end: number) => Math.ceil(GOAL / end)

export const LEFT_OVER = [
  { month: 'Jun', left: 460 },
  { month: 'Jul', left: 420 },
  { month: 'Aug', left: 310 },
  { month: 'Sep', left: 450 },
  { month: 'Oct', left: 480 },
  { month: 'Nov', left: 390 },
]

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September']
/** Russian months change with their place in the sentence: "April", "25 April" and "in April". */
const RU_MONTHS = {
  name: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь'],
  of: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября'],
  in: ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре'],
}
export const monthName = (i: number, form: keyof typeof RU_MONTHS = 'name') => t(MONTH_NAMES[i], RU_MONTHS[form][i])
const RU_SHORT: Record<string, string> = { Jan: 'Янв', Feb: 'Фев', Mar: 'Мар', Apr: 'Апр', May: 'Май', Jun: 'Июн', Jul: 'Июл', Aug: 'Авг', Sep: 'Сен', Oct: 'Окт', Nov: 'Ноя', Dec: 'Дек' }
export const shortMonth = (en: string) => t(en, RU_SHORT[en])
/** The goal's date, the same in every sentence. */
export const dateOf = (end: number) => `25 ${monthName(end - 1, 'of')}`
export const goalDate = (p: Plan) => dateOf(endOf(p))
/** For a title inside a sentence. */
export const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
/** The June bonus comes with the sixth payday. */
export const JUNE = 6
/** April is the low month, so "Always keep" has something to do even at €400. */
export const APRIL = 4
/** In February more is left than usual, so the bank offers to add it. */
export const FEBRUARY = 2
export const EXTRA = 120
/** In the account on payday before anything is saved, from December on. Invented, and without the June bonus. */
const HAS = [1342, 1348, 1468, 1345, 620, 1352, 1346, 1361, 1350]
/** What a payday usually finds there. The bank cannot know a low month ahead, so plans are checked against this. */
const USUAL = HAS[0]

export interface Plan {
  monthly: number
  june: boolean
  /** How many paydays there are until the goal: 6 ends in June, 7 in July, 8 in August. Adding the bonus can end it early. */
  end?: number
  /** What each payday before the last change moved. A skipped one is 0. */
  past?: number[]
  /** What the first payday that is not in `past` moves, if not `monthly`. 0 skips it. */
  next?: number
  /** The monthly amount before `next` came in, to undo it. */
  usual?: number
  /** The part from the bonus, when a change is made up by the paydays and the bonus stays as it was. */
  bonus?: number
  /** The total to reach, if it is no longer €3,000. */
  goal?: number
  /** She said "Not now" when the June bonus arrived. */
  declined?: boolean
  /** She has answered what to do with February's extra money. */
  kept?: boolean
  /** She is not sure the June bonus comes, so the plan does not count on it. */
  unsure?: boolean
  /** The plan before the bonus was added, for when the prototype goes back to an earlier month. */
  noBonus?: Plan
  /** The last payday that was held back by "Always keep". */
  held?: Held
  /** What always stays in the account, as set on the first screen. */
  keep?: number
}

export interface Held {
  /** The payday, 1 for January. */
  at: number
  /** The plan as it was, for when the prototype goes back to an earlier month. */
  before: Plan
  /** What would have moved, what that would have left, and the limit it broke. */
  add: number
  left: number
  limit: number
  /** The total to still reach. */
  goal: number
}

export const START: Plan = { monthly: SAFE, june: true }
export const endOf = (p: Plan) => p.end ?? PAYDAYS

export const eur = (n: number) => t(`€${n.toLocaleString('en-US')}`, `${n}\u00a0€`)

/** The slider ends where the goal is reached. */
export const maxMonthly = (p: Plan) => {
  const past = p.past ?? []
  return p.june ? Math.max(420, p.monthly) : Math.ceil((GOAL - sum(past)) / Math.max(1, endOf(p) - past.length))
}

/** The least that keeps the goal in reach, even if April is skipped. */
export const minMonthly = (p: Plan) => {
  const max = maxMonthly(p)
  if (!p.june) return max
  let monthly = MIN
  while (monthly < max && !inReach({ ...undo(p), monthly }, changedAt(p))) monthly += STEP
  return Math.min(monthly, max)
}

/** Without the bonus only one amount reaches the goal, so there is nothing to slide. */
export const fixedMonthly = (p: Plan) => minMonthly(p) >= maxMonthly(p)

export const clampMonthly = (n: number, p: Plan) => {
  const max = maxMonthly(p)
  if (n >= max) return max
  return Math.max(minMonthly(p), Math.round(n / STEP) * STEP)
}

/** The next value for the − and + buttons, always on a step of €10. */
export const stepMonthly = (n: number, by: 1 | -1, p: Plan) =>
  clampMonthly(by > 0 ? (Math.floor(n / STEP) + 1) * STEP : (Math.ceil(n / STEP) - 1) * STEP, p)

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
const goalOf = (p: Plan) => p.goal ?? GOAL
/** The payday `next` is about, 0 for January. */
const changedAt = (p: Plan) => p.past?.length ?? 0

/** What each payday moves, from January to the goal. It stops at the goal. */
function pays(p: Plan) {
  const past = p.past ?? []
  const most = goalOf(p) - (p.june ? (p.bonus ?? 0) : 0)
  let saved = 0
  return MONTHS.slice(0, endOf(p)).map((_, i) => {
    const pay = Math.max(0, Math.min(i < past.length ? past[i] : i === past.length ? (p.next ?? p.monthly) : p.monthly, most - saved))
    saved += pay
    return pay
  })
}
/** The June bonus fills what the paydays leave open. */
const bonusPart = (p: Plan) => (p.june ? Math.min(JUNE_PAY, goalOf(p) - sum(pays(p))) : 0)

/** The plan without the change to its next payday. */
export const undo = (p: Plan): Plan => (p.next === undefined ? p : { ...p, monthly: p.usual ?? p.monthly, next: undefined, usual: undefined, bonus: undefined })

export interface Result {
  fromPaydays: number
  fromJune: number
  juneLeft: number
  total: number
  /** Saved after each payday, from January to the goal. */
  steps: { month: string; add: number; pay: number; june: number; total: number }[]
}

export function work(p: Plan): Result {
  const list = pays(p)
  const fromPaydays = sum(list)
  const fromJune = bonusPart(p)
  // Making up for a payday after June takes more of the bonus then, not in June.
  const inJune = changedAt(p) >= JUNE && p.next !== undefined ? bonusPart(undo(p)) : fromJune
  const steps = list.map((add, i) => {
    const pay = sum(list.slice(0, i + 1))
    const june = i < JUNE - 1 ? 0 : i < changedAt(p) ? inJune : fromJune
    return { month: MONTHS[i], add, pay, june, total: pay + june }
  })
  return { fromPaydays, fromJune, juneLeft: JUNE_PAY - fromJune, total: fromPaydays + fromJune, steps }
}

/** Saved after `done` paydays. */
export const savedAfter = (r: Result, done: number) => (done ? r.steps[done - 1].total : 0)
/** The next payday that moves money, or undefined after the last one. */
export const nextPayday = (r: Result, done: number) => {
  const i = r.steps.findIndex((s, i) => i >= done && s.add > 0)
  return i < 0 ? undefined : { amount: r.steps[i].add, month: monthName(i, 'of'), index: i }
}
/** A changed or skipped payday that has not happened yet, so it can be undone. */
export const changeAhead = (p: Plan, done: number) => p.next !== undefined && changedAt(p) >= done

/** The running plan as it stands after `done` paydays: what has moved is fixed, the rest can change. */
export function settle(p: Plan, done: number): Plan {
  const now = changeAhead(p, done) ? undo(p) : p
  const r = work(now)
  return { monthly: now.monthly, june: p.june, end: p.end, past: r.steps.slice(0, done).map((s) => s.add), goal: p.june ? r.total : undefined, bonus: now.bonus, declined: p.declined, kept: p.kept, held: p.held, keep: p.keep }
}

/** The bonus money that is still in the account after `done` paydays. */
const bonusLeft = (r: Result, done: number) => (done >= JUNE ? JUNE_PAY - (r.steps[done - 1]?.june ?? 0) : 0)
/** What payday `done` leaves in the account if it moves `add`. */
const leftAfter = (r: Result, done: number, add: number) => HAS[done] + bonusLeft(r, done) - add

/** What a skipped payday still leaves open. */
const missing = (p: Plan) => (p.held ? Math.max(0, p.held.goal - work(undo(p)).total) : 0)

/** Every payday is checked: nothing moves if it would leave less than she always keeps. `low` skips April whatever it holds. */
function run(p: Plan, from: number, to: number, low = false): Plan {
  let now = p
  for (let done = from + 1; done <= Math.min(to, endOf(p)); done++) {
    const r = work(now)
    const { add } = r.steps[done - 1]
    const limit = now.keep ?? LIMIT
    const left = leftAfter(r, done, add)
    if (!add || (left >= limit && !(low && done === APRIL))) continue
    const past = [...r.steps.slice(0, done - 1).map((s) => s.add), 0]
    const goal = !now.june ? GOAL : missing(now) ? now.held!.goal : r.total
    now = { ...now, past, next: undefined, usual: undefined, goal: now.june ? r.total - add : undefined, held: { at: done, before: now, add, left, limit, goal } }
  }
  return now
}

/** Moves the running plan to another month. */
export function pass(p: Plan, from: number, to: number, limit: number): Plan {
  if (p.noBonus && to < changedAt(p)) return pass(p.noBonus, from, to, limit)
  if (p.held && to < p.held.at) return pass(p.held.before, from, to, limit)
  return run({ ...p, keep: limit }, from, to)
}

/** The bank held this payday back and she has not answered yet. */
const heldNow = (p: Plan, done: number) => p.held?.at === done && changedAt(p) === done && !p.past![done - 1] && missing(p) > 0

/** "Always keep" has changed. This month's payday is checked again, so the plan always matches the setting. An answer that still fits stays. */
export function keepNow(p: Plan, done: number, limit: number): Plan {
  if (!done) return { ...p, keep: limit }
  const r = work(p)
  const answered = p.held?.at === done && !heldNow(p, done)
  const { add } = r.steps[done - 1]
  if (answered && (!add || leftAfter(r, done, add) >= limit)) return { ...p, keep: limit }
  return run({ ...(p.held?.at === done ? p.held.before : p), keep: limit }, done - 1, done)
}

/** The ways to still reach the goal after a payday was held back. Empty when nothing is missing, or nothing can be done. */
export function fixes(p: Plan, done: number): { june?: Plan; paydays?: Plan; short: number } {
  if (!p.held || done < p.held.at) return { short: 0 }
  const { goal } = p.held
  const short = missing(p)
  if (!short) return { short: 0 }
  const june: Plan = { ...undo(p), bonus: undefined, goal: goalOf(p) + short }
  const base = settle(p, done)
  const bonus = bonusPart(base)
  const left = endOf(p) - done
  const canJune = p.june && work(june).total === goal
  const monthly = left > 0 ? Math.ceil((goal - sum(base.past ?? []) - bonus) / left) : 0
  const canPaydays = left > 0 && !changeAhead(p, done) && monthly <= most(p)
  return {
    june: canJune ? june : undefined,
    paydays: canPaydays ? { ...base, goal, bonus, monthly } : undefined,
    short: canJune || canPaydays ? short : 0,
  }
}

/** Whether the goal can still be reached in time if April is skipped too and she changes nothing until then. */
function inReach(p: Plan, done: number) {
  const end = endOf(p)
  const last = run(p, done, end, true)
  const offer = bonusOffer(last, end)
  return work(last).total >= GOAL || !!fixes(last, end).june || (!!offer && work(offer).total >= GOAL)
}

/** The most a usual payday can move and still leave what she always keeps. */
const most = (p: Plan) => USUAL - (p.keep ?? LIMIT)

/** One payday that can move another amount than planned. */
export interface Change {
  /** The bank asks: the account is too low for the full amount, or February left more than usual. Without it, she wants to change the next payday herself. */
  why?: 'tight' | 'extra'
  /** The payday, 0 for January. */
  at: number
  /** What the plan would move. */
  planned: number
  /** What the bank suggests. */
  offer: number
  min: number
  max: number
  /** The plan before this payday, the total it reaches and its part from the bonus. */
  base: Plan
  goal: number
  bonus: number
}

/** A changed payday, made up so that the goal stays. */
export interface Way {
  by: 'june' | 'paydays'
  plan: Plan
}

export function waysFor(c: Omit<Change, 'min' | 'max'>, amount: number, done: number): Way[] {
  if (amount === c.planned) return []
  const { base, at, goal } = c
  const plan: Plan = { ...base, goal: base.june ? goal : undefined, next: amount, usual: base.monthly, bonus: undefined, kept: base.kept || c.why === 'extra' }
  const ways: Way[] = []
  // The part that moved in June cannot come back out.
  if (base.june && !(at >= JUNE && amount > c.planned)) ways.push({ by: 'june', plan })
  const left = endOf(base) - at - 1
  if (left > 0) ways.push({ by: 'paydays', plan: { ...plan, bonus: c.bonus, monthly: Math.ceil((goal - sum(base.past ?? []) - amount - c.bonus) / left) } })
  return ways.filter(({ plan }) => plan.monthly >= 0 && plan.monthly <= most(plan) && work(plan).total === goal && inReach(plan, done))
}

/** The payday that can change now. Undefined when there is none, or when no other amount would reach the goal. */
export function changeNow(p: Plan, done: number): Change | undefined {
  const r = work(p)
  const base = { base: settle(p, done), goal: r.total, bonus: r.fromJune }
  let c: Omit<Change, 'min' | 'max'>
  let min = 0
  let max: number
  if (p.held && heldNow(p, done) && fixes(p, done).short) {
    const past = p.past!.slice(0, done - 1)
    max = Math.floor((p.held.left + p.held.add - p.held.limit) / STEP) * STEP
    if (max < STEP) return undefined
    c = { why: 'tight', at: done - 1, planned: p.held.add, offer: max, base: { ...p, past }, goal: p.held.goal, bonus: r.fromJune }
  } else if (done === FEBRUARY && !p.kept && !changeAhead(p, done) && r.steps[1].add > 0 && p.next === undefined && leftAfter(r, done, r.steps[1].add + EXTRA) >= (p.keep ?? LIMIT)) {
    min = r.steps[1].add
    max = min + EXTRA
    c = { ...base, why: 'extra', at: 1, planned: min, offer: max, base: settle(p, 1) }
  } else {
    const next = nextPayday(r, done)
    if (!next || next.index !== done || changeAhead(p, done) || fixes(p, done).short) return undefined
    max = Math.min(Math.floor(next.amount / STEP) * STEP + 200, Math.max(next.amount, Math.floor(most(p) / STEP) * STEP))
    c = { ...base, at: done, planned: next.amount, offer: 0 }
  }
  const works = (n: number) => n === c.planned || waysFor(c, n, done).length > 0
  while (min < c.planned && !works(min)) min = Math.min(c.planned, min + STEP)
  while (max > c.planned && !works(max)) max = Math.max(c.planned, max - STEP)
  // A held payday cannot move what was planned, so there the most is less than that.
  if (c.why === 'tight' ? !works(max) : min === max) return undefined
  return { ...c, min, max }
}

/** The payday she can change herself, whether or not she has answered about February's extra money. */
export const changeNext = (p: Plan, done: number) => changeNow(done === FEBRUARY ? { ...p, kept: true } : p, done)

/** February's extra money, after she added it. */
export const extraAdded = (p: Plan, done: number) => done === FEBRUARY && !!p.kept && changedAt(p) === 1 && p.next !== undefined && p.next - (p.usual ?? p.monthly) === EXTRA

/** A held payday after she has answered. `before` is the plan as it was, `undone` the same month with the question open again. */
export const heldAnswered = (p: Plan, done: number) => p.held?.at === done && changedAt(p) === done - 1 && p.next !== undefined
  ? { moved: p.next, before: p.held.before, undone: run({ ...p.held.before, keep: p.keep }, done - 1, done) }
  : undefined

/** The monthly amount and "Always keep" do not go together. */
export interface Clash {
  /** The payday, 0 for January. */
  at: number
  amount: number
  /** What it would leave, or would have left. */
  left: number
  /** The payday was held back. */
  held: boolean
  /** The highest limit that lets the amount through. */
  keep: number
  /** A plan to the same goal that fits: less from paydays, a later date, or part of the June bonus. */
  plan?: Plan
  /** That plan adds the June bonus, which this one does not count on. */
  bonus?: boolean
  /** The total she wants, also while a held payday is missing from the plan. */
  goal: number
}

/** Whether what still has to move would leave less than `limit` in a usual month. A single low month is not a clash: the bank asks about it then. */
export function clash(p: Plan, done: number, limit: number): Clash | undefined {
  const r = work(p)
  let worst: { at: number; amount: number; left: number } | undefined
  r.steps.forEach(({ add }, i) => {
    if (i < done || !add) return
    const left = USUAL + (i >= JUNE ? bonusLeft(r, JUNE) : 0) - add
    if (left < limit && (!worst || left < worst.left)) worst = { at: i, amount: add, left }
  })
  const held = heldNow(p, done) && done !== APRIL && !changeNow(p, done)
  const now = held ? { at: done - 1, amount: p.held!.add, left: p.held!.left } : worst
  if (!now) return undefined
  const most = USUAL - limit
  const past = r.steps.slice(0, done).map((s) => s.add)
  const total = missing(p) ? p.held!.goal : r.total
  const base: Plan = { ...p, past: done ? past : p.past, next: undefined, usual: undefined, bonus: undefined, goal: p.june && done ? total : p.goal, keep: limit }
  const options: Plan[] = p.june
    ? [{ ...base, monthly: Math.floor(most / STEP) * STEP }].filter((o) => o.monthly < p.monthly && o.monthly >= minMonthly(o))
    : ENDS.filter((end) => end > endOf(p)).map((end) => ({ ...base, end, monthly: Math.ceil((GOAL - sum(past)) / (end - done)) })).filter((o) => o.monthly <= most)
  // She may not be sure of the bonus. Then the bank does not bring it up again.
  if (!p.june && !p.unsure && done < JUNE) options.push({ ...base, june: true, goal: done ? GOAL : undefined, monthly: Math.min(SAFE, Math.floor(most / STEP) * STEP) })
  const plan = options.find((o) => work(o).total >= total)
  return { ...now, held, plan, bonus: !p.june && !!plan?.june, goal: Math.max(total, r.total), keep: Math.max(LIMIT_MIN, Math.floor(Math.min(now.left, worst?.left ?? now.left) / LIMIT_STEP) * LIMIT_STEP) }
}

/** The most that was left over in any of the last six months. */
const MOST_LEFT = Math.max(...LEFT_OVER.map((m) => m.left))
/** April's offer with a later goal, when making up for it would take more than she had left in any month. The first date that brings it back under that. */
export function laterGoal(c: Change, done: number): Plan | undefined {
  const now = waysFor(c, c.offer, done)[0]?.plan
  if (c.why !== 'tight' || !now || now.monthly <= MOST_LEFT) return undefined
  return ENDS.filter((end) => end > endOf(c.base)).map((end) => waysFor({ ...c, base: { ...c.base, end } }, c.offer, done).find((w) => w.by === 'paydays')?.plan).find((p) => p && p.monthly <= MOST_LEFT)
}

/** Skipping the next payday completely. */
export function skipWays(p: Plan, done: number): Way[] {
  const c = changeNow(p.kept ? p : { ...p, kept: true }, done)
  return c && c.min === 0 ? waysFor(c, 0, done) : []
}

/** The plan with the June bonus added, once it has arrived. A month she skipped stays skipped. Undefined when there is nothing to offer. */
export function bonusOffer(p: Plan, done: number): Plan | undefined {
  if (done < JUNE || p.june || p.declined) return undefined
  let plan: Plan = { ...settle(p, done), june: true, goal: GOAL, bonus: undefined, noBonus: p }
  // It takes only what still leaves what she always keeps.
  const r = work(plan)
  const short = (p.keep ?? LIMIT) - leftAfter(r, done, r.steps[done - 1].add)
  if (short > 0) plan = { ...plan, goal: r.total - short }
  if (work(plan).fromJune > 0) return plan
  // The plan reaches the goal anyway, so the bonus takes over the paydays that are left and the plan ends now.
  const now: Plan = { ...plan, monthly: 0, end: done }
  return done < endOf(p) && work(now).fromJune > 0 ? now : undefined
}

/** In the account now: what was there on payday, less what moved. The June bonus is in it from June. */
export const account = (done: number, p: Plan | null) => {
  const r = work(p ?? START)
  return p ? leftAfter(r, done, r.steps[done - 1]?.add ?? 0) : HAS[done]
}

/** Above €300, compared with the lowest month, so it says which month and how much. `brief` leaves out that August is the lowest. */
export const aboveSafe = (monthly: number, brief = false) =>
  monthly > LOWEST_LEFT && brief && t(false, true)
    ? `В августе осталось на ${eur(monthly - LOWEST_LEFT)} меньше.`
    : monthly > LOWEST_LEFT
    ? t(`That’s ${eur(monthly - LOWEST_LEFT)} more than you had left in August`, `Это на ${eur(monthly - LOWEST_LEFT)} больше, чем осталось в августе`) + (brief ? '.' : t(', your lowest month.', ', самом трудном месяце.'))
    : t('That’s all you had left in August', 'Это всё, что осталось в августе') + (brief ? '.' : t(', your lowest month.', ', самом трудном месяце.'))

const leaves = (left: number) => left
  ? t(`That leaves ${eur(left)}, if it’s ${eur(JUNE_PAY)} again.`, `Останется ${eur(left)}, если она снова будет ${eur(JUNE_PAY)}.`)
  : t(`That uses all of it, if it’s ${eur(JUNE_PAY)} again.`, `Она уйдёт вся, если снова будет ${eur(JUNE_PAY)}.`)

export function reason(p: Plan): string {
  const r = work(p)
  if (p.monthly > SAFE) return aboveSafe(p.monthly) + (p.june ? '' : t(' If the June bonus does arrive, you can add it then.', ' Если июньская премия всё же придёт, её можно будет добавить.'))
  const left = r.juneLeft ? leaves(r.juneLeft).replace('That leaves', 'That leaves you') : leaves(0)
  if (p.monthly === SAFE) return t(`${eur(SAFE)} fits your lowest month, August. Your June bonus fills the gap. ${left}`, `${eur(SAFE)} по силам даже в августе. Остальное добавит июньская премия. ${left}`)
  return t(`${eur(SAFE - p.monthly)} more to spend every month. Your June bonus covers ${eur(r.fromJune)}. ${left}`, `На ${eur(SAFE - p.monthly)} больше на жизнь каждый месяц. Июньская премия покроет ${eur(r.fromJune)}. ${left}`)
}

/** The one line under the slider. The bonus amount is in the sentence above, and what it leaves is on the plan itself. */
export const advice = ({ monthly }: Plan) => monthly <= SAFE
  ? t('Fits even your lowest month, August.', 'По силам даже в августе.')
  : monthly > LOWEST_LEFT
    ? t(`${eur(monthly - LOWEST_LEFT)} more than you had left in August.`, `В августе осталось на ${eur(monthly - LOWEST_LEFT)} меньше.`)
    : t('That’s all you had left in August.', 'Это всё, что осталось в августе.')

/** The same plan with another last month. Without the bonus, the monthly amount follows. */
export const atEnd = (p: Plan, end: number): Plan => {
  const next = { ...p, end }
  return { ...next, monthly: p.june ? clampMonthly(p.monthly, next) : fullFor(end) }
}

export interface Answer {
  text: string
  to?: number
  action?: 'pause' | 'change' | 'wish' | 'date'
  /** The new last payday, with `date`. */
  end?: number
  /** Not understood. */
  unknown?: boolean
}

/** "3,000" without its comma, in lower case. */
export const digits = (words: string) => words.toLowerCase().replace(/(\d)[,.\s\u00a0](\d{3})(?!\d)/g, '$1$2')

/** When she needs the money. "Summer" alone could be three months, so it is 'summer' and the app asks. */
export function whenOf(words: string): number | 'summer' | undefined {
  const said = words.toLowerCase()
  // The last month she names counts: "not July, August".
  const named = [[/\bjune\b|июн/g, 6], [/\bjuly\b|июл/g, 7], [/\baugust\b|август/g, 8]] as [RegExp, number][]
  const last = named.map(([month, end]) => ({ end, at: [...said.matchAll(month)].pop()?.index ?? -1 })).filter((m) => m.at >= 0).sort((a, b) => b.at - a.at)[0]
  if (last) return last.end
  if (!/\bsummer\b|\bлет(о|а|у|ом)(?![а-я])|(^|\s)лет(о|а|у|ом)(?![а-я])/.test(said)) return undefined
  if (/\b(early|start|beginning)\b|начал/.test(said)) return 6
  if (/\b(late|end)\b|конц|конец/.test(said)) return 8
  return 'summer'
}

/** A small stand-in for the assistant: it understands amounts, less, more, dates, pausing and why, in both languages at any time. */
export function understand(words: string, p: Plan): Answer {
  const said = digits(words)
  const number = said.match(/\d+/)
  const less = /\b(less|lower|reduce|smaller|decrease)\b|меньше|ниже|сниз|уменьш/.test(said)
  const more = /\b(more|higher|raise|increase|bigger)\b|больше|выше|увелич|повыс|подн/.test(said)
  if (/\b(pause|skip|stop)\b|пропус|пауз|останов|стоп/.test(said)) return { action: 'pause', text: t('You can skip a month once the plan is running.', 'Месяц можно будет пропустить, когда план заработает.') }
  if (/\b(why|average|safe)\b|почему|зачем|средн/.test(said))
    return { text: t('An average month leaves €418, but August left only €310. €300 fits both.', `В среднем за месяц остаётся ${eur(418)}, но в августе осталось только ${eur(310)}. ${eur(300)} подходит в обоих случаях.`) }
  if (/\bbonus\b|преми|бонус/.test(said))
    return {
      text: p.june
        ? t(`Your June bonus covers ${eur(bonusPart(p))}. It only moves once it has arrived.`, `Июньская премия покроет ${eur(bonusPart(p))}. Деньги уйдут, только когда она придёт.`)
        : t('If the June bonus arrives, your bank app asks you before it uses any of it.', 'Если июньская премия придёт, приложение банка сначала спросит вас.'),
    }
  const when = whenOf(said)
  if (when && !(number && Number(number[0]) >= MIN)) {
    if (p.past) return { text: t(`The date stays ${goalDate(p)} once the plan is running.`, `Когда план запущен, срок не меняется: ${goalDate(p)}.`) }
    if (when === 'summer') return { text: t('Summer could be June, July or August. Which month?', 'Лето — это июнь, июль или август. Какой месяц?') }
    if (when === endOf(p)) return { text: t(`It’s already ${goalDate(p)}.`, `Срок уже ${goalDate(p)}.`) }
    const next = atEnd(p, when)
    return { action: 'date', end: when, text: next.june
      ? t(`The date is now ${dateOf(when)}. Your June bonus covers ${eur(work(next).fromJune)}.`, `Теперь срок ${dateOf(when)}. Июньская премия покроет ${eur(work(next).fromJune)}.`)
      : t(`The date is now ${dateOf(when)}. That takes ${eur(next.monthly)} every payday.`, `Теперь срок ${dateOf(when)}. Нужно ${eur(next.monthly)} с каждой зарплаты.`) }
  }
  if (/\b(holiday|trip|summer)\b|отпуск|поездк|лето/.test(said)) return { action: 'wish', text: t(`The goal is ${eur(GOAL)} by ${goalDate(p)}.`, `Цель: ${eur(GOAL)} к ${goalDate(p)}.`) }
  if (number || less || more) {
    const relative = less || more
    const by = number ? Number(number[0]) : 50
    // "€50 less" is a difference, "less, €250" is an amount.
    const asked = relative && by < MIN ? p.monthly + (less ? -by : by) : by
    const to = clampMonthly(asked, p)
    const edge =
      asked < minMonthly(p)
        ? p.june
          ? t(` That’s the lowest that keeps ${eur(GOAL)} in reach if a month is skipped.`, ` Это минимум, чтобы собрать ${eur(GOAL)}, даже если пропустить месяц.`)
          : t(` That’s the least that reaches ${eur(GOAL)} by ${goalDate(p)}.`, ` Это минимум, чтобы собрать ${eur(GOAL)} к ${goalDate(p)}.`)
        : asked > maxMonthly(p)
          ? t(' More isn’t needed for this goal.', ' Больше для этой цели не нужно.')
          : ''
    if (to === p.monthly) return { text: t(`It stays at ${eur(to)}.`, `Сумма остаётся ${eur(to)}.`) + edge }
    const next = work({ ...p, monthly: to })
    const done = to < p.monthly ? t(`Lowered to ${eur(to)}.`, `Теперь меньше: ${eur(to)}.`) : t(`Raised to ${eur(to)}.`, `Теперь больше: ${eur(to)}.`)
    const rest = to > SAFE ? ` ${aboveSafe(to)}` : t(` Your June bonus now covers ${eur(next.fromJune)}, so the date stays the same.`, ` Июньская премия теперь покроет ${eur(next.fromJune)}, так что срок не изменится.`)
    return { action: 'change', to, text: done + (edge || rest) }
  }
  return { unknown: true, text: t('This prototype doesn’t know that yet. Try “a bit less every month”.', 'Этот прототип пока такого не знает. Попробуйте «чуть меньше каждый месяц».') }
}
