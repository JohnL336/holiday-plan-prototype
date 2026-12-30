/**
 * Hides the browser's bars on phones, from the first tap (browsers require one).
 * iPhones may not allow it. There, "Add to Home Screen" opens the app full screen.
 */
export function fullScreenOnFirstTap() {
  const phone = window.matchMedia('(pointer: coarse) and (max-width: 599px)').matches
  const installed = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
  if (!phone || installed || !document.documentElement.requestFullscreen) return
  document.addEventListener('click', () => void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}), { once: true })
}
