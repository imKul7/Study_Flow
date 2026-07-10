import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Search,
  Timer,
  Trash2,
  User,
  XCircle,
} from "lucide-react"
import {
  deleteAdminStudySession,
  getAdminStudySessions,
} from "src/api/admin"

type AdminStudySession = {
  id: number
  user_id?: number
  user_name?: string | null
  user_email?: string | null
  subject_id?: number | null
  title?: string | null
  name?: string | null
  focus_time?: number | string | null
  break_time?: number | string | null
  duration?: number | string | null
  status?: string | null
  created_at?: string
  updated_at?: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) return error.response.data.message

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]
    if (Array.isArray(firstError)) return firstError[0]
  }

  return "Terjadi kesalahan. Pastikan backend berjalan dan akun kamu adalah admin."
}

const formatDateTime = (value?: string | null) => {
  if (!value) return "-"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

const toNumber = (value?: number | string | null) => {
  const numberValue = Number(value || 0)

  return Number.isNaN(numberValue) ? 0 : numberValue
}

const formatDuration = (minutes?: number | string | null) => {
  const totalMinutes = toNumber(minutes)

  if (totalMinutes <= 0) return "-"

  const hours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours} jam ${remainingMinutes} menit`
  }

  if (hours > 0) {
    return `${hours} jam`
  }

  return `${remainingMinutes} menit`
}

const getSessionTitle = (session: AdminStudySession) => {
  return session.title || session.name || "Tanpa judul sesi"
}

const normalizeStatus = (status?: string | null) => {
  const value = String(status || "completed").toLowerCase()

  if (["completed", "complete", "done", "selesai"].includes(value)) {
    return "completed"
  }

  if (["running", "active", "berjalan", "proses"].includes(value)) {
    return "running"
  }

  if (["paused", "pause", "jeda"].includes(value)) {
    return "paused"
  }

  if (["cancelled", "canceled", "batal"].includes(value)) {
    return "cancelled"
  }

  return "completed"
}

const getStatusLabel = (status?: string | null) => {
  const value = normalizeStatus(status)

  if (value === "running") return "Berjalan"
  if (value === "paused") return "Dijeda"
  if (value === "cancelled") return "Dibatalkan"

  return "Selesai"
}

const getStatusClass = (status?: string | null) => {
  const value = normalizeStatus(status)

  if (value === "completed") {
    return "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
  }

  if (value === "running") {
    return "border-indigo-400/30 bg-indigo-500/10 text-indigo-200"
  }

  if (value === "paused") {
    return "border-amber-400/30 bg-amber-500/10 text-amber-200"
  }

  return "border-rose-400/30 bg-rose-500/10 text-rose-200"
}

const getStatusIcon = (status?: string | null) => {
  const value = normalizeStatus(status)

  if (value === "completed") return CheckCircle2
  if (value === "running") return PlayCircle
  if (value === "paused") return PauseCircle

  return XCircle
}

export default function AdminStudySessions() {
  const [sessions, setSessions] = useState<AdminStudySession[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const fetchSessions = async () => {
    try {
      setLoading(true)

      const response = await getAdminStudySessions()
      const data = response.data?.data || []

      setSessions(data)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const filteredSessions = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return sessions

    return sessions.filter((session) => {
      return (
        getSessionTitle(session).toLowerCase().includes(keyword) ||
        String(session.status || "").toLowerCase().includes(keyword) ||
        getStatusLabel(session.status).toLowerCase().includes(keyword) ||
        String(session.subject_id || "").toLowerCase().includes(keyword) ||
        session.user_name?.toLowerCase().includes(keyword) ||
        session.user_email?.toLowerCase().includes(keyword)
      )
    })
  }, [search, sessions])

  const totalCompleted = sessions.filter(
    (session) => normalizeStatus(session.status) === "completed"
  ).length

  const totalRunning = sessions.filter(
    (session) => normalizeStatus(session.status) === "running"
  ).length

  const totalDuration = sessions.reduce((total, session) => {
    return total + toNumber(session.duration || session.focus_time)
  }, 0)

  const averageFocusTime =
    sessions.length > 0
      ? Math.round(
          sessions.reduce((total, session) => {
            return total + toNumber(session.focus_time || session.duration)
          }, 0) / sessions.length
        )
      : 0

  const handleDeleteSession = async (session: AdminStudySession) => {
    const sessionTitle = getSessionTitle(session)

    const confirmed = window.confirm(
      `Yakin ingin menghapus sesi belajar "${sessionTitle}"?\n\nData sesi belajar ini akan dihapus dari master data.`
    )

    if (!confirmed) return

    try {
      setActionLoading(session.id)

      await deleteAdminStudySession(session.id)

      setSessions((current) =>
        current.filter((item) => item.id !== session.id)
      )

      showNotification("success", "Data sesi belajar berhasil dihapus.")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-center backdrop-blur">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-300" />
          <p className="mt-3 text-sm font-semibold text-slate-200">
            Memuat master data sesi belajar...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-200">
              <Timer className="h-4 w-4" />
              Master Data Sesi Belajar
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Kelola Sesi Belajar StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Admin dapat melihat seluruh sesi fokus belajar dari semua
              pengguna, memantau durasi, waktu fokus, status sesi, dan
              menghapus data yang tidak diperlukan.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchSessions}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </section>

      {notification && (
        <div
          className={`rounded-3xl border px-5 py-4 text-sm ${
            notification.type === "success"
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-400/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          <p className="font-semibold">
            {notification.type === "success" ? "Berhasil" : "Gagal"}
          </p>
          <p className="mt-1">{notification.message}</p>
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Sesi</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {sessions.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
              <Timer className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Sesi Selesai</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalCompleted}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-200">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Sedang Berjalan</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalRunning}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-200">
              <PlayCircle className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Durasi</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {formatDuration(totalDuration)}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600/20 text-amber-200">
              <BarChart3 className="h-6 w-6" />
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Rata-rata fokus: {formatDuration(averageFocusTime)}
          </p>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Daftar Sesi Belajar
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Menampilkan seluruh sesi belajar dari semua pengguna.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari sesi, status, subject ID, user..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Menghapus sesi belajar dari admin akan menghapus data sesi tersebut
            dari akun pengguna terkait.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-[1200px] divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Sesi Belajar
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Subject ID
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Fokus
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Istirahat
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Durasi
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pemilik
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Dibuat
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-400">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {filteredSessions.length > 0 ? (
                  filteredSessions.map((session) => {
                    const StatusIcon = getStatusIcon(session.status)

                    return (
                      <tr
                        key={session.id}
                        className="transition hover:bg-white/5"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                              <Timer className="h-5 w-5" />
                            </div>

                            <div>
                              <p className="font-semibold text-white">
                                {getSessionTitle(session)}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                ID: {session.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200">
                            <BookOpen className="h-4 w-4 text-slate-400" />
                            {session.subject_id || "-"}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                            <Clock className="h-4 w-4 text-indigo-300" />
                            {formatDuration(session.focus_time)}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          {formatDuration(session.break_time)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-white">
                          {formatDuration(session.duration || session.focus_time)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${getStatusClass(
                              session.status
                            )}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {getStatusLabel(session.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-slate-200">
                              <User className="h-4 w-4" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-white">
                                {session.user_name || "-"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {session.user_email || "-"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                          <div className="inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            {formatDateTime(session.created_at)}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            disabled={actionLoading === session.id}
                            onClick={() => handleDeleteSession(session)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {actionLoading === session.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                            Hapus
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-10 text-center text-sm text-slate-400"
                    >
                      Tidak ada data sesi belajar yang cocok.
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