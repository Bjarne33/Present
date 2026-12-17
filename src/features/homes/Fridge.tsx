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
      aria-labelledby="fridge-heading"
      className="flex w-full max-w-sm flex-col gap-3 rounded-3xl border-4 border-neutral-300 bg-neutral-100 p-4 text-neutral-900 shadow"
    >
      <div className="flex items-center justify-between">
        <h2 id="fridge-heading" className="text-lg font-semibold">
          Fridge
        </h2>
        <button
          type="button"
          onClick={() => setSheet({ mode: 'new' })}
          className="min-h-11 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white"
        >
          + Note
        </button>
      </div>

      {notes === undefined ? (
        <p role="alert" className="text-red-700">
          Could not load the notes.
        </p>
      ) : notes.length === 0 ? (
        <p className="text-neutral-600">No notes yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 p-1">
          {notes.map((note) => (
            <li key={note.id}>
              <button
                type="button"
                onClick={() => setSheet({ mode: 'view', noteId: note.id })}
                className={`flex aspect-square w-full flex-col justify-between overflow-hidden p-3 text-left shadow-md ${paperClass(note.color)} ${tiltClass(note.id)}`}
              >
                <span className="line-clamp-4 text-sm wrap-break-word whitespace-pre-wrap">
                  {note.body}
                </span>
                <span className="truncate text-xs text-neutral-600">
                  {nameOf(note.author_id)}
                </span>
              </button>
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
