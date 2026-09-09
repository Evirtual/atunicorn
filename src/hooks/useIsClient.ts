import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * False while the markup is being prerendered or hydrated, true afterwards.
 * Used for anything that must not appear in the static HTML - the loading
 * screen, for one, which has no store behind it at build time.
 */
export const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

export default useIsClient
