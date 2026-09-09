import { useSyncExternalStore } from 'react'

const subscribe = (listener: () => void) => {
  window.addEventListener('scroll', listener, { passive: true })
  return () => window.removeEventListener('scroll', listener)
}

/**
 * True once the page has scrolled past `offset`, for the condensed nav bar.
 * Scroll position is browser state, so it is subscribed to rather than copied
 * into React state by an effect.
 */
export const useCondensedNav = (offset = 264) =>
  useSyncExternalStore(
    subscribe,
    () => window.scrollY > offset,
    () => false
  )

export default useCondensedNav
