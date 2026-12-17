import { isStandalone } from '../../lib/platform.ts'
import { deleteSubscription, saveSubscription } from './api.ts'
import { base64UrlToBytes, sameBytes } from './keys.ts'

const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY

export type PushSupport = 'unsupported' | 'install-first' | 'ready'

export function pushSupport(): PushSupport {
  if (
    !vapidPublicKey ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    return 'unsupported'
  }
  return isStandalone() ? 'ready' : 'install-first'
}

function isPermissionError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '42501'
  )
}

async function subscribe(
  registration: ServiceWorkerRegistration,
  key: Uint8Array<ArrayBuffer>,
): Promise<PushSubscription> {
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: key,
  })
}

// Makes sure this device has a current subscription stored for the signed-in user.
export async function syncPush(): Promise<void> {
  if (
    !vapidPublicKey ||
    pushSupport() !== 'ready' ||
    Notification.permission !== 'granted'
  ) {
    return
  }
  const key = base64UrlToBytes(vapidPublicKey)
  const registration = await navigator.serviceWorker.ready
  let subscription = await registration.pushManager.getSubscription()
  if (
    subscription &&
    !sameBytes(subscription.options.applicationServerKey, key)
  ) {
    await subscription.unsubscribe()
    subscription = null
  }
  subscription ??= await subscribe(registration, key)

  try {
    await saveSubscription(subscription)
  } catch (error) {
    // The endpoint is still stored for the other account; replace it with a fresh one.
    if (!isPermissionError(error)) throw error
    await subscription.unsubscribe()
    await saveSubscription(await subscribe(registration, key))
  }
}

export async function enablePush(
  permission: Promise<NotificationPermission>,
): Promise<NotificationPermission> {
  const result = await permission
  if (result === 'granted') await syncPush()
  return result
}

export async function disablePush(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return
  await deleteSubscription(subscription.endpoint)
  await subscription.unsubscribe()
}
