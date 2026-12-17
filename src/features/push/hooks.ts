import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { disablePush, enablePush, pushSupport, syncPush } from './push.ts'

export function usePushSync() {
  useEffect(() => {
    syncPush().catch((error: unknown) =>
      console.warn('Could not refresh the push subscription', error),
    )
  }, [])
}

export function usePushPrompt() {
  const [support] = useState(pushSupport)
  const [permission, setPermission] = useState<NotificationPermission | null>(
    () => (support === 'ready' ? Notification.permission : null),
  )
  const enable = useMutation({
    mutationFn: enablePush,
    onSuccess: setPermission,
  })

  return {
    visible: support === 'ready' && permission !== 'granted',
    permission,
    // requestPermission must be called synchronously inside the tap handler, so it happens here.
    enable: () => enable.mutate(Notification.requestPermission()),
    pending: enable.isPending,
    failed: enable.isError,
  }
}

export function useDisablePush() {
  return useMutation({ mutationFn: disablePush })
}
