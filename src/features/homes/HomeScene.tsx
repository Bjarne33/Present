import { Link } from 'react-router'
import { artUrl } from '../../assets/art/index.ts'
import {
  dayPhase,
  formatClock,
  localMinutes,
  type DayPhase,
} from '../../lib/time.ts'
import { useNow } from '../../lib/useNow.ts'
import type { FridgeNote, Home, Profile, Status } from './api.ts'
import { Fridge } from './Fridge.tsx'
import { StatusEditor } from './StatusEditor.tsx'

const lighting: Record<
  DayPhase,
  { label: string; scene: string; art: string }
> = {
  night: {
    label: 'Night',
    scene: 'from-indigo-950 to-slate-800 text-white',
    art: 'brightness-50',
  },
  dawn: {
    label: 'Dawn',
    scene: 'from-rose-200 to-amber-100 text-neutral-900',
    art: 'brightness-90',
  },
  day: {
    label: 'Day',
    scene: 'from-sky-300 to-sky-100 text-neutral-900',
    art: '',
  },
  dusk: {
    label: 'Dusk',
    scene: 'from-orange-300 to-purple-400 text-neutral-900',
    art: 'brightness-75',
  },
}

export function HomeScene({
  home,
  status,
  userId,
  notes,
  profiles,
}: {
  home: Home
  status: Status | undefined
  userId: string
  notes: FridgeNote[] | undefined
  profiles: Profile[]
}) {
  const now = useNow(30_000)
  const minutes = localMinutes(home.timezone, now)
  const light = lighting[minutes === null ? 'day' : dayPhase(minutes)]
  const asleep = status?.state === 'asleep'
  const isOwner = userId === home.owner_id

  return (
    <main
      className={`flex min-h-dvh flex-col items-center gap-4 bg-linear-to-b pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] ${light.scene}`}
    >
      <Link
        to="/"
        className="flex min-h-11 items-center self-start rounded-lg bg-white/80 px-4 text-base text-neutral-900 shadow"
      >
        ← Map
      </Link>

      <h1 className="text-2xl font-semibold">{home.name}</h1>
      {minutes !== null && (
        <p>
          {formatClock(minutes)} · {light.label}
        </p>
      )}

      <img
        src={artUrl(home.art_key)}
        alt=""
        draggable={false}
        className={`h-48 w-48 ${light.art}`}
      />

      <p className="text-lg">{asleep ? 'Asleep 💤' : 'Awake'}</p>
      {(status?.mood_emoji || status?.mood_text) && (
        <p className="text-center text-lg">
          {status.mood_emoji} {status.mood_text}
        </p>
      )}

      <Fridge
        homeId={home.id}
        notes={notes}
        profiles={profiles}
        userId={userId}
      />

      {isOwner && <StatusEditor userId={home.owner_id} status={status} />}
    </main>
  )
}
