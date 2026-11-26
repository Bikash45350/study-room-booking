import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useCurrentUser } from "@/hooks/useAuth"
import type { UserRole } from "@/types"

export function ProtectedRoute({
  children,
  role,
}: {
  children: ReactNode
  role?: UserRole
}) {
  const location = useLocation()
  const { data: user, isLoading } = useCurrentUser()

  if (isLoading) {
    return <div className="grid min-h-[50vh] place-items-center text-muted-foreground">Loading...</div>
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />
  }
  return children
}
