import { Link } from 'react-router'
import { artUrl } from '../../assets/art/index.ts'
import type { Home, Status } from './api.ts'

export function HomeMarker({
  home,
  status,
  newNotes,
}: {
  home: Home
  status: Status | undefined
  newNotes: number
}) {
  const badge = status?.state === 'asleep' ? '💤' : status?.mood_emoji

  return (
    <Link
      to={`/homes/${home.id}`}
      aria-label={`Open ${home.name}`}
      draggable={false}
      className="relative flex flex-col items-center"
    >
      <img
        src={artUrl(home.art_key)}
        alt=""
        draggable={false}
        className="h-16 w-16 drop-shadow-md"
      />
      {badge && (
        <span className="absolute -top-1 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-white text-base shadow">
          {badge}
        </span>
      )}
      {newNotes > 0 && (
        <span
          aria-label={`${newNotes} new ${newNotes === 1 ? 'note' : 'notes'}`}
          className="absolute -top-1 left-0 flex h-7 min-w-7 items-center justify-center gap-0.5 rounded-full bg-yellow-200 px-1.5 text-sm font-semibold text-neutral-900 shadow"
        >
          📝{newNotes}
        </span>
      )}
      <span className="rounded-full bg-white/90 px-2 py-0.5 text-sm font-medium text-neutral-800 shadow">
        {home.name}
      </span>
    </Link>
  )
}
