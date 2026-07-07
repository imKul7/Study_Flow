import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  Clock3,
  FileText,
  Loader2,
  RefreshCcw,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react"
import { getNotes, getSubjects, getTasks } from "src/api/auth"
import { getAgendas } from "src/api/agenda"
import api from "src/api/axios"

type TaskPriority = "Tinggi" | "Sedang" | "Rendah"

type Subject = {
  id: number
  name: string
}

type Task = {
  id: number
  title: string
  priority: TaskPriority
  dueDate: string
  completed: boolean
}

type Note = {
  id: number
  title: string
  content: string
}

type AgendaItem = {
  id: number
  title: string
  date: string
  start_time?: string | null
  end_time?: string | null
  description?: string | null
  category?: string | null
  is_completed?: boolean | number
}

type StudySession = {
  id: number
  title: string
  duration: number
  status?: string
  created_at?: string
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

const formatDateOnly = (date?: string | null) => {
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

const formatTime = (time?: string | null) => {
  if (!time) return "--:--"

  return time.slice(0, 5)
}

const mapPriorityFromApi = (priority?: string): TaskPriority => {
  if (priority === "high" || priority === "Tinggi") return "Tinggi"
  if (priority === "low" || priority === "Rendah") return "Rendah"

  return "Sedang"
}

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) return error.response.data.message

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]

    if (Array.isArray(firstError)) return firstError[0]
  }

  return "Terjadi kesalahan. Pastikan backend berjalan dan coba lagi."
}

