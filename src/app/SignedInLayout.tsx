import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { usePushSync } from '../features/push/hooks.ts'
import { isNavigateMessage } from '../features/push/payload.ts'

// Shell for every signed-in screen: keeps push registered and follows notification taps.
export function SignedInLayout() {
  const navigate = useNavigate()
  usePushSync()

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const container = navigator.serviceWorker
    function handleMessage(event: MessageEvent) {
      if (isNavigateMessage(event.data)) navigate(event.data.url)
    }
    container.addEventListener('message', handleMessage)
    return () => container.removeEventListener('message', handleMessage)
  }, [navigate])

  return <Outlet />
}
