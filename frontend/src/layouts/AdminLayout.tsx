import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Timer,
  UserCircle,
  Users,
} from "lucide-react"
import { logout as apiLogout } from "src/api/auth"
import { useUser } from "src/context/UserContext"

const masterMenus = [
  {
    title: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Pengguna",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Mata Kuliah",
    path: "/admin/subjects",
    icon: BookOpen,
  },
  {
    title: "Tugas",
    path: "/admin/tasks",
    icon: ClipboardList,
  },
  {
    title: "Catatan",
    path: "/admin/notes",
    icon: FileText,
  },
  {
    title: "Jadwal Harian",
    path: "/admin/agendas",
    icon: CalendarDays,
  },
  {
    title: "Sesi Belajar",
    path: "/admin/study-sessions",
    icon: Timer,
  },
]

const accountMenus = [
  {
    title: "Profil Admin",
    path: "/admin/profile",
    icon: UserCircle,
  },
  {
    title: "Pengaturan",
    path: "/admin/settings",
    icon: Settings,
  },
]

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null")
  } catch {
    return null
  }
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const { user: contextUser, logout: clearUser } = useUser()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const user = contextUser || getStoredUser()
  const adminName = user?.name || "Administrator"
  const adminEmail = user?.email || "admin@studyflow.local"
  const adminRole = user?.role || "admin"

  const handleLogout = async () => {
    try {
      await apiLogout()
    } catch (error) {
      console.error(error)
    } finally {
      clearUser()
      navigate("/login", { replace: true })
    }
  }

  const renderMenu = (
    menus: {
      title: string
      path: string
      icon: typeof LayoutDashboard
    }[]
  ) => {
    return menus.map((item) => {
      const Icon = item.icon

      return (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
              isActive
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <Icon className="h-5 w-5" />
          {item.title}
        </NavLink>
      )
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-slate-950/95 px-5 py-5 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <GraduationCap className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-lg font-bold text-white">StudyFlow</h1>
              <p className="text-xs font-medium text-indigo-200">
                Admin Panel
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {adminName}
                </p>
                <p className="truncate text-xs text-slate-400">{adminEmail}</p>
              </div>
            </div>

            <div className="mt-3 inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-200">
              {adminRole}
            </div>
          </div>

          <div className="mt-7 flex-1 overflow-y-auto pr-1">
            <div>
              <p className="px-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Master Data
              </p>

              <nav className="mt-4 space-y-2">{renderMenu(masterMenus)}</nav>
            </div>

            <div className="mt-8">
              <p className="px-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                Akun Admin
              </p>

              <nav className="mt-4 space-y-2">{renderMenu(accountMenus)}</nav>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          />
        )}

        <main className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
                  Admin Area
                </p>

                <h2 className="mt-1 text-xl font-bold text-white">
                  Dashboard & Master Data
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-200 sm:flex">
                  <BarChart3 className="h-4 w-4 text-indigo-300" />
                  Admin
                </div>

                <button
                  type="button"
                  aria-label="Buka sidebar admin"
                  onClick={() => setSidebarOpen(true)}
                  className="rounded-2xl border border-white/10 bg-white/10 p-3 text-white lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}