export default function Analytics() {
  const navigate = useNavigate()
  const today = getTodayDate()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [agendas, setAgendas] = useState<AgendaItem[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState("")
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const loadAnalytics = async () => {
    try {
      setLoading(true)

      const [subjectsRes, tasksRes, notesRes, agendasRes, sessionsRes] =
        await Promise.all([
          getSubjects(),
          getTasks(),
          getNotes(),
          getAgendas(),
          api.get("/study-sessions"),
        ])

      setSubjects(
        (subjectsRes.data || []).map((subject: any) => ({
          id: subject.id,
          name: subject.name,
        }))
      )

      setTasks(
        (tasksRes.data || []).map((task: any) => ({
          id: task.id,
          title: task.title,
          priority: mapPriorityFromApi(task.priority),
          dueDate: task.deadline ? formatDateOnly(task.deadline) : "",
          completed: task.status === "done" || task.completed === true,
        }))
      )

      setNotes(
        (notesRes.data || []).map((note: any) => ({
          id: note.id,
          title: note.title,
          content: note.content || "",
        }))
      )

      const agendaPayload = Array.isArray(agendasRes.data)
        ? agendasRes.data
        : Array.isArray(agendasRes.data?.data)
          ? agendasRes.data.data
          : []

      setAgendas(
        agendaPayload.map((agenda: any) => ({
          id: agenda.id,
          title: agenda.title,
          date: formatDateOnly(agenda.date),
          start_time: agenda.start_time || "",
          end_time: agenda.end_time || "",
          description: agenda.description || "",
          category: agenda.category || "harian",
          is_completed: Boolean(agenda.is_completed),
        }))
      )

      const sessionPayload = Array.isArray(sessionsRes.data)
        ? sessionsRes.data
        : Array.isArray(sessionsRes.data?.data)
          ? sessionsRes.data.data
          : []

      setSessions(
        sessionPayload.map((session: any) => ({
          id: session.id,
          title: session.title || "Sesi fokus",
          duration: Number(session.duration || session.focus_duration || 0),
          status: session.status || "completed",
          created_at: session.created_at,
        }))
      )

      setLastUpdated(
        new Intl.DateTimeFormat("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date())
      )

      showNotification("success", "Data analitik berhasil diperbarui")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  const completedTasks = tasks.filter((task) => task.completed).length
  const activeTasks = tasks.length - completedTasks

  const taskProgress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const todayTasks = tasks.filter(
    (task) => task.dueDate === today && !task.completed
  )

  const overdueTasks = tasks.filter((task) => {
    if (!task.dueDate || task.completed) return false

    return task.dueDate < today
  })

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "Tinggi" && !task.completed
  )

  const todaySchedules = useMemo(() => {
    return agendas
      .filter((agenda) => formatDateOnly(agenda.date) === today)
      .sort((a, b) => {
        return (a.start_time || "").localeCompare(b.start_time || "")
      })
  }, [agendas, today])

  const completedSchedules = todaySchedules.filter((agenda) =>
    Boolean(agenda.is_completed)
  ).length

  const activeSchedules = todaySchedules.length - completedSchedules

  const scheduleProgress = todaySchedules.length
    ? Math.round((completedSchedules / todaySchedules.length) * 100)
    : 0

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

  const nextSchedule = upcomingSchedules.find(
    (agenda) => !Boolean(agenda.is_completed)
  )

  const totalFocusMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  )

  const averageFocus = sessions.length
    ? Math.round(totalFocusMinutes / sessions.length)
    : 0

  const focusHours = (totalFocusMinutes / 60).toFixed(1)

  const productivityScore = Math.round(
    (taskProgress * 0.45) +
      (scheduleProgress * 0.25) +
      (subjects.length ? 15 : 0) +
      (notes.length ? 15 : 0)
  )

  const productivityLabel =
    productivityScore >= 80
      ? "Sangat baik"
      : productivityScore >= 60
        ? "Stabil"
        : productivityScore >= 35
          ? "Perlu ditingkatkan"
          : "Mulai dibangun"

  const summaryItems = [
    `Kamu sudah menyelesaikan ${completedTasks} dari ${tasks.length} tugas.`,
    `Total waktu fokus tersimpan adalah ${totalFocusMinutes} menit dari ${sessions.length} sesi belajar.`,
    `Rata-rata durasi fokus kamu adalah ${averageFocus} menit per sesi.`,
    `Catatan aktif yang sudah kamu simpan: ${notes.length} catatan.`,
    `Mata kuliah aktif yang sudah kamu tambahkan: ${subjects.length} mata kuliah.`,
  ]

  const stats = [
    {
      label: "Jam Belajar",
      value: `${focusHours} jam`,
      detail: `${totalFocusMinutes} menit fokus tersimpan`,
      icon: Activity,
      style: "from-indigo-500 to-violet-500",
      soft: "analytics-icon-soft-indigo bg-indigo-50 text-indigo-700",
    },
    {
      label: "Tugas Selesai",
      value: completedTasks,
      detail: `${taskProgress}% penyelesaian`,
      icon: TrendingUp,
      style: "from-emerald-500 to-teal-500",
      soft: "analytics-icon-soft-emerald bg-emerald-50 text-emerald-700",
    },
    {
      label: "Rata-rata Fokus",
      value: `${averageFocus} min`,
      detail: `${sessions.length} sesi selesai`,
      icon: Clock3,
      style: "from-amber-500 to-orange-500",
      soft: "analytics-icon-soft-amber bg-amber-50 text-amber-700",
    },
    {
      label: "Catatan Aktif",
      value: notes.length,
      detail: "materi tersimpan aktif",
      icon: FileText,
      style: "from-blue-500 to-cyan-500",
      soft: "analytics-icon-soft-blue bg-blue-50 text-blue-700",
    },
  ]

  return (
    <div className="analytics-page space-y-6">
      <style>
        {`
          body.studyflow-dark .analytics-hero,
          body.studyflow-dark .analytics-card,
          body.studyflow-dark .analytics-soft-card,
          body.studyflow-dark .analytics-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .analytics-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .analytics-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .analytics-title,
          body.studyflow-dark .analytics-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .analytics-muted,
          body.studyflow-dark .analytics-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .analytics-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .analytics-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .analytics-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .analytics-icon-soft-amber {
            background-color: rgba(245, 158, 11, 0.16) !important;
            color: #fde68a !important;
          }

          body.studyflow-dark .analytics-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .analytics-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .analytics-badge-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .analytics-badge-rose {
            background-color: rgba(244, 63, 94, 0.16) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .analytics-next-card {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #172554 100%) !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .analytics-next-card * {
            color: #f8fafc !important;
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

      <section className="analytics-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <BarChart3 className="h-4 w-4" />
              Analitik Belajar
            </div>

            <h1 className="analytics-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Lihat performa belajarmu dalam satu tampilan.
            </h1>

            <p className="analytics-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Pantau tugas, sesi fokus, catatan, mata kuliah, dan jadwal harian
              agar kamu tahu bagian mana yang perlu diprioritaskan.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={loadAnalytics}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCcw className="h-4 w-4" />
                )}

                Refresh Data
              </button>

              <button
                type="button"
                onClick={() => navigate("/tasks")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Lihat Tugas
              </button>
            </div>
          </div>

          <div className="analytics-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="analytics-muted text-sm text-slate-500">
                  Skor produktivitas
                </p>

                <h2 className="analytics-title mt-2 text-4xl font-bold text-slate-950">
                  {productivityScore}
                </h2>
              </div>

              <div className="analytics-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <Sparkles className="h-6 w-6" />
              </div>
            </div>

            <p className="analytics-muted mt-4 text-sm leading-6 text-slate-600">
              Status: <span className="font-semibold">{productivityLabel}</span>
              {lastUpdated ? ` • Diperbarui ${lastUpdated}` : ""}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="analytics-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data analitik...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon

          return (
            <Card
              key={item.label}
              className="analytics-card group overflow-hidden border-slate-200 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
            >
              <CardContent className="relative p-5">
                <div
                  className={`absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br ${item.style} opacity-10 transition group-hover:opacity-20`}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="analytics-muted text-sm text-slate-500">
                      {item.label}
                    </p>

                    <h2 className="analytics-title mt-2 text-3xl font-bold text-slate-950">
                      {item.value}
                    </h2>

                    <p className="analytics-muted mt-2 text-sm text-slate-500">
                      {item.detail}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-3 ${item.soft}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="analytics-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-indigo-600" />

                  <h2 className="analytics-title text-lg font-semibold text-slate-950">
                    Ringkasan Kinerja Minggu Ini
                  </h2>
                </div>

                <p className="analytics-muted mt-1 text-sm text-slate-500">
                  Ringkasan otomatis berdasarkan data tugas, fokus, catatan,
                  mata kuliah, dan jadwal harian.
                </p>
              </div>

              <Badge className="analytics-badge-indigo bg-indigo-50 text-indigo-700">
                {productivityLabel}
              </Badge>
            </div>

            <div className="space-y-4">
              {summaryItems.map((item) => (
                <div
                  key={item}
                  className="analytics-list-item rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
                >
                  <p className="analytics-list-muted text-sm leading-6 text-slate-600">
                    • {item}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="analytics-soft-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="analytics-muted text-sm text-slate-500">
                  Tugas Pending
                </p>

                <p className="analytics-title mt-2 text-3xl font-bold text-slate-950">
                  {activeTasks}
                </p>
              </div>

              <div className="analytics-soft-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="analytics-muted text-sm text-slate-500">
                  Prioritas Tinggi
                </p>

                <p className="mt-2 text-3xl font-bold text-rose-600">
                  {highPriorityTasks.length}
                </p>
              </div>

              <div className="analytics-soft-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="analytics-muted text-sm text-slate-500">
                  Terlambat
                </p>

                <p className="mt-2 text-3xl font-bold text-amber-600">
                  {overdueTasks.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="analytics-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-emerald-600" />

                  <h2 className="analytics-title text-lg font-semibold text-slate-950">
                    Progress Tugas
                  </h2>
                </div>

                <Badge className="analytics-badge-emerald bg-emerald-50 text-emerald-700">
                  {taskProgress}%
                </Badge>
              </div>

              <Progress value={taskProgress} className="h-3" />

              <p className="analytics-muted mt-4 text-sm text-slate-500">
                {completedTasks} selesai, {activeTasks} belum selesai.
              </p>
            </CardContent>
          </Card>

          <Card className="analytics-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-5 w-5 text-blue-600" />

                  <h2 className="analytics-title text-lg font-semibold text-slate-950">
                    Jadwal Hari Ini
                  </h2>
                </div>

                <Badge className="analytics-badge-indigo bg-indigo-50 text-indigo-700">
                  {activeSchedules} aktif
                </Badge>
              </div>

              <Progress value={scheduleProgress} className="h-3" />

              <p className="analytics-muted mt-4 text-sm text-slate-500">
                {completedSchedules} selesai, {activeSchedules} masih aktif
                hari ini.
              </p>

              {nextSchedule && (
                <div className="analytics-next-card mt-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-700">
                    Agenda berikutnya
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-slate-950">
                    {nextSchedule.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    {formatTime(nextSchedule.start_time)} -{" "}
                    {formatTime(nextSchedule.end_time)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="analytics-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-indigo-600" />

                  <h2 className="analytics-title text-lg font-semibold text-slate-950">
                    Mata Kuliah Aktif
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/subjects")}
                  className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Buka
                </button>
              </div>

              <div className="analytics-soft-card rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="analytics-muted text-sm text-slate-500">
                  Total mata kuliah
                </p>

                <p className="analytics-title mt-2 text-3xl font-bold text-slate-950">
                  {subjects.length}
                </p>

                <p className="analytics-muted mt-2 text-sm leading-6 text-slate-500">
                  Data ini hanya menampilkan mata kuliah yang sudah ditambahkan,
                  bukan progress belajar.
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {subjects.slice(0, 4).map((subject) => (
                  <div
                    key={subject.id}
                    className="analytics-list-item rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="analytics-list-title truncate text-sm font-semibold text-slate-950">
                        {subject.name}
                      </p>

                      <Badge className="analytics-badge-indigo bg-indigo-50 text-indigo-700">
                        Aktif
                      </Badge>
                    </div>
                  </div>
                ))}

                {!subjects.length && (
                  <div className="analytics-soft-card rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
                    Belum ada mata kuliah.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-200">
              <Zap className="h-4 w-4" />
              Rekomendasi belajar
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              Fokuskan perhatian pada tugas aktif, cek agenda harian, simpan
              catatan ringkas setelah belajar, dan gunakan timer fokus agar
              ritme belajar lebih stabil.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 px-5 py-4">
              <p className="text-2xl font-bold">{todayTasks.length}</p>
              <p className="text-sm text-slate-300">deadline hari ini</p>
            </div>

            <div className="rounded-2xl bg-white/10 px-5 py-4">
              <p className="text-2xl font-bold">{activeSchedules}</p>
              <p className="text-sm text-slate-300">agenda aktif</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}