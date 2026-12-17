import { Navigate, useParams } from 'react-router'
import { useSession } from '../features/auth/hooks.ts'
import { HomeScene } from '../features/homes/HomeScene.tsx'
import {
  useFridgeNotes,
  useHomes,
  useProfiles,
  useStatuses,
} from '../features/homes/hooks.ts'

export function HomeScenePage() {
  const { homeId } = useParams()
  const { data: session } = useSession()
  const homes = useHomes()
  const statuses = useStatuses()
  const notes = useFridgeNotes()
  const profiles = useProfiles()

  if (
    !session ||
    homes.isPending ||
    statuses.isPending ||
    notes.isPending ||
    profiles.isPending
  ) {
    return null
  }

  const home = homes.data?.find((candidate) => candidate.id === homeId)
  if (!home) return <Navigate to="/" replace />

  return (
    <HomeScene
      home={home}
      status={statuses.data?.find((status) => status.user_id === home.owner_id)}
      userId={session.user.id}
      notes={notes.data?.filter((note) => note.home_id === home.id)}
      profiles={profiles.data ?? []}
    />
  )
}
