import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LoginForm from '@/components/auth/LoginForm'

export const dynamic = 'force-dynamic'

// Only exists while SETUP_SECRET is set in Vercel.
export default async function SetupPage() {
  if (!process.env.SETUP_SECRET) notFound()
  const { data } = await supabase.from('users').select('id, name').order('name')
  return <LoginForm users={data ?? []} setup />
}
