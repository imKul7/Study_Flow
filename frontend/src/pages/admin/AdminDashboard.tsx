import { useEffect, useState } from "react"
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  Loader2,
  ShieldCheck,
  Timer,
  Users,
} from "lucide-react"
import { getAdminDashboard } from "src/api/admin"

type RecentUser = {
  id: number
  name: string
  email: string
  role: "admin" | "user"
  university?: string | null
  major?: string | null
  semester?: string | number | null
  created_at?: string
}

type AdminDashboardData = {
  total_users: number
  total_admins: number
  total_regular_users: number
  total_subjects: number
  total_tasks: number
  total_notes: number
  total_agendas: number
  total_study_sessions: number
  recent_users: RecentUser[]
}

const defaultDashboardData: AdminDashboardData = {
  total_users: 0,
  total_admins: 0,
  total_regular_users: 0,
  total_subjects: 0,
  total_tasks: 0,
  total_notes: 0,
  total_agendas: 0,
  total_study_sessions: 0,
  recent_users: [],
}

const formatDate = (value?: string) => {
  if (!value) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value))
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] =
    useState<AdminDashboardData>(defaultDashboardData)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setErrorMessage("")

      const response = await getAdminDashboard()
      const data = response.data?.data || defaultDashboardData

      setDashboard({
        ...defaultDashboardData,
        ...data,
        recent_users: data.recent_users || [],
      })
    } catch (error: any) {
      console.error(error)

      setErrorMessage(
        error?.response?.data?.message ||
          "Gagal memuat dashboard admin. Pastikan backend berjalan dan akun memiliki role admin."
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const stats = [
    {
      title: "Total Pengguna",
      value: dashboard.total_users,
      icon: Users,
      description: `${dashboard.total_admins} admin, ${dashboard.total_regular_users} user`,
    },
    {
      title: "Mata Kuliah",
      value: dashboard.total_subjects,
      icon: BookOpen,
      description: "Total data mata kuliah",
    },
    {
      title: "Tugas",
      value: dashboard.total_tasks,
      icon: ClipboardList,
      description: "Total data tugas",
    },
    {
      title: "Catatan",
      value: dashboard.total_notes,
      icon: FileText,
      description: "Total data catatan",
    },
    {
      title: "Jadwal Harian",
      value: dashboard.total_agendas,
      icon: CalendarDays,
      description: "Total data jadwal",
    },
    {
      title: "Sesi Belajar",
      value: dashboard.total_study_sessions,
      icon: Timer,
      description: "Total sesi fokus belajar",
    },
  ]

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-center backdrop-blur">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-300" />
          <p className="mt-3 text-sm font-semibold text-slate-200">
            Memuat dashboard admin...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-200">
              <ShieldCheck className="h-4 w-4" />
              Administrator
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Dashboard Admin StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Pantau seluruh data pengguna, mata kuliah, tugas, catatan, jadwal
              harian, dan sesi belajar dari satu halaman master data.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Refresh Data
          </button>
        </div>
      </section>

      {errorMessage && (
        <div className="rounded-3xl border border-rose-400/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          {errorMessage}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.12]"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    {item.title}
                  </p>
                  <p className="mt-3 text-3xl font-bold text-white">
                    {item.value}
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                  <Icon className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-400">
                {item.description}
              </p>
            </div>
          )
        })}
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Pengguna Terbaru</h2>
            <p className="mt-1 text-sm text-slate-400">
              Lima akun terbaru yang terdaftar di StudyFlow.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Nama
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Email
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Role
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Kampus
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Dibuat
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {dashboard.recent_users.length > 0 ? (
                  dashboard.recent_users.map((user) => (
                    <tr key={user.id} className="transition hover:bg-white/5">
                      <td className="whitespace-nowrap px-5 py-4">
                        <div>
                          <p className="font-semibold text-white">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {user.major || "-"}
                          </p>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {user.email}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            user.role === "admin"
                              ? "bg-indigo-500/20 text-indigo-200"
                              : "bg-emerald-500/20 text-emerald-200"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {user.university || "-"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                        {formatDate(user.created_at)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-sm text-slate-400"
                    >
                      Belum ada data pengguna.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}