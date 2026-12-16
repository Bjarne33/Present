export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && navigator.standalone === true)
  )
}

// User-agent sniffing is allowed here only to choose which install instructions to show.
export function isIos(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<unknown>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
}

export type InstallState = 'unavailable' | 'available' | 'installed'

let installPrompt: BeforeInstallPromptEvent | null = null
let installState: InstallState = 'unavailable'
const installListeners = new Set<() => void>()

function setInstallState(state: InstallState) {
  installState = state
  installListeners.forEach((listener) => listener())
}

// Registered at module load because the browser can fire this before React mounts.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  installPrompt = event
  setInstallState('available')
})

window.addEventListener('appinstalled', () => {
  installPrompt = null
  setInstallState('installed')
})

export function subscribeToInstallState(listener: () => void): () => void {
  installListeners.add(listener)
  return () => installListeners.delete(listener)
}

export function getInstallState(): InstallState {
  return installState
}

export async function promptInstall(): Promise<void> {
  const prompt = installPrompt
  if (!prompt) return
  // Each prompt event can be used once; the browser fires a new one if the user dismisses it.
  installPrompt = null
  setInstallState('unavailable')
  await prompt.prompt()
}
