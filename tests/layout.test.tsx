import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'

import Layout from '@/components/Layout'
import { resetState } from '@/lib/store'
import type { User } from '@/lib/types'

const approved: User = {
  id: 'u1',
  email: 'u@example.com',
  name: null,
  photo: null,
  approved: true
}

afterEach(() => {
  resetState()
})

describe('the static export', () => {
  /**
   * The regression this exists for: the loading screen used to be gated on
   * hydration, so it was missing from the prerendered HTML and the first thing
   * painted on a refresh was an empty feed.
   *
   * The server snapshot of the store is always the initial one, so this is
   * exactly what ships in every out/**\/index.html.
   */
  test('paints the loading screen before any JavaScript runs', () => {
    const html = renderToString(
      <Layout>
        <p>feed</p>
      </Layout>
    )

    expect(html).toContain('unilogo.gif')
    expect(html).toContain('Loading')
  })
})

describe('Layout once the store is live', () => {
  test('drops the loading screen when ready', () => {
    resetState({ ready: true })

    render(
      <Layout>
        <p>feed</p>
      </Layout>
    )

    expect(screen.queryByAltText('Loading')).toBeNull()
    expect(screen.getByText('feed')).toBeTruthy()
  })

  test('keeps the loading screen while not ready', () => {
    render(
      <Layout>
        <p>feed</p>
      </Layout>
    )

    expect(screen.queryByAltText('Loading')).not.toBeNull()
  })

  test('tells an unapproved account it is pending', () => {
    resetState({ ready: true, user: { ...approved, approved: false } })

    render(<Layout>{null}</Layout>)

    expect(screen.queryByText(/pending for approval/)).not.toBeNull()
  })

  test('says nothing to an approved account', () => {
    resetState({ ready: true, user: approved })

    render(<Layout>{null}</Layout>)

    expect(screen.queryByText(/pending for approval/)).toBeNull()
  })

  test('shows an error in preference to a success', () => {
    resetState({
      ready: true,
      error: { message: 'Username already taken' },
      success: { message: 'Saved' }
    })

    render(<Layout>{null}</Layout>)

    expect(screen.queryByText('Username already taken')).not.toBeNull()
    expect(screen.queryByText('Saved')).toBeNull()
  })
})
