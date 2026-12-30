'use client'

import { useState } from 'react'

// One form for /login and /setup (first password, needs the setup code).
export default function LoginForm({ users, next = '/', setup = false }: {
  users: { id: string; name: string }[]
  next?: string
  setup?: boolean
}) {
  const [secret, setSecret] = useState('')
  const [done, setDone] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const ready = !!selectedUserId && !!password && (!setup || !!secret)

  async function submit() {
    if (!ready || loading) return
    setLoading(true); setError(''); setDone('')
    const res = await fetch(setup ? '/api/auth/set-password' : '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: selectedUserId, password, ...(setup && { secret }) }),
    }).catch(() => null)
    if (res?.ok && !setup) {
      window.location.assign(next) // full load, so no page cached from before the login is shown
      return
    }
    setLoading(false)
    if (res?.ok) {
      setPassword('')
      setDone('Password saved.')
    } else {
      const data = await res?.json().catch(() => null)
      setError(data?.error ?? 'That did not work. Try again.')
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl text-stone-900 mb-1" style={{ fontFamily: 'DM Serif Display, serif' }}>
            home<span className="text-orange-500 italic">space</span>
          </h1>
          <p className="text-sm text-stone-400">{setup ? 'Set a password' : 'Sign in to your family hub'}</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
          <label className="block text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">
            Who are you?
          </label>
          <select
            value={selectedUserId}
            onChange={e => setSelectedUserId(e.target.value)}
            className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 bg-stone-50 text-stone-800 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-300"
          >
            <option value="">Select a member…</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>

          {setup && (
            <input
              type="password"
              autoComplete="off"
              value={secret}
              onChange={e => setSecret(e.target.value)}
              placeholder="Setup code"
              aria-label="Setup code"
              className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 bg-stone-50 text-stone-800 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-300"
            />
          )}

          <label className="block text-xs font-medium text-stone-400 uppercase tracking-wider mb-2">
            {setup ? 'New password' : 'Password'}
          </label>
          <input
            type="password"
            autoComplete={setup ? 'new-password' : 'current-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder={setup ? 'At least 10 characters' : 'Enter your password'}
            className="w-full text-sm border border-stone-200 rounded-xl px-3 py-2.5 bg-stone-50 text-stone-800 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-300"
          />

          {error && <p className="text-sm text-red-500 mb-3">{error}</p>}
          {done && <p className="text-sm text-green-700 mb-3">{done} <a href="/login" className="underline">Log in</a></p>}

          <button
            onClick={submit}
            disabled={!ready || loading}
            className="w-full py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium disabled:opacity-40 hover:bg-stone-700 transition-colors"
          >
            {setup ? (loading ? 'Saving…' : 'Save password') : (loading ? 'Signing in…' : 'Login')}
          </button>
        </div>
      </div>
    </div>
  )
}
