import { beforeEach, describe, expect, it } from 'vitest'
import { createSession, readSession, safeNext, SESSION_SECONDS } from './session'

const user = { id: 'u1', name: 'Test', phone: '000' }

describe('session cookie', () => {
  beforeEach(() => { process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key' })

  it('round-trips a signed cookie', () => {
    expect(readSession(createSession(user))).toEqual(user)
  })
  it('refuses the old plain JSON cookie, junk and nothing', () => {
    for (const c of [JSON.stringify(user), 'a.b', '.', '', undefined, null]) expect(readSession(c)).toBeNull()
  })
  it('refuses a changed payload or signature', () => {
    const [p, mac] = createSession(user).split('.')
    const forged = Buffer.from(JSON.stringify({ ...user, id: 'u2', exp: Date.now() + 1e9 })).toString('base64url')
    expect(readSession(`${forged}.${mac}`)).toBeNull()
    expect(readSession(`${p}.${mac.slice(0, -2)}xx`)).toBeNull()
    expect(readSession(`${p}.${mac}.x`)).toBeNull()
  })
  it('refuses a cookie signed with another key', () => {
    const c = createSession(user)
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'other'
    expect(readSession(c)).toBeNull()
  })
  it('expires', () => {
    const t = 1_000_000
    expect(readSession(createSession(user, t), t + SESSION_SECONDS * 1000)).toBeNull()
  })
  it('fails closed without a key', () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    expect(() => readSession('a.b')).toThrow()
  })
})

describe('safeNext', () => {
  it('keeps local paths and drops the rest', () => {
    expect(safeNext('/meals/day/2026-12-30?a=1')).toBe('/meals/day/2026-12-30?a=1')
    for (const n of ['//evil.com', '/\\evil.com', 'https://evil.com', '', null, undefined]) expect(safeNext(n)).toBe('/')
  })
})
