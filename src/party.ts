import { useSyncExternalStore } from 'react'

/** Counts the celebrations, so each one draws new confetti. The month that reaches the goal gets the big one. */
let party = { id: 0, big: false }
const listeners = new Set<() => void>()

export function celebrate(big = false) {
  party = { id: party.id + 1, big }
  listeners.forEach((l) => l())
}

export const useParty = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, () => party)
