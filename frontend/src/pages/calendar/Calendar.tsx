import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react"
import {
  createAgenda,
  deleteAgenda,
  getAgendas,
  updateAgenda,
  type Agenda,
} from "src/api/agenda"

type ScheduleFilter = "all" | "today" | "tomorrow" | "week"

type AgendaItem = Agenda & {
  id: number
  title: string
  date: string
  start_time: string
  end_time: string
  description?: string | null
  category?: string | null
  is_completed?: boolean | number
}

type ScheduleForm = {
  title: string
  date: string
  startTime: string
  endTime: string
  description: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const getTodayDate = () => {
  const now = new Date()
  const timezoneOffset = now.getTimezoneOffset() * 60000

  return new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 10)
}

const addDays = (date: string, days: number) => {
  const parsedDate = new Date(`${date}T00:00:00`)
  parsedDate.setDate(parsedDate.getDate() + days)

  const timezoneOffset = parsedDate.getTimezoneOffset() * 60000

  return new Date(parsedDate.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 10)
}

const formatDateOnly = (date: string) => {
  if (!date) return ""

  if (!date.includes("T")) {
    return date.split(" ")[0]
  }

  const parsedDate = new Date(date)
  const timezoneOffset = parsedDate.getTimezoneOffset() * 60000

  return new Date(parsedDate.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 10)
}

const formatDisplayDate = (date: string) => {
  if (!date) return "Tanpa tanggal"

  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(`${formatDateOnly(date)}T00:00:00`))
  } catch {
    return formatDateOnly(date)
  }
}

const formatTime = (time?: string | null) => {
  if (!time) return "--:--"

  return time.slice(0, 5)
}

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]

    if (Array.isArray(firstError)) {
      return firstError[0]
    }
  }

  return "Terjadi kesalahan. Pastikan backend berjalan dan coba lagi."
}

