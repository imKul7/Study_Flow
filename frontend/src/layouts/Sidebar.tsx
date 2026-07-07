import { useMemo } from "react"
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

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useUser()

  const activePath = useMemo(() => {
    return (
      menu.find((item) => location.pathname.startsWith(item.path))?.path ||
      "/dashboard"
    )
  }, [location.pathname])

  const handleSelect = (path: string) => {
    navigate(path)
  }

  const handleLogout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      logout()
      navigate("/login")
    }
  }

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200/80 bg-white/85 p-5 shadow-[12px_0_40px_-30px_rgba(15,23,42,0.35)] backdrop-blur-xl lg:flex">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white shadow-lg shadow-indigo-200">
          <BrainCircuit className="h-6 w-6" />
        </div>

        <div>
          <p className="text-lg font-semibold text-slate-900">StudyFlow</p>
          <p className="text-sm text-slate-500">Academic workspace</p>
        </div>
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

      <nav className="mt-7 space-y-1.5">
        {menu.map((item) => {
          const isActive = activePath === item.path

          return (
            <button
              key={item.path}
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
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-left text-sm font-medium text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout</span>
      </button>
    </aside>
  )
}