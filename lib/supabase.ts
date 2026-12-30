import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Server only. The service role key skips row level security, and the tables are closed to the
// public key. Client components may import types from here, never `supabase`; they call /api routes.
if (typeof window !== 'undefined') throw new Error('lib/supabase is server only')
if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')

export const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

export type Expense = {
  id: string
  date: string
  store: string | null
  items: { name: string; price?: number }[] | null
  total: number
  currency: string
  logged_by: string | null
  notes: string | null
  created_at: string
}

export type User = {
  id: string
  name: string
  phone: string
  email: string | null
  google_calendar_id: string | null
}

export type CalendarEvent = {
  id: string
  title: string
  description: string | null
  start_at: string
  end_at: string
  location: string | null
  guests: { name: string; email: string }[] | null
  google_event_id: string | null
  created_by: string | null
}

export type ShoppingItem = {
  id: string
  name: string
  quantity: string | null
  category: string | null
  checked: boolean
  added_by: string | null
  group_id: string
  created_at: string
}

export type ShoppingGroup = {
  id: string
  name: string
  archived: boolean
  archived_at: string | null
  created_by: string | null
  created_at: string
  shopping_date: string | null
  shopping_items: ShoppingItem[]
}
