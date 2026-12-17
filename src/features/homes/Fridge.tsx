import { useCallback, useEffect, useState } from 'react'
import type { FridgeNote, Profile } from './api.ts'
import {
  latestFromOthers,
  markSeen,
  paperClass,
  tiltClass,
} from './fridgeNotes.ts'
import { usePhotoUrls } from './hooks.ts'
import {
  EditNote,
  NewNote,
  NewPhoto,
  NoteSheet,
  ViewNote,
} from './NoteSheet.tsx'

type Sheet =
  | { mode: 'new' }
  | { mode: 'photo'; file: File }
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
    sheet && (sheet.mode === 'view' || sheet.mode === 'edit')
      ? notes?.find((note) => note.id === sheet.noteId)
      : undefined
  const photoPaths = (notes ?? []).flatMap((note) =>
    note.storage_path ? [note.storage_path] : [],
  )
  const { data: urls } = usePhotoUrls(photoPaths)
  const urlOf = (note: FridgeNote) =>
    note.storage_path ? urls?.[note.storage_path] : undefined

  return (
    <section
      aria-label="Pinboard"
      className="flex w-full max-w-sm flex-col gap-3 rounded-xl border-8 border-amber-900 bg-[#c8955c] bg-[radial-gradient(#6b3f1a33_1px,transparent_1.5px)] bg-size-[7px_7px] p-4 text-neutral-900 shadow-lg inset-shadow-sm inset-shadow-black/40"
    >
      <div className="flex justify-end gap-2">
        <label className="flex min-h-11 cursor-pointer items-center rounded-lg bg-white px-4 text-base font-medium text-neutral-900 shadow focus-within:ring-2 focus-within:ring-neutral-900">
          + Photo
          {/* No capture attribute, so the phone offers both camera and library. */}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) setSheet({ mode: 'photo', file })
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => setSheet({ mode: 'new' })}
          className="min-h-11 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white shadow"
        >
          + Note
        </button>
      </div>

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
              {note.kind === 'photo' ? (
                <button
                  type="button"
                  onClick={() => setSheet({ mode: 'view', noteId: note.id })}
                  className={`flex aspect-square w-full flex-col gap-1 bg-white p-2 pb-1 text-left shadow-md ${tiltClass(note.id)}`}
                >
                  {urlOf(note) ? (
                    <img
                      src={urlOf(note)}
                      alt={`Photo from ${nameOf(note.author_id)}`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="min-h-0 w-full flex-1 bg-neutral-200 object-cover"
                    />
                  ) : (
                    <span className="min-h-0 w-full flex-1 bg-neutral-200" />
                  )}
                  <span className="truncate text-xs text-neutral-600">
                    {nameOf(note.author_id)}
                  </span>
                </button>
              ) : (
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
              )}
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
      {sheet?.mode === 'photo' && (
        <NoteSheet label="New photo" onClose={close}>
          <NewPhoto
            homeId={homeId}
            userId={userId}
            file={sheet.file}
            onDone={close}
          />
        </NoteSheet>
      )}
      {sheet?.mode === 'view' && openNote && (
        <NoteSheet
          label={openNote.kind === 'photo' ? 'Photo' : 'Note'}
          onClose={close}
        >
          <ViewNote
            note={openNote}
            photoUrl={urlOf(openNote)}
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
