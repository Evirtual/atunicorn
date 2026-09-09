import { useSyncExternalStore } from 'react'

/** Scrolling past this condenses the nav. */
const CONDENSE_AT = 264

/**
 * ...and it stays condensed until well above the top again. Without the gap, a
 * scroll that lands on the threshold can flip the nav back and forth every
 * frame, which React eventually kills with "maximum update depth exceeded".
 */
const EXPAND_AT = 160

let condensed = false
let attached = false
const listeners = new Set<() => void>()

const update = () => {
  const y = window.scrollY
  const next = condensed ? y > EXPAND_AT : y > CONDENSE_AT
  if (next === condensed) return

  condensed = next
  listeners.forEach(listener => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)

  if (!attached) {
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    attached = true
  }

  update()

  return () => {
    listeners.delete(listener)
  }
}

/**
 * True once the page is scrolled far enough for the condensed bar. Scroll
 * position is browser state, so it is subscribed to rather than copied into
 * React state.
 */
export const useCondensedNav = () =>
  useSyncExternalStore(
    subscribe,
    () => condensed,
    () => false
  )

export default useCondensedNav
