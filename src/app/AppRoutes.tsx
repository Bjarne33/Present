import { Navigate, Route, Routes } from 'react-router'
import { useSessionSync } from '../features/auth/hooks.ts'
import { LoginPage } from '../features/auth/LoginPage.tsx'
import { RequireSession } from '../features/auth/RequireSession.tsx'
import { HomePage } from './HomePage.tsx'

export function AppRoutes() {
  useSessionSync()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireSession />}>
        <Route index element={<HomePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
