import { Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '@/features/auth/types'
import { useAuth } from '@/features/auth/useAuth'

type ProtectedRouteProps = {
  roles?: Role[] // leave out to allow any logged-in user
}

export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="flex min-h-svh items-center justify-center text-muted-foreground">Loading…</div>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-2">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="text-muted-foreground">Your role ({user.role}) can't open this page.</p>
      </div>
    )
  }

  return <Outlet />
}