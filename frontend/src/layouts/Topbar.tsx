import { LogOut, Menu, User } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useUser } from "src/context/UserContext"
import { logout as apiLogout } from "src/api/auth"
import { useEffect, useRef, useState } from "react"

interface TopbarProps {
  onOpenMenu?: () => void
}

export default function Topbar({ onOpenMenu }: TopbarProps) {
  const { user, logout } = useUser()
  const navigate = useNavigate()
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  const handleLogout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setShowDropdown(false)
      logout()
      navigate("/login", { replace: true })
    }
  }

  const initial = user?.name?.charAt(0).toUpperCase() || "?"

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        {onOpenMenu && (
          <button
            type="button"
            aria-label="Buka menu navigasi"
            onClick={onOpenMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 font-semibold text-white">
          S
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">StudyFlow</p>
          <p className="text-xs text-slate-500">Academic workspace</p>
        </div>
      </div>

      <div className="ml-4 flex items-center gap-4">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-label="Menu akun"
            aria-expanded={showDropdown}
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-2 py-2 shadow-sm transition hover:border-indigo-200 hover:bg-slate-50 sm:px-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 font-semibold text-white">
              {initial}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-900">{user?.name || "Pengguna"}</p>
              <p className="text-xs text-slate-500">Aktif sekarang</p>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">{user?.name || "Pengguna"}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">{user?.email || "Akun StudyFlow"}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigate("/profile")
                  setShowDropdown(false)
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <User className="h-4 w-4" />
                Profil Saya
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm text-rose-700 transition hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
