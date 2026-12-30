import { createHmac, timingSafeEqual } from 'node:crypto'

// The login cookie: base64url(JSON) + "." + HMAC. Nobody can make or change one without the
// server's key. The signing key is derived from the service role key, so there is one secret to
// set, and rotating it logs everyone out.
export const SESSION_COOKIE = 'hs_session'
export const SESSION_SECONDS = 60 * 60 * 24 * 30

export type Session = { id: string; name: string; phone: string }

function sign(payload: string): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  return createHmac('sha256', key).update(`homespace-session:${payload}`).digest('base64url')
}

export function createSession(user: Session, now = Date.now()): string {
  const { id, name, phone } = user
  const payload = Buffer.from(JSON.stringify({ id, name, phone, exp: now + SESSION_SECONDS * 1000 })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function readSession(cookie: string | null | undefined, now = Date.now()): Session | null {
  const [payload, mac, extra] = (cookie ?? '').split('.')
  if (!payload || !mac || extra !== undefined) return null
  const given = Buffer.from(mac)
  const expected = Buffer.from(sign(payload))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    const s = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof s.exp !== 'number' || s.exp <= now) return null
    return { id: s.id, name: s.name, phone: s.phone }
  } catch {
    return null
  }
}

// Only same-site paths, so a crafted login link can't send anyone to another site.
export function safeNext(next: string | null | undefined): string {
  return next && /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : '/'
}
