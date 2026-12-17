import { useCallback, useEffect, useState } from 'react'
import type { FridgeNote, Profile } from './api.ts'
import {
  latestFromOthers,
  markSeen,
  paperClass,
  tiltClass,
} from './fridgeNotes.ts'
import { EditNote, NewNote, NoteSheet, ViewNote } from './NoteSheet.tsx'

type Sheet =
  | { mode: 'new' }
  | { mode: 'view'; noteId: string }
  | { mode: 'edit'; noteId: string }

export function Fridge({
  homeId,
  notes,
  profiles,
  userId,
}: {
  homeId: string
  notes: FridgeNote[] | undefined
  profiles: Profile[]
  userId: string
}) {
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const close = useCallback(() => setSheet(null), [])

  useEffect(() => {
    const latest = notes && latestFromOthers(notes, userId)
    if (latest) markSeen(homeId, latest)
  }, [homeId, notes, userId])

  const nameOf = (authorId: string) =>
    profiles.find((profile) => profile.id === authorId)?.display_name ??
    'Someone'
  const openNote =
    sheet && sheet.mode !== 'new'
      ? notes?.find((note) => note.id === sheet.noteId)
      : undefined

  return (
    <section
      aria-label="Pinboard"
      className="flex w-full max-w-sm flex-col gap-3 rounded-xl border-8 border-amber-900 bg-[#c8955c] bg-[radial-gradient(#6b3f1a33_1px,transparent_1.5px)] bg-size-[7px_7px] p-4 text-neutral-900 shadow-lg inset-shadow-sm inset-shadow-black/40"
    >
      <button
        type="button"
        onClick={() => setSheet({ mode: 'new' })}
        className="min-h-11 self-end rounded-lg bg-neutral-900 px-4 text-base font-medium text-white shadow"
      >
        + Note
      </button>

      {notes === undefined ? (
        <p
          role="alert"
          className="self-start rounded-lg bg-white px-3 py-2 text-red-700 shadow"
        >
          Could not load the notes.
        </p>
      ) : notes.length === 0 ? (
        <p className="self-start rounded-lg bg-white/80 px-3 py-2 text-neutral-700 shadow">
          No notes yet.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 p-1 pt-2">
          {notes.map((note) => (
            <li key={note.id} className="relative">
              <button
                type="button"
                onClick={() => setSheet({ mode: 'view', noteId: note.id })}
                className={`flex aspect-square w-full flex-col justify-between overflow-hidden p-3 pt-4 text-left shadow-md ${paperClass(note.color)} ${tiltClass(note.id)}`}
              >
                <span className="line-clamp-4 text-sm wrap-break-word whitespace-pre-wrap">
                  {note.body}
                </span>
                <span className="truncate text-xs text-neutral-600">
                  {nameOf(note.author_id)}
                </span>
              </button>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-600 bg-[radial-gradient(circle_at_35%_35%,#ffffffb3_0_2px,transparent_3px)] shadow-[1px_2px_2px_#00000066]"
              />
            </li>
          ))}
        </ul>
      )}

      {sheet?.mode === 'new' && (
        <NoteSheet label="New note" onClose={close}>
          <NewNote homeId={homeId} onDone={close} />
        </NoteSheet>
      )}
      {sheet?.mode === 'view' && openNote && (
        <NoteSheet label="Note" onClose={close}>
          <ViewNote
            note={openNote}
            authorName={nameOf(openNote.author_id)}
            isAuthor={openNote.author_id === userId}
            onEdit={() => setSheet({ mode: 'edit', noteId: openNote.id })}
            onClose={close}
          />
        </NoteSheet>
      )}
      {sheet?.mode === 'edit' && openNote && (
        <NoteSheet label="Edit note" onClose={close}>
          <EditNote
            note={openNote}
            onDone={() => setSheet({ mode: 'view', noteId: openNote.id })}
          />
        </NoteSheet>
      )}
    </section>
  )
}
