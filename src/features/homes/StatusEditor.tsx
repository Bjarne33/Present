import { useState, type SubmitEvent } from 'react'
import type { Status } from './api.ts'
import { useSaveStatus } from './hooks.ts'

const moods = ['😊', '🥰', '🥳', '😴', '😢', '😤', '🤒', '☕']

export function StatusEditor({
  userId,
  status,
}: {
  userId: string
  status: Status | undefined
}) {
  const save = useSaveStatus()
  const [moodText, setMoodText] = useState(status?.mood_text ?? '')
  const asleep = status?.state === 'asleep'

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    save.mutate({ userId, patch: { mood_text: moodText.trim() || null } })
  }

  return (
    <section className="flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-4 text-neutral-900 shadow">
      <button
        type="button"
        disabled={save.isPending}
        onClick={() =>
          save.mutate({
            userId,
            patch: { state: asleep ? 'awake' : 'asleep' },
          })
        }
        className="min-h-11 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white disabled:opacity-50"
      >
        {asleep ? 'I’m awake' : 'Going to sleep'}
      </button>

      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Mood">
        {moods.map((emoji) => {
          const selected = status?.mood_emoji === emoji
          return (
            <button
              key={emoji}
              type="button"
              aria-pressed={selected}
              disabled={save.isPending}
              onClick={() =>
                save.mutate({
                  userId,
                  patch: { mood_emoji: selected ? null : emoji },
                })
              }
              className={`min-h-11 rounded-lg border text-2xl disabled:opacity-50 ${
                selected
                  ? 'border-neutral-900 bg-neutral-100'
                  : 'border-neutral-300'
              }`}
            >
              {emoji}
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          name="mood"
          aria-label="Mood note"
          placeholder="How are you?"
          maxLength={80}
          value={moodText}
          onChange={(event) => setMoodText(event.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 text-base"
        />
        <button
          type="submit"
          disabled={save.isPending}
          className="min-h-11 rounded-lg border border-neutral-300 px-4 text-base disabled:opacity-50"
        >
          Save
        </button>
      </form>

      {save.isError && (
        <p role="alert" className="text-red-700">
          Could not save. Check your connection and try again.
        </p>
      )}
    </section>
  )
}
