import { useEffect, useSyncExternalStore } from 'react'

/** The microphone is simulated: the example of a field appears word by word, as if it was spoken. */
interface Speech {
  /** Which field is listening. */
  id?: string
  /** Said so far. */
  text: string
}

const OFF: Speech = { text: '' }

let now = OFF
let example = ''
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()
/** What each field does with the words. Always the latest version, because listening outlives a render. */
const takers = new Map<string, (words: string) => void>()

const set = (next: Speech) => {
  now = next
  listeners.forEach((l) => l())
}

/** Turns the microphone off and forgets what was said. */
export function cancel() {
  clearInterval(timer)
  if (now.id) set(OFF)
}

/** Done talking. */
export function stop() {
  const { id } = now
  cancel()
  if (id) takers.get(id)?.(example)
}

export function listen(id: string, sample: string) {
  cancel()
  example = sample
  const words = sample.split(' ')
  let count = 0
  set({ id, text: '' })
  timer = setInterval(() => {
    count += 1
    // A short rest after the last word.
    if (count > words.length + 2) stop()
    else if (count <= words.length) set({ id, text: words.slice(0, count).join(' ') })
  }, 220)
}

/** The microphone as this field sees it. `take` gets the words when she is done. */
export function useSpeech(id: string, take: (words: string) => void) {
  const speech = useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, () => now)
  useEffect(() => {
    takers.set(id, take)
  })
  const on = speech.id === id
  return { text: on ? speech.text : '', on }
}
