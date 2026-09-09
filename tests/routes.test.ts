import { describe, expect, test } from 'vitest'

import {
  buildAboutRoute,
  buildHomeRoute,
  buildPostRoute,
  buildProfileRoute,
  getAboutCloseRoute,
  normalizePath,
  profileIdFromPath
} from '@/lib/routes'

describe('normalizePath', () => {
  test('strips query strings and keeps trailing slashes', () => {
    expect(normalizePath('/profile/demo?post=123')).toBe('/profile/demo/')
    expect(normalizePath('/about')).toBe('/about/')
    expect(normalizePath('')).toBe('/')
  })

  test('drops the hash as well as the query', () => {
    expect(normalizePath('/post/1#image')).toBe('/post/1/')
  })
})

describe('route builders', () => {
  test('produce canonical page routes', () => {
    expect(buildHomeRoute({ search: 'a' })).toBe('/?search=a')
    expect(buildHomeRoute({})).toBe('/')
    expect(buildProfileRoute('demo')).toBe('/profile/demo/')
    expect(buildAboutRoute()).toBe('/about/')
    expect(buildAboutRoute('demo')).toBe('/profile/demo/about/')
    expect(buildPostRoute('123')).toBe('/post/123/')
  })

  test('fall back home when there is no id', () => {
    expect(buildProfileRoute(null)).toBe('/')
    expect(buildPostRoute(null)).toBe('/')
  })

  test('about routes resolve consistent close destinations', () => {
    expect(getAboutCloseRoute()).toBe('/')
    expect(getAboutCloseRoute('demo')).toBe('/profile/demo/')
  })
})

describe('profileIdFromPath', () => {
  test('reads the id out of profile routes only', () => {
    expect(profileIdFromPath('/profile/demo/')).toBe('demo')
    expect(profileIdFromPath('/profile/demo/about/')).toBe('demo')
    expect(profileIdFromPath('/post/123/')).toBeNull()
    expect(profileIdFromPath('/')).toBeNull()
  })
})
