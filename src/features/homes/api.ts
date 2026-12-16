import { supabase } from '../../lib/supabase.ts'
import type { Tables } from '../../types/database.ts'

export type Home = Tables<'homes'>
export type Status = Tables<'statuses'>

export type StatusPatch = {
  state?: 'awake' | 'asleep'
  mood_emoji?: string | null
  mood_text?: string | null
}

export async function listHomes(): Promise<Home[]> {
  const { data, error } = await supabase
    .from('homes')
    .select('*')
    .order('created_at')
  if (error) throw error
  return data
}

export async function listStatuses(): Promise<Status[]> {
  const { data, error } = await supabase.from('statuses').select('*')
  if (error) throw error
  return data
}

// Upsert: the status row does not exist until its owner saves for the first time.
export async function saveStatus(
  userId: string,
  patch: StatusPatch,
): Promise<void> {
  const { error } = await supabase
    .from('statuses')
    .upsert({ user_id: userId, ...patch })
  if (error) throw error
}
