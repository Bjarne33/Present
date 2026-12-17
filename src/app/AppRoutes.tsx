import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { useSessionSync } from '../features/auth/hooks.ts'
import { LoginPage } from '../features/auth/LoginPage.tsx'
import { RequireSession } from '../features/auth/RequireSession.tsx'
import { HomeScenePage } from './HomeScenePage.tsx'
import { SignedInLayout } from './SignedInLayout.tsx'

// Loaded on demand so the login screen does not download MapLibre.
const MapPage = lazy(() =>
  import('./MapPage.tsx').then((module) => ({ default: module.MapPage })),
)

export function AppRoutes() {
  useSessionSync()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireSession />}>
        <Route element={<SignedInLayout />}>
          <Route
            index
            element={
              <Suspense fallback={null}>
                <MapPage />
              </Suspense>
            }
          />
          <Route path="homes/:homeId" element={<HomeScenePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
