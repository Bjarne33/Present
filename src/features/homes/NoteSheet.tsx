import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from 'react'
import { PhotoReadError } from '../../lib/media.ts'
import type { FridgeNote, NoteColor } from './api.ts'
import { noteColors, paperClass, toNoteColor } from './fridgeNotes.ts'
import {
  useCreateFridgeNote,
  useEditFridgeNote,
  usePinPhoto,
  useTakeDownFridgeNote,
} from './hooks.ts'

const maxLength = 200

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function NoteSheet({
  label,
  onClose,
  children,
}: {
  label: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="flex max-h-[90dvh] w-full max-w-sm flex-col gap-4 overflow-y-auto rounded-t-2xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-neutral-900 shadow-xl"
      >
        {children}
      </div>
    </div>
  )
}

function NoteForm({
  initialBody,
  initialColor,
  pending,
  failed,
  submitLabel,
  onSave,
  onCancel,
}: {
  initialBody: string
  initialColor: NoteColor
  pending: boolean
  failed: boolean
  submitLabel: string
  onSave: (body: string, color: NoteColor) => void
  onCancel: () => void
}) {
  const [body, setBody] = useState(initialBody)
  const [color, setColor] = useState(initialColor)
  const trimmed = body.trim()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (trimmed) onSave(trimmed, color)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span>Note</span>
        <textarea
          name="body"
          required
          rows={4}
          maxLength={maxLength}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className={`resize-none rounded-lg border border-neutral-300 p-3 text-base ${paperClass(color)}`}
        />
        <span className="self-end text-sm text-neutral-600">
          {body.length}/{maxLength}
        </span>
      </label>

      <fieldset className="flex gap-2">
        <legend className="mb-1">Colour</legend>
        {noteColors.map((option) => (
          <label
            key={option}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 ${paperClass(option)} ${
              option === color ? 'border-neutral-900' : 'border-transparent'
            }`}
          >
            <input
              type="radio"
              name="color"
              value={option}
              checked={option === color}
              onChange={() => setColor(option)}
              className="sr-only"
            />
            <span className="sr-only">{option}</span>
          </label>
        ))}
      </fieldset>

      {failed && (
        <p role="alert" className="text-red-700">
          Could not save the note. Check your connection and try again.
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 flex-1 rounded-lg border border-neutral-300 px-4 text-base"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending || !trimmed}
          className="min-h-11 flex-1 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white disabled:opacity-50"
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export function NewNote({
  homeId,
  onDone,
}: {
  homeId: string
  onDone: () => void
}) {
  const create = useCreateFridgeNote()
  return (
    <NoteForm
      initialBody=""
      initialColor="yellow"
      pending={create.isPending}
      failed={create.isError}
      submitLabel="Stick it on"
      onCancel={onDone}
      onSave={(body, color) =>
        create.mutate({ homeId, body, color }, { onSuccess: onDone })
      }
    />
  )
}

export function EditNote({
  note,
  onDone,
}: {
  note: FridgeNote
  onDone: () => void
}) {
  const edit = useEditFridgeNote()
  return (
    <NoteForm
      initialBody={note.body ?? ''}
      initialColor={toNoteColor(note.color)}
      pending={edit.isPending}
      failed={edit.isError}
      submitLabel="Save"
      onCancel={onDone}
      onSave={(body, color) =>
        edit.mutate(
          { id: note.id, patch: { body, color } },
          { onSuccess: onDone },
        )
      }
    />
  )
}

export function NewPhoto({
  homeId,
  userId,
  file,
  onDone,
}: {
  homeId: string
  userId: string
  file: File
  onDone: () => void
}) {
  const pin = usePinPhoto()
  const previewRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (previewRef.current) previewRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <>
      <img
        ref={previewRef}
        alt="Photo to pin"
        className="max-h-[50dvh] w-full rounded-lg bg-neutral-100 object-contain"
      />

      {pin.isError && (
        <p role="alert" className="text-red-700">
          {pin.error instanceof PhotoReadError
            ? 'This photo can’t be read. Try a different one.'
            : 'Could not upload the photo. Check your connection and try again.'}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onDone}
          disabled={pin.isPending}
          className="min-h-11 flex-1 rounded-lg border border-neutral-300 px-4 text-base disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={pin.isPending || pin.error instanceof PhotoReadError}
          onClick={() =>
            pin.mutate({ homeId, userId, file }, { onSuccess: onDone })
          }
          className="min-h-11 flex-1 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white disabled:opacity-50"
        >
          {pin.isPending
            ? 'Uploading…'
            : pin.isError && !(pin.error instanceof PhotoReadError)
              ? 'Try again'
              : 'Pin it'}
        </button>
      </div>
    </>
  )
}

export function ViewNote({
  note,
  photoUrl,
  authorName,
  isAuthor,
  onEdit,
  onClose,
}: {
  note: FridgeNote
  photoUrl: string | undefined
  authorName: string
  isAuthor: boolean
  onEdit: () => void
  onClose: () => void
}) {
  const takeDown = useTakeDownFridgeNote()
  const [confirming, setConfirming] = useState(false)
  const isPhoto = note.kind === 'photo'

  return (
    <>
      {isPhoto ? (
        photoUrl ? (
          <img
            src={photoUrl}
            alt={`Photo from ${authorName}`}
            className="max-h-[60dvh] w-full rounded-lg bg-neutral-100 object-contain"
          />
        ) : (
          <p className="rounded-lg bg-neutral-100 p-4 text-neutral-600">
            The photo can’t be shown right now.
          </p>
        )
      ) : (
        <p
          className={`rounded-lg p-4 text-lg wrap-break-word whitespace-pre-wrap ${paperClass(note.color)}`}
        >
          {note.body}
        </p>
      )}
      <p className="text-sm text-neutral-600">
        From {authorName} · {dateFormat.format(new Date(note.created_at))}
        {note.edited_at && ' · edited'}
      </p>

      {takeDown.isError && (
        <p role="alert" className="text-red-700">
          Could not take the {isPhoto ? 'photo' : 'note'} down. Check your
          connection and try again.
        </p>
      )}

      {confirming ? (
        <div className="flex flex-col gap-2">
          <p>
            {isPhoto
              ? 'Take this photo down? It is deleted for both of you.'
              : 'Take this note down? It disappears from the fridge for both of you.'}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-11 flex-1 rounded-lg border border-neutral-300 px-4 text-base"
            >
              Keep it
            </button>
            <button
              type="button"
              disabled={takeDown.isPending}
              onClick={() => takeDown.mutate(note, { onSuccess: onClose })}
              className="min-h-11 flex-1 rounded-lg bg-red-700 px-4 text-base font-medium text-white disabled:opacity-50"
            >
              {takeDown.isPending ? 'Taking down…' : 'Take down'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded-lg border border-neutral-300 px-4 text-base"
          >
            Close
          </button>
          {isAuthor && !isPhoto && (
            <button
              type="button"
              onClick={onEdit}
              className="min-h-11 flex-1 rounded-lg border border-neutral-300 px-4 text-base"
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="min-h-11 flex-1 rounded-lg border border-red-300 px-4 text-base text-red-700"
          >
            Take down
          </button>
        </div>
      )}
    </>
  )
}
