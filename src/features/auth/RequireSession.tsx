import { Navigate, Outlet } from 'react-router'
import { useSession } from './hooks.ts'

export function RequireSession() {
  const { data: session, isPending } = useSession()

  if (isPending) return null
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}
