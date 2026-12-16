import { isAuthApiError, type Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase.ts'

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export function onSessionChange(
  callback: (session: Session | null) => void,
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) =>
    callback(session),
  )
  return () => data.subscription.unsubscribe()
}

export async function signIn(credentials: {
  email: string
  password: string
}): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword(credentials)
  if (error) throw error
}

export async function signOut(): Promise<void> {
  // The default scope would also sign this user out on their other devices.
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export function isInvalidCredentials(error: unknown): boolean {
  return isAuthApiError(error) && error.code === 'invalid_credentials'
}
