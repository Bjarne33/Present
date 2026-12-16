import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getSession, onSessionChange, signIn, signOut } from './api.ts'

export const authKeys = {
  session: ['auth', 'session'] as const,
}

export function useSession() {
  return useQuery({
    queryKey: authKeys.session,
    queryFn: getSession,
    staleTime: Infinity,
  })
}

// Call once in the app shell: keeps the session query in step with sign-in, sign-out and token refresh.
export function useSessionSync() {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      onSessionChange((session) =>
        queryClient.setQueryData(authKeys.session, session),
      ),
    [queryClient],
  )
}

export function useSignIn() {
  return useMutation({ mutationFn: signIn })
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}
