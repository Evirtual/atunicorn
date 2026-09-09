import { useCallback, useSyncExternalStore } from 'react'

import type { ThemeMode } from './types'

export const THEME_STORAGE_KEY = 'atunicorn.theme.mode'

const isMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark'

export const readStoredMode = (): ThemeMode | null => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isMode(stored) ? stored : null
  } catch {
    return null
  }
}

export const applyMode = (mode: ThemeMode) => {
  document.documentElement.classList.toggle('dark', mode === 'dark')
}

/**
 * Runs before React mounts, so a stored dark theme is already on the html
 * element at first paint. Colours live in CSS from there on, which is why no
 * component has to know which mode is active.
 */
export const themeScript = `(function () {
  try {
    var mode = window.localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})
    if (mode === 'dark') document.documentElement.classList.add('dark')
  } catch (e) {}
})()`

// The mode lives in localStorage and on the html element, not in React state,
// so it is read as an external store: no effect, and no mirrored copy to drift.
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const getSnapshot = (): ThemeMode => readStoredMode() ?? 'light'

/** The prerendered HTML is built light; the pre-paint script covers the rest. */
const getServerSnapshot = (): ThemeMode => 'light'

export const useThemeMode = () => {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setMode = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // A browser with site data blocked still gets the theme for this session.
    }
    applyMode(next)
    listeners.forEach(listener => listener())
  }, [])

  const toggle = useCallback(() => {
    setMode(mode === 'dark' ? 'light' : 'dark')
  }, [mode, setMode])

  return { mode, setMode, toggle, isDark: mode === 'dark' }
}
