import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'ru'

/** The prototype is in English only. `true` brings back the language switch and the Russian texts. */
export const RUSSIAN: boolean = false

/** English unless the prototype's switch says otherwise. */
const KEY = 'lang'
const listeners = new Set<() => void>()
const read = (): Lang => {
  try {
    return RUSSIAN && localStorage.getItem(KEY) === 'ru' ? 'ru' : 'en'
  } catch {
    return 'en'
  }
}
let now = read()

/** Both languages side by side, so neither is forgotten. Call it while rendering, never once for the whole file. */
export const t = <T>(en: T, ru: T): T => (now === 'ru' ? ru : en)

/** Words someone said, in the quotes of the language. */
export const quote = (words: string) => t(`“${words}”`, `«${words}»`)

const mark = () => { document.documentElement.lang = now }
mark()

export function setLang(lang: Lang) {
  now = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // Private windows may refuse storage. The switch still works until reload.
  }
  mark()
  listeners.forEach((l) => l())
}

export const useLang = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, () => now)
