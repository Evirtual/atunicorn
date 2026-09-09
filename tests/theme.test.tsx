import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test } from 'vitest'

import { THEME_STORAGE_KEY, useThemeMode } from '@/lib/theme'

const Probe = () => {
  const { mode, toggle } = useThemeMode()
  return (
    <button onClick={toggle} type="button">
      {mode}
    </button>
  )
}

describe('useThemeMode', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  test('starts light when nothing is stored', () => {
    render(<Probe />)
    expect(screen.getByRole('button').textContent).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  test('adopts a stored dark theme after mount', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    render(<Probe />)
    expect(screen.getByRole('button').textContent).toBe('dark')
  })

  test('toggling flips the html class and persists the choice', () => {
    render(<Probe />)

    act(() => screen.getByRole('button').click())

    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    act(() => screen.getByRole('button').click())

    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  test('ignores a junk value in storage', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon')
    render(<Probe />)
    expect(screen.getByRole('button').textContent).toBe('light')
  })
})
