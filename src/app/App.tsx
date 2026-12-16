import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { isStandalone } from '../lib/platform.ts'
import { queryClient } from '../lib/queryClient.ts'
import { AppRoutes } from './AppRoutes.tsx'
import { InstallPage } from './InstallPage.tsx'

export function App() {
  // The dev server skips the install screen so the app can be developed in a browser tab.
  if (!import.meta.env.DEV && !isStandalone()) return <InstallPage />

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
