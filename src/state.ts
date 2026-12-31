import { createContext, useCallback, useEffect, useState } from 'react'
import { LIMIT, START, clash, keepNow, type Plan } from './plan'

export type ScreenName = 'home' | 'ask' | 'free' | 'plan' | 'approve' | 'running' | 'fix' | 'pause'

export interface AppState {
  screen: ScreenName
  /** What the Plan screen is doing. The sentence and chart stay in place between these. */
  mode: 'read' | 'adjust' | 'listen' | 'voice'
  /** The plan being made or changed. It moves no money until it is approved. */
  plan: Plan
  /** The monthly amount before the change in progress. */
  was: number
  heard: { words: string; result: string } | null
  draft: Plan | null
  running: Plan | null
  /** The month the prototype is in, as paydays that have passed: 0 is December, 7 is July. */
  month: number
  /** What always stays in the account. A setting, so Back never undoes it. */
  limit: number
  /** The plan's last month before the change in progress. */
  wasEnd?: number
  /** She has just approved her first plan, so that is celebrated until she closes it or a month passes. */
  approved?: boolean
  /** The month whose congratulations she has closed. */
  cheered?: number
}

export const INITIAL: AppState = { screen: 'home', mode: 'read', plan: START, was: START.monthly, heard: null, draft: null, running: null, month: 0, limit: LIMIT }

/** Starts the prototype again. Null when there is nothing to reset. */
export const ResetContext = createContext<(() => void) | null>(null)

/** The prototype's month and how to change it. Later months open once a plan is approved. */
export const MonthContext = createContext<{ month: number; end: number; open: boolean; go: (month: number) => void }>({ month: 0, end: 7, open: false, go: () => {} })

const place = (s: AppState) => `${s.screen}/${s.mode}`

/** State lives in the browser history, so Back and reload work as expected. */
export function useAppState() {
  const [state, setState] = useState<AppState>(() => ({ ...INITIAL, ...(window.history.state?.app as AppState | undefined) }))

  const { limit } = state
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const old = { ...INITIAL, ...(e.state?.app as AppState | undefined) }
      const next = { ...old, limit, running: old.running && old.limit !== limit ? keepNow(old.running, old.month, limit) : old.running }
      // A plan that no longer fits what she always keeps cannot be approved. That is settled on the plan first.
      if (next.screen === 'approve' && clash({ ...next.plan, held: undefined }, next.month, limit)) Object.assign(next, { screen: 'plan', mode: 'read', heard: null })
      window.history.replaceState({ app: next }, '')
      setState(next)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [limit])

  const update = useCallback(
    (change: Partial<AppState>) => {
      const next = { ...state, ...change }
      if (place(next) === place(state)) window.history.replaceState({ app: next }, '')
      else window.history.pushState({ app: next }, '')
      setState(next)
    },
    [state],
  )

  return [state, update] as const
}
