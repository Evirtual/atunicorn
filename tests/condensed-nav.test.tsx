import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test } from 'vitest'

import useCondensedNav from '@/hooks/useCondensedNav'

const Probe = () => <span data-testid="state">{useCondensedNav() ? 'condensed' : 'expanded'}</span>

const scrollTo = (y: number) => {
  act(() => {
    window.scrollY = y
    window.dispatchEvent(new Event('scroll'))
  })
}

const state = () => screen.getByTestId('state').textContent

describe('useCondensedNav', () => {
  beforeEach(() => {
    scrollTo(0)
  })

  test('starts expanded', () => {
    render(<Probe />)
    expect(state()).toBe('expanded')
  })

  test('condenses only past the threshold', () => {
    render(<Probe />)

    scrollTo(200)
    expect(state()).toBe('expanded')

    scrollTo(300)
    expect(state()).toBe('condensed')
  })

  /**
   * The regression this exists for: without a gap between the two thresholds,
   * a scroll that lands on the boundary flips the nav every frame, the header
   * changes the page height, and React dies with "maximum update depth".
   */
  test('does not flip back the moment it is condensed', () => {
    render(<Probe />)

    scrollTo(300)
    expect(state()).toBe('condensed')

    // Anywhere in the gap it must stay put.
    scrollTo(258)
    expect(state()).toBe('condensed')
    scrollTo(200)
    expect(state()).toBe('condensed')
    scrollTo(165)
    expect(state()).toBe('condensed')
  })

  test('expands again near the top', () => {
    render(<Probe />)

    scrollTo(300)
    scrollTo(120)
    expect(state()).toBe('expanded')
  })

  test('survives a jittery scroll across the threshold', () => {
    render(<Probe />)

    for (let i = 0; i < 40; i += 1) scrollTo(258 + (i % 2) * 14)

    // Ends condensed, and more importantly got there without oscillating.
    expect(state()).toBe('condensed')
  })
})
