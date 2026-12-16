import { artUrl } from '../../assets/art/index.ts'
import type { Home } from './api.ts'

export function HomeMarker({ home }: { home: Home }) {
  return (
    <div className="flex flex-col items-center">
      <img
        src={artUrl(home.art_key)}
        alt=""
        draggable={false}
        className="h-16 w-16 drop-shadow-md"
      />
      <span className="rounded-full bg-white/90 px-2 py-0.5 text-sm font-medium text-neutral-800 shadow">
        {home.name}
      </span>
    </div>
  )
}
