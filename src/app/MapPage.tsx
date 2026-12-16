import { useSignOut } from '../features/auth/hooks.ts'
import { HomeMarker } from '../features/homes/HomeMarker.tsx'
import { useHomes, useStatuses } from '../features/homes/hooks.ts'
import { MapView } from '../features/map/MapView.tsx'

export function MapPage() {
  const homes = useHomes()
  const statuses = useStatuses()
  const signOut = useSignOut()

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
      <button
        type="button"
        onClick={() => signOut.mutate()}
        disabled={signOut.isPending}
        className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] min-h-11 rounded-lg bg-white px-4 text-base shadow disabled:opacity-50"
      >
        Sign out
      </button>
    </main>
  )
}
