import { supabase } from '../../lib/supabase.ts'
import type { Tables } from '../../types/database.ts'

export type Home = Tables<'homes'>

export async function listHomes(): Promise<Home[]> {
  const { data, error } = await supabase
    .from('homes')
    .select('*')
    .order('created_at')
  if (error) throw error
  return data
}
