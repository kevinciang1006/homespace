import { supabase } from '@/lib/supabase'
import { safeNext } from '@/lib/session'
import LoginForm from '@/components/auth/LoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams
  const { data } = await supabase.from('users').select('id, name').order('name')
  return <LoginForm users={data ?? []} next={safeNext(typeof next === 'string' ? next : null)} />
}
