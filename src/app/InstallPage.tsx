import { useSyncExternalStore } from 'react'
import {
  getInstallState,
  isIos,
  promptInstall,
  subscribeToInstallState,
} from '../lib/platform.ts'

export function InstallPage() {
  const installState = useSyncExternalStore(
    subscribeToInstallState,
    getInstallState,
  )

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <img src="/favicon.svg" alt="" className="h-20 w-20 rounded-2xl" />
        <h1 className="text-2xl font-semibold">Install Present</h1>
        <p>Present runs as an app on your home screen, not in a browser tab.</p>

        {installState === 'installed' ? (
          <p>Present is installed. Open it from your home screen.</p>
        ) : isIos() ? (
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>
              Tap the Share button (a square with an arrow pointing up). It may
              be behind the ··· button.
            </li>
            <li>Scroll down and tap “Add to Home Screen”.</li>
            <li>Tap “Add”, then open Present from your home screen.</li>
          </ol>
        ) : (
          <>
            {installState === 'available' && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="min-h-11 rounded-lg bg-neutral-900 px-4 text-base font-medium text-white"
              >
                Install
              </button>
            )}
            <p>
              {installState === 'available' ? 'Or open' : 'Open'} the browser
              menu (⋮) and choose “Install app” or “Add to Home screen”, then
              open Present from your home screen.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
