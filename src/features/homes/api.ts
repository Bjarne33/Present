import { supabase } from '../../lib/supabase.ts'
import type { Tables } from '../../types/database.ts'

export type Home = Tables<'homes'>
export type Status = Tables<'statuses'>
export type Profile = Tables<'profiles'>
export type FridgeNote = Tables<'fridge_notes'>

export type StatusPatch = {
  state?: 'awake' | 'asleep'
  mood_emoji?: string | null
  mood_text?: string | null
}

export type NoteColor = 'yellow' | 'pink' | 'blue' | 'green'

export async function listHomes(): Promise<Home[]> {
  const { data, error } = await supabase
    .from('homes')
    .select('*')
    .order('created_at')
  if (error) throw error
  return data
}

export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*')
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

export async function listFridgeNotes(): Promise<FridgeNote[]> {
  const { data, error } = await supabase
    .from('fridge_notes')
    .select('*')
    .is('taken_down_at', null)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createFridgeNote(note: {
  homeId: string
  body: string
  color: NoteColor
}): Promise<void> {
  const { error } = await supabase
    .from('fridge_notes')
    .insert({ home_id: note.homeId, body: note.body, color: note.color })
  if (error) throw error
}

export async function editFridgeNote(
  id: string,
  patch: { body: string; color: NoteColor },
): Promise<void> {
  const { error } = await supabase
    .from('fridge_notes')
    .update(patch)
    .eq('id', id)
  if (error) throw error
}

export async function takeDownFridgeNote(id: string): Promise<void> {
  // The database replaces this timestamp with its own clock.
  const { error } = await supabase
    .from('fridge_notes')
    .update({ taken_down_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}
