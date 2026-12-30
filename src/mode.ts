import { useSyncExternalStore } from 'react'

export type Mode = 'day' | 'night'

/** The phone's own setting decides, unless the prototype's switch says otherwise. index.html does the same before the first paint. */
const KEY = 'mode'
const system = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()
const read = (): string | null => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
let picked = read()

const current = (): Mode => (picked === 'day' || picked === 'night' ? picked : system.matches ? 'night' : 'day')

function apply() {
  document.documentElement.dataset.mode = current()
  // The phone's bar with the clock takes the colour of the top of the screen. A new tag, because some phones miss a change to the old one.
  // iPhones from iOS 26 use the page background instead. See layout.css.
  const top = getComputedStyle(document.documentElement).getPropertyValue('--color-bg-surface').trim()
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.remove())
  const bar = document.createElement('meta')
  bar.name = 'theme-color'
  bar.content = top
  document.head.append(bar)
  listeners.forEach((l) => l())
}
system.addEventListener('change', apply)

export function setMode(mode: Mode) {
  // Back to the phone's setting when they agree.
  picked = mode === (system.matches ? 'night' : 'day') ? null : mode
  try {
    if (picked) localStorage.setItem(KEY, picked)
    else localStorage.removeItem(KEY)
  } catch {
    // Private windows may refuse storage. The switch still works until reload.
  }
  apply()
}

export const startMode = apply

export const useMode = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, current)
