import { useLayoutEffect, type RefObject } from 'react'

/** The panel may take this much of the phone. */
export const MOST = 0.78

/** The height on screen now. Kept outside the hook, because every screen mounts a new panel. */
let shown: number | undefined

/**
 * Whenever the panel's content changes, its top edge eases to the new height. This includes going to another screen.
 * The buttons sit at the bottom, so they stay still. `ready` is true once the buttons are in.
 */
export function usePanelMotion(panel: RefObject<HTMLElement | null>, ready: boolean) {
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || !ready) return
    const [words, actions] = el.children as unknown as HTMLElement[]
    let move: Animation | undefined
    let target: number | undefined

    const settle = () => {
      const to = Math.min(words.scrollHeight + actions.offsetHeight, el.parentElement!.clientHeight * MOST)
      if (to === target && move?.playState === 'running') return
      target = to
      const from = shown
      move?.cancel()
      const far = from === undefined ? 0 : Math.abs(to - from)
      if (far < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      move = el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 350 + Math.min(200, far * 0.6), easing: 'cubic-bezier(0.3, 0, 0.1, 1)' })
    }
    settle()

    const changes = new MutationObserver(settle)
    changes.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['inert'] })
    // Also while moving, so a new change starts from where the edge is.
    const size = new ResizeObserver(() => { shown = el.offsetHeight })
    size.observe(el)
    return () => {
      changes.disconnect()
      size.disconnect()
      move?.cancel()
    }
  }, [panel, ready])
}
