import { Navigate, useParams } from 'react-router'
import { useSession } from '../features/auth/hooks.ts'
import { HomeScene } from '../features/homes/HomeScene.tsx'
import { useHomes, useStatuses } from '../features/homes/hooks.ts'

export function HomeScenePage() {
  const { homeId } = useParams()
  const { data: session } = useSession()
  const homes = useHomes()
  const statuses = useStatuses()

  if (homes.isPending || statuses.isPending) return null

  const home = homes.data?.find((candidate) => candidate.id === homeId)
  if (!home) return <Navigate to="/" replace />

  return (
    <HomeScene
      home={home}
      status={statuses.data?.find((status) => status.user_id === home.owner_id)}
      isOwner={session?.user.id === home.owner_id}
    />
  )
}
