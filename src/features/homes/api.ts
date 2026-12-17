import type { ResizedPhoto } from '../../lib/media.ts'
import { supabase } from '../../lib/supabase.ts'
import type { Tables } from '../../types/database.ts'

const photoBucket = 'fridge-photos'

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

export async function takeDownFridgeNote(note: {
  id: string
  storage_path: string | null
}): Promise<void> {
  // The database replaces this timestamp with its own clock.
  const { error } = await supabase
    .from('fridge_notes')
    .update({ taken_down_at: new Date().toISOString() })
    .eq('id', note.id)
  if (error) throw error

  if (note.storage_path) {
    const removal = await supabase.storage
      .from(photoBucket)
      .remove([note.storage_path])
    if (removal.error) {
      console.warn('The photo file could not be deleted', removal.error)
    }
  }
}

export async function pinPhoto({
  homeId,
  userId,
  photo,
}: {
  homeId: string
  userId: string
  photo: ResizedPhoto
}): Promise<void> {
  const path = `${userId}/${crypto.randomUUID()}.jpg`
  const upload = await supabase.storage
    .from(photoBucket)
    .upload(path, photo.blob, { contentType: 'image/jpeg', upsert: false })
  if (upload.error) throw upload.error

  const { error } = await supabase.from('fridge_notes').insert({
    home_id: homeId,
    kind: 'photo',
    storage_path: path,
    mime_type: 'image/jpeg',
    size_bytes: photo.blob.size,
    width: photo.width,
    height: photo.height,
  })
  if (error) {
    // Don't leave an unpinned file behind; a retry uploads a fresh one.
    await supabase.storage.from(photoBucket).remove([path])
    throw error
  }
}

export const photoUrlLifetimeSeconds = 60 * 60

export async function photoUrls(
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) return {}
  const { data, error } = await supabase.storage
    .from(photoBucket)
    .createSignedUrls(paths, photoUrlLifetimeSeconds)
  if (error) throw error
  const urls: Record<string, string> = {}
  for (const item of data) {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl
  }
  return urls
}
