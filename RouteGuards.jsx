import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { StartupSplash } from '../layout/StartupSplash'
import { SetupRequired } from '../ui/StateViews'

export function ProtectedRoute() {
  const { user, profile, loading, setupRequired } = useAuth()
  const location = useLocation()
  if (loading) return <StartupSplash />
  if (setupRequired) return <main className="grid min-h-screen place-items-center bg-ink-950 p-6"><div className="max-w-xl"><SetupRequired/></div></main>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (profile?.status === 'restricted') return <Navigate to="/account-restricted" replace />
  return <Outlet />
}

export function AdminRoute() {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <StartupSplash />
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/app" replace />
  return <Outlet />
}

export function GuestRoute() {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <StartupSplash />
  if (user) return <Navigate to={isAdmin ? '/admin' : '/app'} replace />
  return <Outlet />
}
