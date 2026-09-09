import { useSyncExternalStore } from 'react'

import type { AppState, Notice } from './types'

const initialState: AppState = {
  ready: false,
  user: null,
  users: [],
  posts: null,
  uploading: null,
  error: null,
  success: null
}

let state: AppState = initialState
const listeners = new Set<() => void>()

export const getState = () => state

const getServerState = () => initialState

export const setState = (partial: Partial<AppState>) => {
  state = { ...state, ...partial }
  listeners.forEach(listener => listener())
}

export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * The whole state, not a selector: the reference only changes when something is
 * written, so components can destructure it without re-render loops.
 */
export const useAppState = (): AppState =>
  useSyncExternalStore(subscribe, getState, getServerState)

let noticeTimer: ReturnType<typeof setTimeout> | null = null

export const notify = (notice: Notice | null, kind: 'error' | 'success' = 'success') => {
  if (noticeTimer) clearTimeout(noticeTimer)

  if (!notice) {
    setState({ error: null, success: null })
    return
  }

  setState(kind === 'error' ? { error: notice, success: null } : { success: notice, error: null })

  noticeTimer = setTimeout(() => setState({ error: null, success: null }), 3500)
}

/** Test seam: lets a test start from a known state. */
export const resetState = (next: Partial<AppState> = {}) => {
  state = { ...initialState, ...next }
  listeners.forEach(listener => listener())
}
