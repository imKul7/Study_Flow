import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  AlarmClock,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  NotebookPen,
  Plus,
  Target,
  TrendingUp,
} from "lucide-react"
import { getNotes, getSubjects, getTasks, updateTask } from "src/api/auth"
import { getAgendas, updateAgenda, type Agenda } from "src/api/agenda"
import { useUser } from "src/context/UserContext"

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

const priorityStyles: Record<TaskPriority, string> = {
  Tinggi: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  Sedang: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Rendah: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
}

const priorityCalendarColor: Record<TaskPriority, string> = {
  Tinggi: "#ef4444",
  Sedang: "#f59e0b",
  Rendah: "#10b981",
}

const getTodayDate = () => {
  const now = new Date()
  const timezoneOffset = now.getTimezoneOffset() * 60000

  return new Date(now.getTime() - timezoneOffset).toISOString().slice(0, 10)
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

const formatTime = (time?: string | null) => {
  if (!time) return "--:--"

  return time.slice(0, 5)
}

const formatDisplayDate = (date: string) => {
  if (!date) return "Tanpa tanggal"

  const cleanDate = formatDateOnly(date)

  return cleanDate.split("-").reverse().join("/")
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useUser()
  const today = getTodayDate()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [agendas, setAgendas] = useState<Agenda[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [subjectsRes, tasksRes, notesRes, agendasRes] =
          await Promise.all([
            getSubjects(),
            getTasks(),
            getNotes(),
            getAgendas(),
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
            priority:
              task.priority === "high"
                ? "Tinggi"
                : task.priority === "low"
                  ? "Rendah"
                  : "Sedang",
            dueDate: task.deadline ? formatDateOnly(task.deadline) : "",
            completed: task.status === "done",
          }))
        )

        setNotes(
          (notesRes.data || []).map((note: any) => ({
            id: note.id,
            title: note.title,
            content: note.content || "",
          }))
        )

        if (Array.isArray(agendasRes)) {
          setAgendas(agendasRes)
        } else if (Array.isArray(agendasRes?.data)) {
          setAgendas(agendasRes.data)
        } else {
          setAgendas([])
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const completedTasks = tasks.filter((task) => task.completed).length
  const activeTasks = tasks.length - completedTasks
  const firstName = user?.name?.split(" ")[0] || "Mahasiswa"

  const taskProgress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const dailySchedules = useMemo(() => {
    return agendas
      .filter((agenda) => formatDateOnly(agenda.date) === today)
      .sort((a, b) => {
        const timeA = a.start_time || ""
        const timeB = b.start_time || ""

        return timeA.localeCompare(timeB)
      })
  }, [agendas, today])

  const completedSchedules = dailySchedules.filter(
    (agenda) => agenda.is_completed
  ).length

  const activeSchedules = dailySchedules.length - completedSchedules

  const nextSchedule = dailySchedules.find((agenda) => !agenda.is_completed)

  const scheduleProgress = dailySchedules.length
    ? Math.round((completedSchedules / dailySchedules.length) * 100)
    : 0

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1

        return a.dueDate.localeCompare(b.dueDate)
      })
      .slice(0, 5)
  }, [tasks])

  const dueTodayTasks = useMemo(() => {
    return tasks.filter((task) => task.dueDate === today && !task.completed)
  }, [tasks, today])

  const overdueTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (!task.dueDate || task.completed) return false

      return task.dueDate < today
    })
  }, [tasks, today])

  const recentNotes = notes.slice(0, 3)

  const taskCalendarEvents = useMemo(() => {
    return tasks
      .filter((task) => task.dueDate)
      .map((task) => ({
        id: String(task.id),
        title: `${task.completed ? "✓ " : ""}${task.title}`,
        start: task.dueDate,
        allDay: true,
        backgroundColor: priorityCalendarColor[task.priority],
        borderColor: priorityCalendarColor[task.priority],
        extendedProps: {
          priority: task.priority,
          completed: task.completed,
        },
      }))
  }, [tasks])

  const productivityStatus = useMemo(() => {
    if (tasks.length === 0 && dailySchedules.length === 0) {
      return "Mulai susun rencana belajarmu hari ini."
    }

    if (taskProgress >= 80 && activeSchedules === 0) {
      return "Ritme belajarmu sangat baik hari ini."
    }

    if (overdueTasks.length > 0) {
      return "Ada tugas yang perlu segera kamu prioritaskan."
    }

    if (dueTodayTasks.length > 0) {
      return "Ada deadline hari ini yang perlu diperhatikan."
    }

    return "Tetap jaga fokus dan lanjutkan progres belajarmu."
  }, [
    tasks.length,
    dailySchedules.length,
    taskProgress,
    activeSchedules,
    overdueTasks.length,
    dueTodayTasks.length,
  ])

  const stats = [
    {
      label: "Mata Kuliah",
      value: subjects.length,
      detail: "aktif tersimpan",
      icon: BookOpen,
      style: "from-indigo-500 to-violet-500",
      soft: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Tugas",
      value: tasks.length,
      detail: `${completedTasks} selesai`,
      icon: Target,
      style: "from-violet-500 to-fuchsia-500",
      soft: "bg-violet-50 text-violet-700",
    },
    {
      label: "Deadline Hari Ini",
      value: dueTodayTasks.length,
      detail: "perlu dipantau",
      icon: AlarmClock,
      style: "from-rose-500 to-orange-500",
      soft: "bg-rose-50 text-rose-700",
    },
    {
      label: "Jadwal Hari Ini",
      value: dailySchedules.length,
      detail: `${activeSchedules} belum selesai`,
      icon: CalendarDays,
      style: "from-blue-500 to-cyan-500",
      soft: "bg-blue-50 text-blue-700",
    },
    {
      label: "Catatan",
      value: notes.length,
      detail: "materi tersimpan",
      icon: NotebookPen,
      style: "from-emerald-500 to-teal-500",
      soft: "bg-emerald-50 text-emerald-700",
    },
  ]

  const toggleTaskComplete = async (id: number) => {
    const task = tasks.find((item) => item.id === id)

    if (!task) return

    setTasks((current) =>
      current.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    )

    try {
      await updateTask(id, {
        completed: !task.completed,
      })
    } catch (error) {
      console.error(error)

      setTasks((current) =>
        current.map((item) =>
          item.id === id ? { ...item, completed: task.completed } : item
        )
      )
    }
  }

  const toggleScheduleComplete = async (agenda: Agenda) => {
    const previousStatus = Boolean(agenda.is_completed)

    setAgendas((current) =>
      current.map((item) =>
        item.id === agenda.id
          ? {
              ...item,
              is_completed: !previousStatus,
            }
          : item
      )
    )

    try {
      await updateAgenda(agenda.id, {
        is_completed: !previousStatus,
      })
    } catch (error) {
      console.error(error)

      setAgendas((current) =>
        current.map((item) =>
          item.id === agenda.id
            ? {
                ...item,
                is_completed: previousStatus,
              }
            : item
        )
      )
    }
  }

  return (
    <div className="dashboard-page space-y-6">
      <style>
        {`
          body.studyflow-dark .dashboard-hero,
          body.studyflow-dark .dashboard-card,
          body.studyflow-dark .dashboard-soft-card,
          body.studyflow-dark .dashboard-list-item,
          body.studyflow-dark .dashboard-calendar-shell {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .dashboard-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .dashboard-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .dashboard-next-agenda-card {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #172554 100%) !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .dashboard-next-agenda-card .dashboard-agenda-label {
            color: #c4b5fd !important;
          }

          body.studyflow-dark .dashboard-next-agenda-card .dashboard-agenda-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .dashboard-next-agenda-card .dashboard-agenda-time {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .dashboard-next-agenda-card .dashboard-agenda-icon {
            color: #a5b4fc !important;
          }

          body.studyflow-dark .dashboard-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .dashboard-completed-item {
            background: rgba(6, 78, 59, 0.28) !important;
            border-color: rgba(16, 185, 129, 0.28) !important;
          }

          body.studyflow-dark .dashboard-title,
          body.studyflow-dark .dashboard-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .dashboard-muted,
          body.studyflow-dark .dashboard-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .dashboard-list-completed {
            color: #94a3b8 !important;
            opacity: 0.85 !important;
          }

          body.studyflow-dark .dashboard-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .dashboard-icon-soft-violet {
            background-color: rgba(139, 92, 246, 0.16) !important;
            color: #ddd6fe !important;
          }

          body.studyflow-dark .dashboard-icon-soft-rose {
            background-color: rgba(244, 63, 94, 0.16) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .dashboard-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .dashboard-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .dashboard-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
            border-color: rgba(129, 140, 248, 0.3) !important;
          }

          body.studyflow-dark .dashboard-badge-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
            border-color: rgba(96, 165, 250, 0.3) !important;
          }

          body.studyflow-dark .dashboard-badge-rose {
            background-color: rgba(244, 63, 94, 0.16) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .dashboard-badge-amber {
            background-color: rgba(245, 158, 11, 0.16) !important;
            color: #fde68a !important;
          }

          body.studyflow-dark .dashboard-badge-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }
        `}
      </style>

      <section className="dashboard-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard Akademik
            </div>

            <h1 className="dashboard-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Halo, {firstName}. Siapkan fokus belajarmu hari ini.
            </h1>

            <p className="dashboard-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Pantau deadline, jadwal harian, mata kuliah, catatan, dan progres
              tugas dalam satu dashboard yang ringkas.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/tasks")}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Tugas
              </button>

              <button
                type="button"
                onClick={() => navigate("/calendar")}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Lihat Jadwal
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="dashboard-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="dashboard-muted text-sm text-slate-500">
                  Progress tugas
                </p>
                <h2 className="dashboard-title mt-2 text-4xl font-bold text-slate-950">
                  {taskProgress}%
                </h2>
              </div>

              <div className="dashboard-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>

            <Progress value={taskProgress} className="mt-5 h-2" />

            <p className="dashboard-muted mt-4 text-sm leading-6 text-slate-600">
              {completedTasks} dari {tasks.length} tugas selesai.{" "}
              {productivityStatus}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="dashboard-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data dashboard...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {stats.map((item, index) => {
          const Icon = item.icon

          const iconClass =
            index === 0
              ? "dashboard-icon-soft-indigo"
              : index === 1
                ? "dashboard-icon-soft-violet"
                : index === 2
                  ? "dashboard-icon-soft-rose"
                  : index === 3
                    ? "dashboard-icon-soft-blue"
                    : "dashboard-icon-soft-emerald"

          return (
            <Card
              key={item.label}
              className="dashboard-card group overflow-hidden border-slate-200 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
            >
              <CardContent className="relative p-5">
                <div
                  className={`absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br ${item.style} opacity-10 transition group-hover:opacity-20`}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="dashboard-muted text-sm text-slate-500">
                      {item.label}
                    </p>

                    <h2 className="dashboard-title mt-2 text-3xl font-bold text-slate-950">
                      {item.value}
                    </h2>

                    <p className="dashboard-muted mt-2 text-sm text-slate-500">
                      {item.detail}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-3 ${item.soft} ${iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-indigo-600" />
                  <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                    Prioritas Tugas
                  </h2>
                </div>

                <p className="dashboard-muted mt-1 text-sm text-slate-500">
                  Urutan berdasarkan deadline paling dekat.
                </p>
              </div>

              <Badge className="dashboard-badge-indigo bg-indigo-50 text-indigo-700">
                {upcomingTasks.length} item
              </Badge>
            </div>

            <div className="mt-5 space-y-3">
              {upcomingTasks.length ? (
                upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="dashboard-list-item flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 transition hover:border-indigo-200 hover:bg-indigo-50/60"
                  >
                    <label className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskComplete(task.id)}
                        className="h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600"
                      />

                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm font-semibold ${
                            task.completed
                              ? "dashboard-list-completed text-slate-400 line-through"
                              : "dashboard-list-title text-slate-900"
                          }`}
                        >
                          {task.title}
                        </span>

                        <span className="dashboard-list-muted mt-1 block text-xs text-slate-500">
                          {task.dueDate
                            ? `Deadline ${formatDisplayDate(task.dueDate)}`
                            : "Tanpa deadline"}
                        </span>
                      </span>
                    </label>

                    <Badge
                      className={`${priorityStyles[task.priority]} ${
                        task.priority === "Tinggi"
                          ? "dashboard-badge-rose"
                          : task.priority === "Sedang"
                            ? "dashboard-badge-amber"
                            : "dashboard-badge-emerald"
                      } shrink-0`}
                    >
                      {task.priority}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="dashboard-soft-card rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada tugas aktif. Tambahkan tugas untuk mulai mengatur
                  prioritas.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-5 w-5 text-blue-600" />

                  <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                    Agenda Hari Ini
                  </h2>
                </div>

                <p className="dashboard-muted mt-1 text-sm text-slate-500">
                  Jadwal harian yang perlu kamu ingat.
                </p>
              </div>

              <Badge className="dashboard-badge-blue bg-blue-50 text-blue-700">
                {activeSchedules} aktif
              </Badge>
            </div>

            {nextSchedule && (
              <div className="dashboard-next-agenda-card mt-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
                <p className="dashboard-agenda-label text-xs font-semibold uppercase tracking-[0.2em] text-indigo-700">
                  Fokus berikutnya
                </p>

                <h3 className="dashboard-agenda-title mt-2 text-base font-bold text-slate-900">
                  {nextSchedule.title}
                </h3>

                <p className="dashboard-agenda-time mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <Clock3 className="dashboard-agenda-icon h-4 w-4 text-indigo-600" />
                  {formatTime(nextSchedule.start_time)} -{" "}
                  {formatTime(nextSchedule.end_time)}
                </p>
              </div>
            )}

            <div className="mt-5 space-y-3">
              {dailySchedules.length ? (
                dailySchedules.slice(0, 5).map((agenda) => (
                  <div
                    key={agenda.id}
                    className={`flex items-start justify-between gap-4 rounded-2xl border px-4 py-3 transition ${
                      agenda.is_completed
                        ? "dashboard-completed-item border-emerald-200 bg-emerald-50/70"
                        : "dashboard-list-item border-slate-200 bg-slate-50/80 hover:border-blue-200 hover:bg-blue-50/50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleScheduleComplete(agenda)}
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                        agenda.is_completed
                          ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-400 hover:text-emerald-600"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          agenda.is_completed
                            ? "dashboard-list-completed text-slate-400 line-through"
                            : "dashboard-list-title text-slate-900"
                        }`}
                      >
                        {agenda.title}
                      </p>

                      <p className="dashboard-list-muted mt-1 text-xs text-slate-500">
                        {formatTime(agenda.start_time)} -{" "}
                        {formatTime(agenda.end_time)}
                      </p>

                      {agenda.description && (
                        <p className="dashboard-list-muted mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                          {agenda.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="dashboard-soft-card rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada jadwal harian untuk hari ini.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="dashboard-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="dashboard-title flex items-center gap-2 text-lg font-semibold text-slate-950">
                <CalendarDays className="h-5 w-5 text-indigo-600" />
                Kalender Deadline Tugas
              </div>

              <p className="dashboard-muted mt-1 text-sm text-slate-500">
                Visualisasi seluruh deadline tugas dalam tampilan kalender
                bulanan.
              </p>
            </div>

            <Badge className="dashboard-badge-indigo bg-indigo-50 text-indigo-700">
              {taskCalendarEvents.length} deadline
            </Badge>
          </div>

          <div className="dashboard-calendar-shell overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
            <FullCalendar
              plugins={[dayGridPlugin]}
              initialView="dayGridMonth"
              height="500px"
              events={taskCalendarEvents}
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "",
              }}
              buttonText={{
                today: "Hari Ini",
              }}
            />
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-indigo-600" />

              <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                Mata Kuliah Aktif
              </h2>
            </div>

            <div className="mt-5 grid gap-3">
              {subjects.length ? (
                subjects.slice(0, 5).map((subject) => (
                  <div
                    key={subject.id}
                    className="dashboard-list-item rounded-2xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/50"
                  >
                    <p className="dashboard-list-title truncate text-sm font-semibold text-slate-900">
                      {subject.name}
                    </p>

                    <p className="dashboard-list-muted mt-2 text-xs text-slate-500">
                      Mata kuliah aktif
                    </p>
                  </div>
                ))
              ) : (
                <div className="dashboard-soft-card rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada mata kuliah.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <NotebookPen className="h-5 w-5 text-violet-600" />

              <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                Catatan Terbaru
              </h2>
            </div>

            <div className="mt-5 space-y-3">
              {recentNotes.length ? (
                recentNotes.map((note) => (
                  <div
                    key={note.id}
                    className="dashboard-list-item rounded-2xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-violet-200 hover:bg-violet-50/50"
                  >
                    <p className="dashboard-list-title text-sm font-semibold text-slate-900">
                      {note.title}
                    </p>

                    <p className="dashboard-list-muted mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {note.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="dashboard-soft-card rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada catatan terbaru.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Target className="h-5 w-5 text-indigo-600" />

              <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                Ringkasan Tugas
              </h2>
            </div>

            <div className="dashboard-soft-card mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="dashboard-title font-medium text-slate-800">
                  Penyelesaian tugas
                </span>

                <span className="font-semibold text-indigo-700">
                  {taskProgress}%
                </span>
              </div>

              <Progress value={taskProgress} className="mt-3 h-2" />

              <p className="dashboard-muted mt-3 text-sm text-slate-500">
                {completedTasks} tugas selesai dan {activeTasks} tugas masih
                aktif.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5 text-blue-600" />

              <h2 className="dashboard-title text-lg font-semibold text-slate-950">
                Ringkasan Jadwal Harian
              </h2>
            </div>

            <div className="dashboard-soft-card mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="dashboard-title font-medium text-slate-800">
                  Penyelesaian jadwal hari ini
                </span>

                <span className="font-semibold text-blue-700">
                  {scheduleProgress}%
                </span>
              </div>

              <Progress value={scheduleProgress} className="mt-3 h-2" />

              <p className="dashboard-muted mt-3 text-sm text-slate-500">
                {completedSchedules} jadwal selesai dan {activeSchedules} jadwal
                masih aktif hari ini.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-200">
              <CheckCircle2 className="h-4 w-4" />
              Fokus berikutnya
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              Prioritaskan tugas aktif, lihat kalender deadline, cek jadwal
              harian, rapikan daftar mata kuliah, lalu simpan ringkasan belajar
              ke catatan.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 px-5 py-4">
              <p className="text-2xl font-bold">{activeTasks}</p>
              <p className="text-sm text-slate-300">tugas aktif</p>
            </div>

            <div className="rounded-2xl bg-white/10 px-5 py-4">
              <p className="text-2xl font-bold">{activeSchedules}</p>
              <p className="text-sm text-slate-300">jadwal aktif</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}