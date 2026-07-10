import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  User,
  XCircle,
} from "lucide-react"
import { deleteAdminAgenda, getAdminAgendas } from "src/api/admin"

type AdminAgenda = {
  id: number
  user_id?: number
  user_name?: string | null
  user_email?: string | null
  title?: string | null
  name?: string | null
  description?: string | null
  detail?: string | null
  category?: string | null
  date?: string | null
  agenda_date?: string | null
  tanggal?: string | null
  start_time?: string | null
  end_time?: string | null
  time?: string | null
  is_completed?: boolean | number | null
  completed?: boolean | number | null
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

const formatDate = (value?: string | null) => {
  if (!value) return "-"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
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

const formatTime = (value?: string | null) => {
  if (!value) return "-"

  if (/^\d{2}:\d{2}/.test(value)) {
    return value.slice(0, 5)
  }

  return value
}

const getAgendaTitle = (agenda: AdminAgenda) => {
  return agenda.title || agenda.name || "Tanpa judul jadwal"
}

const getAgendaDescription = (agenda: AdminAgenda) => {
  return agenda.description || agenda.detail || "Tidak ada deskripsi."
}

const getAgendaCategory = (agenda: AdminAgenda) => {
  return agenda.category || "Umum"
}

const getAgendaDate = (agenda: AdminAgenda) => {
  return agenda.date || agenda.agenda_date || agenda.tanggal || null
}

const getAgendaTimeRange = (agenda: AdminAgenda) => {
  if (agenda.start_time || agenda.end_time) {
    return `${formatTime(agenda.start_time)} - ${formatTime(agenda.end_time)}`
  }

  return agenda.time || "-"
}

const isAgendaCompleted = (agenda: AdminAgenda) => {
  const status = String(agenda.status || "").toLowerCase()

  return (
    agenda.is_completed === true ||
    agenda.is_completed === 1 ||
    agenda.completed === true ||
    agenda.completed === 1 ||
    ["done", "completed", "selesai"].includes(status)
  )
}

const truncateText = (value: string, maxLength = 110) => {
  if (value.length <= maxLength) return value

  return `${value.slice(0, maxLength)}...`
}

export default function AdminAgendas() {
  const [agendas, setAgendas] = useState<AdminAgenda[]>([])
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

  const fetchAgendas = async () => {
    try {
      setLoading(true)

      const response = await getAdminAgendas()
      const data = response.data?.data || []

      setAgendas(data)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAgendas()
  }, [])

  const filteredAgendas = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return agendas

    return agendas.filter((agenda) => {
      return (
        getAgendaTitle(agenda).toLowerCase().includes(keyword) ||
        getAgendaDescription(agenda).toLowerCase().includes(keyword) ||
        getAgendaCategory(agenda).toLowerCase().includes(keyword) ||
        getAgendaTimeRange(agenda).toLowerCase().includes(keyword) ||
        agenda.user_name?.toLowerCase().includes(keyword) ||
        agenda.user_email?.toLowerCase().includes(keyword)
      )
    })
  }, [search, agendas])

  const totalCompleted = agendas.filter((agenda) =>
    isAgendaCompleted(agenda)
  ).length

  const totalNotCompleted = agendas.length - totalCompleted

  const totalCategories = new Set(
    agendas.map((agenda) => getAgendaCategory(agenda))
  ).size

  const handleDeleteAgenda = async (agenda: AdminAgenda) => {
    const agendaTitle = getAgendaTitle(agenda)

    const confirmed = window.confirm(
      `Yakin ingin menghapus jadwal "${agendaTitle}"?\n\nData jadwal harian ini akan dihapus dari master data.`
    )

    if (!confirmed) return

    try {
      setActionLoading(agenda.id)

      await deleteAdminAgenda(agenda.id)

      setAgendas((current) => current.filter((item) => item.id !== agenda.id))

      showNotification("success", "Data jadwal harian berhasil dihapus.")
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
            Memuat master data jadwal harian...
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
              <CalendarDays className="h-4 w-4" />
              Master Data Jadwal Harian
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Kelola Jadwal Harian StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Admin dapat melihat seluruh jadwal harian dari semua pengguna,
              memantau tanggal, waktu, kategori, status, dan menghapus data
              yang tidak diperlukan.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchAgendas}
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
              <p className="text-sm text-slate-400">Total Jadwal</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {agendas.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
              <CalendarDays className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Selesai</p>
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
              <p className="text-sm text-slate-400">Belum Selesai</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalNotCompleted}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600/20 text-rose-200">
              <XCircle className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Kategori</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalCategories}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-200">
              <Tag className="h-6 w-6" />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Daftar Jadwal Harian
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Menampilkan seluruh jadwal harian dari semua pengguna.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, kategori, waktu, user..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Menghapus jadwal dari admin akan menghapus data jadwal tersebut dari
            akun pengguna terkait.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-[1150px] divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Jadwal
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Kategori
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Tanggal
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Waktu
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
                {filteredAgendas.length > 0 ? (
                  filteredAgendas.map((agenda) => {
                    const completed = isAgendaCompleted(agenda)

                    return (
                      <tr
                        key={agenda.id}
                        className="transition hover:bg-white/5"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                              <CalendarDays className="h-5 w-5" />
                            </div>

                            <div>
                              <p className="font-semibold text-white">
                                {getAgendaTitle(agenda)}
                              </p>
                              <p className="mt-1 max-w-xs text-xs text-slate-400">
                                {truncateText(getAgendaDescription(agenda), 70)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-200">
                            <Tag className="h-3.5 w-3.5" />
                            {getAgendaCategory(agenda)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                          {formatDate(getAgendaDate(agenda))}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200">
                            <Clock className="h-4 w-4 text-slate-400" />
                            {getAgendaTimeRange(agenda)}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
                              completed
                                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                                : "border-slate-400/30 bg-slate-500/10 text-slate-200"
                            }`}
                          >
                            {completed ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {completed ? "Selesai" : "Belum selesai"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-slate-200">
                              <User className="h-4 w-4" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-white">
                                {agenda.user_name || "-"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {agenda.user_email || "-"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                          {formatDateTime(agenda.created_at)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            disabled={actionLoading === agenda.id}
                            onClick={() => handleDeleteAgenda(agenda)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {actionLoading === agenda.id ? (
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
                      colSpan={8}
                      className="px-5 py-10 text-center text-sm text-slate-400"
                    >
                      Tidak ada data jadwal harian yang cocok.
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