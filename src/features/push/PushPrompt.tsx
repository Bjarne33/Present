import { usePushPrompt } from './hooks.ts'

export function PushPrompt() {
  const prompt = usePushPrompt()
  if (!prompt.visible) return null

  if (prompt.permission === 'denied') {
    return (
      <p className="max-w-64 rounded-lg bg-white px-3 py-2 text-sm text-neutral-800 shadow">
        Notifications are blocked. To get them, allow notifications for Present
        in your phone’s settings.
      </p>
    )
  }

  return (
    <div className="flex max-w-64 flex-col gap-2">
      <button
        type="button"
        onClick={prompt.enable}
        disabled={prompt.pending}
        className="min-h-11 rounded-lg bg-white px-4 text-base shadow disabled:opacity-50"
      >
        🔔 Turn on notifications
      </button>
      {prompt.failed && (
        <p
          role="alert"
          className="rounded-lg bg-white px-3 py-2 text-sm text-red-700 shadow"
        >
          Could not turn on notifications. Check your connection and try again.
        </p>
      )}
    </div>
  )
}
