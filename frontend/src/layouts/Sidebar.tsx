import { useEffect, useMemo } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { logout as apiLogout } from "src/api/auth"
import { useUser } from "src/context/UserContext"
import {
  BookOpen,
  BrainCircuit,
  CalendarDays,
  ChartColumnBig,
  House,
  NotebookPen,
  Settings,
  Sparkles,
  Target,
  TimerReset,
  LogOut,
  X,
} from "lucide-react"

const menu = [
  { path: "/dashboard", name: "Dashboard", icon: House },
  { path: "/subjects", name: "Mata Kuliah", icon: BookOpen },
  { path: "/tasks", name: "Tugas", icon: Target },
  { path: "/calendar", name: "Jadwal Harian", icon: CalendarDays },
  { path: "/notes", name: "Catatan", icon: NotebookPen },
  { path: "/focus", name: "Fokus Belajar", icon: TimerReset },
  { path: "/analytics", name: "Analitik", icon: ChartColumnBig },
  { path: "/settings", name: "Pengaturan", icon: Settings },
]

interface SidebarProps {
  mobileOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useUser()

  useEffect(() => {
    if (!mobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen, onClose])

  const activePath = useMemo(() => {
    return (
      menu.find((item) => location.pathname.startsWith(item.path))?.path ||
      "/dashboard"
    )
  }, [location.pathname])

  const handleSelect = (path: string) => {
    navigate(path)
    onClose?.()
  }

  const handleLogout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      logout()
      onClose?.()
      navigate("/login", { replace: true })
    }
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-slate-200/80 bg-white/95 p-5 shadow-[12px_0_40px_-30px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 lg:bg-white/85 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white shadow-lg shadow-indigo-200">
              <BrainCircuit className="h-6 w-6" />
            </div>

            <div>
              <p className="text-lg font-semibold text-slate-900">StudyFlow</p>
              <p className="text-sm text-slate-500">Academic workspace</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-7 overflow-hidden rounded-2xl border p-4 text-sm shadow-sm"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex items-center gap-2 font-semibold text-indigo-700">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Sparkles className="h-4 w-4" />
            </div>

            <span>Fokus hari ini</span>
          </div>

          <p className="mt-3 leading-6 text-slate-600">
            Rapikan prioritas, selesaikan deadline, dan jaga ritme belajar.
          </p>

          <div
            className="mt-4 h-2 overflow-hidden rounded-full"
            style={{
              backgroundColor: "var(--secondary)",
            }}
          >
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-indigo-600 to-teal-500" />
          </div>
        </div>

        <nav className="mt-7 flex-1 space-y-1.5 overflow-y-auto pr-1">
          {menu.map((item) => {
            const isActive = activePath === item.path

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleSelect(item.path)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium transition duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <item.icon
                  className={`h-4 w-4 ${
                    isActive
                      ? "text-white"
                      : "text-slate-500 group-hover:text-indigo-600"
                  }`}
                />

                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left text-sm font-medium text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </aside>
    </>
  )
}