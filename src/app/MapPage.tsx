import { useSession, useSignOut } from '../features/auth/hooks.ts'
import { countNewNotes, readSeen } from '../features/homes/fridgeNotes.ts'
import { HomeMarker } from '../features/homes/HomeMarker.tsx'
import {
  useFridgeNotes,
  useHomes,
  useStatuses,
} from '../features/homes/hooks.ts'
import { MapView } from '../features/map/MapView.tsx'
import { useDisablePush } from '../features/push/hooks.ts'
import { PushPrompt } from '../features/push/PushPrompt.tsx'

export function MapPage() {
  const { data: session } = useSession()
  const homes = useHomes()
  const statuses = useStatuses()
  const notes = useFridgeNotes()
  const signOut = useSignOut()
  const disablePush = useDisablePush()

  function handleSignOut() {
    // Unregister first so this device stops getting the signed-out user's notifications.
    disablePush.mutate(undefined, {
      onSettled: () => signOut.mutate(),
    })
  }

  if (homes.isPending) return null

  const markers = (homes.data ?? []).map((home) => ({
    id: home.id,
    lat: home.lat,
    lng: home.lng,
    content: (
      <HomeMarker
        home={home}
        status={statuses.data?.find(
          (status) => status.user_id === home.owner_id,
        )}
        newNotes={
          session
            ? countNewNotes(
                (notes.data ?? []).filter((note) => note.home_id === home.id),
                session.user.id,
                readSeen(home.id),
              )
            : 0
        }
      />
    ),
  }))

  return (
    <main className="relative h-dvh w-full">
      <MapView markers={markers} />
      {homes.isError && (
        <p
          role="alert"
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] rounded-lg bg-white px-3 py-2 text-red-700 shadow"
        >
          Could not load the homes.
        </p>
      )}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={disablePush.isPending || signOut.isPending}
          className="min-h-11 rounded-lg bg-white px-4 text-base shadow disabled:opacity-50"
        >
          Sign out
        </button>
        <PushPrompt />
      </div>
    </main>
  )
}
