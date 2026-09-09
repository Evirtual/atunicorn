import { describe, expect, test } from 'vitest'

import {
  EMAIL_PATTERN,
  PASSWORD_PATTERN,
  RESERVED_USERNAMES,
  UPLOAD_LIMITS,
  USERNAME_PATTERN
} from '@/lib/config'

/**
 * These rules are also enforced in database.rules.json and in the Cloudflare
 * Worker. The tests are here so the client cannot drift away from them
 * quietly - a mismatch shows up as a permission-denied the user cannot act on.
 */
describe('username rules', () => {
  test('accepts 3 to 15 lowercase letters and digits', () => {
    expect(USERNAME_PATTERN.test('abc')).toBe(true)
    expect(USERNAME_PATTERN.test('livingcell')).toBe(true)
    expect(USERNAME_PATTERN.test('unicorn123')).toBe(true)
  })

  test('rejects the shapes the database rules also reject', () => {
    expect(USERNAME_PATTERN.test('ab')).toBe(false)
    expect(USERNAME_PATTERN.test('a'.repeat(16))).toBe(false)
    expect(USERNAME_PATTERN.test('Capital')).toBe(false)
    expect(USERNAME_PATTERN.test('has space')).toBe(false)
    expect(USERNAME_PATTERN.test('dash-ed')).toBe(false)
    expect(USERNAME_PATTERN.test('')).toBe(false)
  })

  test('unicorn stays reserved', () => {
    expect(RESERVED_USERNAMES).toContain('unicorn')
  })
})

describe('email rules', () => {
  test('accepts ordinary addresses', () => {
    expect(EMAIL_PATTERN.test('someone@example.com')).toBe(true)
    expect(EMAIL_PATTERN.test('first.last@sub.example.co.uk')).toBe(true)
  })

  test('rejects the obvious mistakes', () => {
    expect(EMAIL_PATTERN.test('someone')).toBe(false)
    expect(EMAIL_PATTERN.test('someone@')).toBe(false)
    expect(EMAIL_PATTERN.test('@example.com')).toBe(false)
    expect(EMAIL_PATTERN.test('someone@example')).toBe(false)
  })
})

describe('password rules', () => {
  test('wants upper, lower and a digit, 8 to 32 long', () => {
    expect(PASSWORD_PATTERN.test('Password1')).toBe(true)
    expect(PASSWORD_PATTERN.test('sh0rT')).toBe(false)
    expect(PASSWORD_PATTERN.test('nocapitals1')).toBe(false)
    expect(PASSWORD_PATTERN.test('NoDigitsHere')).toBe(false)
    expect(PASSWORD_PATTERN.test(`${'A1a'.repeat(11)}xx`)).toBe(false)
  })
})

describe('upload limits', () => {
  test('match what the Worker enforces', () => {
    expect(UPLOAD_LIMITS.image).toBe(7 * 1024 * 1024)
    expect(UPLOAD_LIMITS.gif).toBe(2 * 1024 * 1024)
  })
})
