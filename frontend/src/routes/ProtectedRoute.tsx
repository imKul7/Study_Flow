import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useUser } from "src/context/UserContext"

interface Props {
  children: ReactNode
  requiredRole?: "admin" | "user"
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
  const { user, loading } = useUser()
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("auth_token") ||
    localStorage.getItem("access_token")

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-sm font-semibold text-slate-100 shadow-xl backdrop-blur">
          Memverifikasi sesi...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole === "admin" && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}