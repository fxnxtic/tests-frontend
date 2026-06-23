import { Navigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

export function RedirectPage() {
  const { role, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    )
  }

  switch (role) {
    case "teacher":
      return <Navigate to="/teacher/tests" replace />
    case "admin":
      return <Navigate to="/admin" replace />
    default:
      return <Navigate to="/tests" replace />
  }
}
