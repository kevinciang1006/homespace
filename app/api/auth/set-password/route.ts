import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  const { userId, password, secret } = await request.json()

  // Off unless SETUP_SECRET is set. Remove it from Vercel once both passwords are in.
  const setupSecret = process.env.SETUP_SECRET
  if (!setupSecret || setupSecret.length < 12 || secret !== setupSecret) {
    return Response.json({ error: 'Wrong setup code' }, { status: 401 })
  }

  if (!userId || !password) {
    return Response.json({ error: 'userId and password are required' }, { status: 400 })
  }
  if (typeof password !== 'string' || password.length < 10) {
    return Response.json({ error: 'Use at least 10 characters' }, { status: 400 })
  }

  const hash = await bcrypt.hash(password, 10)
  const { error } = await supabase.from('users').update({ password_hash: hash }).eq('id', userId)

  if (error) {
    return Response.json({ error: 'Failed to update password' }, { status: 500 })
  }

  return Response.json({ success: true })
}