export default function Calendar() {
  const today = getTodayDate()
  const tomorrow = addDays(today, 1)
  const nextSevenDays = addDays(today, 7)

  const [agendas, setAgendas] = useState<AgendaItem[]>([])
  const [filter, setFilter] = useState<ScheduleFilter>("all")
  const [form, setForm] = useState<ScheduleForm>({
    title: "",
    date: today,
    startTime: "",
    endTime: "",
    description: "",
  })

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const normalizeAgendas = (payload: any): AgendaItem[] => {
    const data = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []

    return data.map((agenda: any) => ({
      id: agenda.id,
      title: agenda.title,
      date: formatDateOnly(agenda.date),
      start_time: agenda.start_time || "",
      end_time: agenda.end_time || "",
      description: agenda.description || "",
      category: agenda.category || "harian",
      is_completed: Boolean(agenda.is_completed),
    }))
  }

  const loadAgendas = async () => {
    try {
      setLoading(true)

      const res = await getAgendas()

      setAgendas(normalizeAgendas(res))
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAgendas()
  }, [])

  const upcomingSchedules = useMemo(() => {
    return agendas
      .filter((agenda) => formatDateOnly(agenda.date) >= today)
      .sort((a, b) => {
        const dateCompare = formatDateOnly(a.date).localeCompare(
          formatDateOnly(b.date)
        )

        if (dateCompare !== 0) return dateCompare

        return (a.start_time || "").localeCompare(b.start_time || "")
      })
  }, [agendas, today])

  const todaySchedules = useMemo(() => {
    return agendas
      .filter((agenda) => formatDateOnly(agenda.date) === today)
      .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""))
  }, [agendas, today])

  const filteredSchedules = useMemo(() => {
    if (filter === "today") {
      return upcomingSchedules.filter(
        (agenda) => formatDateOnly(agenda.date) === today
      )
    }

    if (filter === "tomorrow") {
      return upcomingSchedules.filter(
        (agenda) => formatDateOnly(agenda.date) === tomorrow
      )
    }

    if (filter === "week") {
      return upcomingSchedules.filter((agenda) => {
        const date = formatDateOnly(agenda.date)

        return date >= today && date <= nextSevenDays
      })
    }

    return upcomingSchedules
  }, [filter, upcomingSchedules, today, tomorrow, nextSevenDays])

  const completedToday = todaySchedules.filter((agenda) =>
    Boolean(agenda.is_completed)
  ).length

  const activeToday = todaySchedules.length - completedToday

  const weekSchedules = upcomingSchedules.filter((agenda) => {
    const date = formatDateOnly(agenda.date)

    return date >= today && date <= nextSevenDays
  })

  const nextSchedule = upcomingSchedules.find(
    (agenda) => !agenda.is_completed
  )

  const resetForm = () => {
    setForm({
      title: "",
      date: today,
      startTime: "",
      endTime: "",
      description: "",
    })
  }

  const handleCreateSchedule = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedTitle = form.title.trim()
    const cleanedDescription = form.description.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul kegiatan wajib diisi")
      return
    }

    if (!form.date) {
      showNotification("error", "Tanggal wajib diisi")
      return
    }

    if (!form.startTime || !form.endTime) {
      showNotification("error", "Jam mulai dan jam selesai wajib diisi")
      return
    }

    if (form.endTime <= form.startTime) {
      showNotification("error", "Jam selesai harus lebih besar dari jam mulai")
      return
    }

    try {
      setSubmitting(true)

      await createAgenda({
        title: cleanedTitle,
        date: form.date,
        start_time: form.startTime,
        end_time: form.endTime,
        description: cleanedDescription || null,
        category: "harian",
        is_completed: false,
      })

      resetForm()
      await loadAgendas()
      showNotification("success", "Jadwal harian berhasil ditambahkan")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleComplete = async (agenda: AgendaItem) => {
    const nextStatus = !agenda.is_completed

    setAgendas((current) =>
      current.map((item) =>
        item.id === agenda.id ? { ...item, is_completed: nextStatus } : item
      )
    )

    try {
      await updateAgenda(agenda.id, {
        title: agenda.title,
        date: agenda.date,
        start_time: agenda.start_time,
        end_time: agenda.end_time,
        description: agenda.description || null,
        category: agenda.category || "harian",
        is_completed: nextStatus,
      })
    } catch (error) {
      console.error(error)

      setAgendas((current) =>
        current.map((item) =>
          item.id === agenda.id
            ? { ...item, is_completed: agenda.is_completed }
            : item
        )
      )

      showNotification("error", getErrorMessage(error))
    }
  }

  const handleDeleteSchedule = async (agenda: AgendaItem) => {
    const confirmDelete = window.confirm(
      `Hapus jadwal "${agenda.title}" dari daftar harian?`
    )

    if (!confirmDelete) return

    try {
      setSubmitting(true)

      await deleteAgenda(agenda.id)

      setAgendas((current) => current.filter((item) => item.id !== agenda.id))
      showNotification("success", "Jadwal berhasil dihapus")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const filterButtons = [
    {
      key: "all" as ScheduleFilter,
      label: "Semua",
      description: "Semua jadwal mendatang",
    },
    {
      key: "today" as ScheduleFilter,
      label: "Hari Ini",
      description: "Jadwal tanggal sekarang",
    },
    {
      key: "tomorrow" as ScheduleFilter,
      label: "Besok",
      description: "Jadwal untuk besok",
    },
    {
      key: "week" as ScheduleFilter,
      label: "7 Hari",
      description: "Jadwal sepekan",
    },
  ]

  return (
    <div className="calendar-page space-y-6">
      <style>
        {`
          body.studyflow-dark .calendar-hero,
          body.studyflow-dark .calendar-card,
          body.studyflow-dark .calendar-soft-card,
          body.studyflow-dark .calendar-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .calendar-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .calendar-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .calendar-title,
          body.studyflow-dark .calendar-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .calendar-muted,
          body.studyflow-dark .calendar-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .calendar-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .calendar-completed-item {
            background: rgba(6, 78, 59, 0.28) !important;
            border-color: rgba(16, 185, 129, 0.28) !important;
          }

          body.studyflow-dark .calendar-next-card {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #172554 100%) !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .calendar-next-card * {
            color: #f8fafc !important;
          }

          body.studyflow-dark .calendar-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .calendar-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .calendar-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .calendar-icon-soft-amber {
            background-color: rgba(245, 158, 11, 0.16) !important;
            color: #fde68a !important;
          }

          body.studyflow-dark .calendar-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .calendar-badge-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }
        `}
      </style>

      {notification && (
        <div className="fixed right-6 top-6 z-[9999]">
          <div
            className={`rounded-2xl border px-5 py-4 shadow-xl backdrop-blur ${
              notification.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <p className="text-sm font-semibold">
              {notification.type === "success" ? "Berhasil" : "Gagal"}
            </p>

            <p className="mt-1 max-w-sm text-sm">{notification.message}</p>
          </div>
        </div>
      )}

      <section className="calendar-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <CalendarDays className="h-4 w-4" />
              Scheduling Harian
            </div>

            <h1 className="calendar-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Atur jadwal harian tanpa perlu cek tanggal satu per satu.
            </h1>

            <p className="calendar-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Semua jadwal mendatang langsung ditampilkan agar kegiatan belajar,
              istirahat, dan rutinitas harian lebih mudah dipantau.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#form-jadwal"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Jadwal
              </a>

              <button
                type="button"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    date: today,
                  }))
                }
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Set Hari Ini
              </button>
            </div>
          </div>

          <div className="calendar-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="calendar-muted text-sm text-slate-500">
                  Jadwal mendatang
                </p>

                <h2 className="calendar-title mt-2 text-4xl font-bold text-slate-950">
                  {upcomingSchedules.length}
                </h2>
              </div>

              <div className="calendar-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <Clock3 className="h-6 w-6" />
              </div>
            </div>

            <p className="calendar-muted mt-4 text-sm leading-6 text-slate-600">
              {todaySchedules.length} jadwal hari ini, {activeToday} belum
              selesai.
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="calendar-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data jadwal harian...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="calendar-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-indigo-500 to-violet-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="calendar-muted text-sm text-slate-500">
                  Jadwal Hari Ini
                </p>

                <h2 className="calendar-title mt-2 text-3xl font-bold text-slate-950">
                  {todaySchedules.length}
                </h2>

                <p className="calendar-muted mt-2 text-sm text-slate-500">
                  total kegiatan
                </p>
              </div>

              <div className="calendar-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <CalendarDays className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="calendar-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-amber-500 to-orange-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="calendar-muted text-sm text-slate-500">
                  Belum Selesai
                </p>

                <h2 className="calendar-title mt-2 text-3xl font-bold text-slate-950">
                  {activeToday}
                </h2>

                <p className="calendar-muted mt-2 text-sm text-slate-500">
                  hari ini
                </p>
              </div>

              <div className="calendar-icon-soft-amber rounded-2xl bg-amber-50 p-3 text-amber-700">
                <Filter className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="calendar-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-emerald-500 to-teal-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="calendar-muted text-sm text-slate-500">
                  Selesai
                </p>

                <h2 className="calendar-title mt-2 text-3xl font-bold text-slate-950">
                  {completedToday}
                </h2>

                <p className="calendar-muted mt-2 text-sm text-slate-500">
                  hari ini
                </p>
              </div>

              <div className="calendar-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="calendar-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-blue-500 to-cyan-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="calendar-muted text-sm text-slate-500">
                  7 Hari ke Depan
                </p>

                <h2 className="calendar-title mt-2 text-3xl font-bold text-slate-950">
                  {weekSchedules.length}
                </h2>

                <p className="calendar-muted mt-2 text-sm text-slate-500">
                  kegiatan
                </p>
              </div>

              <div className="calendar-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
                <Clock3 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <Card className="calendar-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5">
                <div className="flex items-center gap-3">
                  <Filter className="h-5 w-5 text-indigo-600" />

                  <h2 className="calendar-title text-lg font-semibold text-slate-950">
                    Filter Jadwal
                  </h2>
                </div>

                <p className="calendar-muted mt-1 text-sm text-slate-500">
                  Default-nya semua jadwal mendatang langsung terlihat.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {filterButtons.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      filter === item.key
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50"
                    }`}
                  >
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p
                      className={`mt-1 text-xs ${
                        filter === item.key ? "text-indigo-100" : "text-slate-500"
                      }`}
                    >
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card
            id="form-jadwal"
            className="calendar-card border-slate-200 bg-white/90 shadow-sm"
          >
            <CardContent className="p-6">
              <div className="mb-5">
                <div className="flex items-center gap-3">
                  <Plus className="h-5 w-5 text-indigo-600" />

                  <h2 className="calendar-title text-lg font-semibold text-slate-950">
                    Tambah Jadwal
                  </h2>
                </div>

                <p className="calendar-muted mt-1 text-sm text-slate-500">
                  Masukkan kegiatan harian yang ingin kamu atur.
                </p>
              </div>

              <form onSubmit={handleCreateSchedule} className="space-y-4">
                <div className="grid gap-2">
                  <label className="calendar-title text-sm font-semibold text-slate-700">
                    Judul Kegiatan
                  </label>

                  <input
                    value={form.title}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                    placeholder="Contoh: Belajar Basis Data"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  />
                </div>

                <div className="grid gap-2">
                  <label className="calendar-title text-sm font-semibold text-slate-700">
                    Tanggal
                  </label>

                  <input
                    type="date"
                    value={form.date}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        date: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  />

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          date: today,
                        }))
                      }
                      className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Hari Ini
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          date: tomorrow,
                        }))
                      }
                      className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Besok
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <label className="calendar-title text-sm font-semibold text-slate-700">
                      Jam Mulai
                    </label>

                    <input
                      type="time"
                      value={form.startTime}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          startTime: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>

                  <div className="grid gap-2">
                    <label className="calendar-title text-sm font-semibold text-slate-700">
                      Jam Selesai
                    </label>

                    <input
                      type="time"
                      value={form.endTime}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          endTime: event.target.value,
                        }))
                      }
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="calendar-title text-sm font-semibold text-slate-700">
                    Deskripsi
                  </label>

                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Contoh: Review materi, buat rangkuman, lalu latihan soal."
                    rows={4}
                    className="resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}

                    Tambah Jadwal
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="calendar-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-5 w-5 text-indigo-600" />

                    <h2 className="calendar-title text-lg font-semibold text-slate-950">
                      Semua Jadwal Mendatang
                    </h2>
                  </div>

                  <p className="calendar-muted mt-1 text-sm text-slate-500">
                    Menampilkan jadwal sesuai filter yang dipilih.
                  </p>
                </div>

                <Badge className="calendar-badge-indigo bg-indigo-50 text-indigo-700">
                  {filteredSchedules.length} kegiatan
                </Badge>
              </div>

              {nextSchedule && (
                <div className="calendar-next-card mb-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-700">
                    Fokus Berikutnya
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-slate-950">
                    {nextSchedule.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600">
                    {formatDisplayDate(nextSchedule.date)} pukul{" "}
                    {formatTime(nextSchedule.start_time)} sampai{" "}
                    {formatTime(nextSchedule.end_time)}.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {filteredSchedules.length ? (
                  filteredSchedules.map((agenda) => (
                    <div
                      key={agenda.id}
                      className={`rounded-3xl border p-4 transition ${
                        agenda.is_completed
                          ? "calendar-completed-item border-emerald-200 bg-emerald-50/70"
                          : "calendar-list-item border-slate-200 bg-slate-50/80 hover:border-indigo-200 hover:bg-indigo-50/60"
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <button
                            type="button"
                            aria-label={agenda.is_completed ? "Tandai belum selesai" : "Tandai selesai"}
                            onClick={() => handleToggleComplete(agenda)}
                            className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition ${
                              agenda.is_completed
                                ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                                : "border-slate-200 bg-white text-slate-400 hover:text-emerald-600"
                            }`}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </button>

                          <div className="min-w-0">
                            <h3
                              className={`truncate text-base font-bold ${
                                agenda.is_completed
                                  ? "calendar-list-muted text-slate-400 line-through"
                                  : "calendar-list-title text-slate-950"
                              }`}
                            >
                              {agenda.title}
                            </h3>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <Badge className="bg-white text-slate-700 ring-1 ring-slate-200">
                                <CalendarDays className="mr-1 h-3.5 w-3.5" />
                                {formatDisplayDate(agenda.date)}
                              </Badge>

                              <Badge className="bg-white text-slate-700 ring-1 ring-slate-200">
                                <Clock3 className="mr-1 h-3.5 w-3.5" />
                                {formatTime(agenda.start_time)} -{" "}
                                {formatTime(agenda.end_time)}
                              </Badge>

                              <Badge className="calendar-badge-blue bg-blue-50 text-blue-700">
                                harian
                              </Badge>
                            </div>

                            {agenda.description && (
                              <p className="calendar-list-muted mt-3 text-sm leading-6 text-slate-500">
                                {agenda.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteSchedule(agenda)}
                          disabled={submitting}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="calendar-soft-card rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <CalendarDays className="mx-auto h-10 w-10 text-slate-400" />

                    <p className="calendar-title mt-4 text-sm font-semibold text-slate-700">
                      Belum ada jadwal
                    </p>

                    <p className="calendar-muted mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                      Tambahkan jadwal harian agar kegiatanmu lebih tertata dan
                      tidak perlu mengecek tanggal satu per satu.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <section className="rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-indigo-200" />

              <h2 className="text-lg font-semibold">Rencana berikutnya</h2>
            </div>

            <p className="mt-3 text-sm leading-7 text-slate-300">
              Gunakan halaman ini untuk menyusun agenda belajar, istirahat,
              deadline kecil, dan rutinitas harian agar aktivitas akademik tetap
              konsisten.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 px-5 py-4">
                <p className="text-2xl font-bold">{activeToday}</p>
                <p className="text-sm text-slate-300">jadwal aktif hari ini</p>
              </div>

              <div className="rounded-2xl bg-white/10 px-5 py-4">
                <p className="text-2xl font-bold">{weekSchedules.length}</p>
                <p className="text-sm text-slate-300">jadwal dalam 7 hari</p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  )
}