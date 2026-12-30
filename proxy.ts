import { NextRequest, NextResponse } from 'next/server'
import { readSession, SESSION_COOKIE } from '@/lib/session'

// Everything needs a login except these. The cron and cc routes check their own secret.
const PUBLIC = ['/login', '/setup', '/api/auth/login', '/api/auth/logout', '/api/auth/set-password', '/api/wa/cron']

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (PUBLIC.includes(pathname) || pathname.startsWith('/api/cc/')) return NextResponse.next()
  if (readSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next()

  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Please log in' }, { status: 401 })
  const login = new URL('/login', request.url)
  if (pathname !== '/') login.searchParams.set('next', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
