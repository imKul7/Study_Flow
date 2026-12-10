import { useEffect, useMemo, useState, type FormEvent } from "react"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  AlarmClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Filter,
  Loader2,
  Plus,
  Search,
  Target,
  Trash2,
  X,
} from "lucide-react"
import { createTask, deleteTask, getTasks, updateTask } from "src/api/auth"

type TaskPriority = "Tinggi" | "Sedang" | "Rendah"
type StatusFilter = "all" | "active" | "completed"
type PriorityFilter = "all" | TaskPriority

type Task = {
  id: number
  title: string
  priority: TaskPriority
  dueDate: string
  completed: boolean
  created_at?: string
  updated_at?: string
}

type TaskForm = {
  title: string
  priority: TaskPriority
  dueDate: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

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

const formatDisplayDate = (date: string) => {
  if (!date) return "Tanpa deadline"

  return formatDateOnly(date).split("-").reverse().join("/")
}

const mapPriorityFromApi = (priority?: string): TaskPriority => {
  if (priority === "high" || priority === "Tinggi") return "Tinggi"
  if (priority === "low" || priority === "Rendah") return "Rendah"

  return "Sedang"
}

const toApiPriority = (priority: TaskPriority) => {
  if (priority === "Tinggi") return "high"
  if (priority === "Rendah") return "low"

  return "medium"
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

export default function Tasks() {
  const today = getTodayDate()

  const [tasks, setTasks] = useState<Task[]>([])
  const [form, setForm] = useState<TaskForm>({
    title: "",
    priority: "Sedang",
    dueDate: "",
  })

  const [editTarget, setEditTarget] = useState<Task | null>(null)
  const [editForm, setEditForm] = useState<TaskForm>({
    title: "",
    priority: "Sedang",
    dueDate: "",
  })

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null)
  const [searchKeyword, setSearchKeyword] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const loadTasks = async (signal?: AbortSignal) => {
    try {
      setLoading(true)

      const res = await getTasks(signal ? { signal } : undefined)

      if (signal?.aborted) return

      setTasks(
        (res.data || []).map((task: any) => ({
          id: task.id,
          title: task.title,
          priority: mapPriorityFromApi(task.priority),
          dueDate: task.deadline ? formatDateOnly(task.deadline) : "",
          completed: task.status === "done" || task.completed === true,
          created_at: task.created_at,
          updated_at: task.updated_at,
        }))
      )
    } catch (error: any) {
      if (signal?.aborted || error?.code === "ERR_CANCELED") {
        return
      }
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    loadTasks(controller.signal)

    return () => {
      controller.abort()
    }
  }, [])

  const completedTasks = tasks.filter((task) => task.completed).length
  const activeTasks = tasks.length - completedTasks

  const dueTodayTasks = tasks.filter(
    (task) => task.dueDate === today && !task.completed
  )

  const overdueTasks = tasks.filter((task) => {
    if (!task.dueDate || task.completed) return false

    return task.dueDate < today
  })

  const filteredTasks = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()

    return tasks.filter((task) => {
      const matchKeyword = keyword
        ? task.title.toLowerCase().includes(keyword)
        : true

      const matchStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "completed"
            ? task.completed
            : !task.completed

      const matchPriority =
        priorityFilter === "all" ? true : task.priority === priorityFilter

      return matchKeyword && matchStatus && matchPriority
    })
  }, [tasks, searchKeyword, statusFilter, priorityFilter])

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1
      }

      if (!a.dueDate) return 1
      if (!b.dueDate) return -1

      return a.dueDate.localeCompare(b.dueDate)
    })
  }, [filteredTasks])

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
      }))
  }, [tasks])

  const resetForm = () => {
    setForm({
      title: "",
      priority: "Sedang",
      dueDate: "",
    })
  }

  const handleCreateTask = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedTitle = form.title.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul tugas wajib diisi")
      return
    }

    try {
      setSubmitting(true)

      await createTask({
        title: cleanedTitle,
        priority: toApiPriority(form.priority),
        deadline: form.dueDate || null,
        status: "pending",
      })

      resetForm()
      await loadTasks()
      showNotification("success", "Tugas berhasil ditambahkan")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (task: Task) => {
    setEditTarget(task)
    setEditForm({
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate,
    })
  }

  const closeEditModal = () => {
    setEditTarget(null)
    setEditForm({
      title: "",
      priority: "Sedang",
      dueDate: "",
    })
  }

  const handleUpdateTask = async (event: FormEvent) => {
    event.preventDefault()

    if (!editTarget) return

    const cleanedTitle = editForm.title.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul tugas wajib diisi")
      return
    }

    try {
      setSubmitting(true)

      await updateTask(editTarget.id, {
        title: cleanedTitle,
        priority: toApiPriority(editForm.priority),
        deadline: editForm.dueDate || null,
        status: editTarget.completed ? "done" : "pending",
        completed: editTarget.completed,
      })

      closeEditModal()
      await loadTasks()
      showNotification("success", "Tugas berhasil diperbarui")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleComplete = async (task: Task) => {
    const nextStatus = !task.completed

    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, completed: nextStatus } : item
      )
    )

    try {
      await updateTask(task.id, {
        title: task.title,
        priority: toApiPriority(task.priority),
        deadline: task.dueDate || null,
        status: nextStatus ? "done" : "pending",
        completed: nextStatus,
      })
    } catch (error) {
      console.error(error)

      setTasks((current) =>
        current.map((item) =>
          item.id === task.id ? { ...item, completed: task.completed } : item
        )
      )

      showNotification("error", getErrorMessage(error))
    }
  }

  const handleDeleteTask = async () => {
    if (!deleteTarget) return

    try {
      setSubmitting(true)

      await deleteTask(deleteTarget.id)

      setTasks((current) =>
        current.filter((task) => task.id !== deleteTarget.id)
      )

      setDeleteTarget(null)
      showNotification("success", "Tugas berhasil dihapus")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="tasks-page space-y-6">
      <style>
        {`
          body.studyflow-dark .tasks-hero,
          body.studyflow-dark .tasks-card,
          body.studyflow-dark .tasks-soft-card,
          body.studyflow-dark .tasks-list-item,
          body.studyflow-dark .tasks-calendar-shell {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .tasks-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .tasks-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .tasks-title,
          body.studyflow-dark .tasks-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .tasks-muted,
          body.studyflow-dark .tasks-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .tasks-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .tasks-completed-item {
            background: rgba(6, 78, 59, 0.28) !important;
            border-color: rgba(16, 185, 129, 0.28) !important;
          }

          body.studyflow-dark .tasks-list-completed {
            color: #94a3b8 !important;
            opacity: 0.85 !important;
          }

          body.studyflow-dark .tasks-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .tasks-icon-soft-rose {
            background-color: rgba(244, 63, 94, 0.16) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .tasks-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .tasks-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .tasks-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .tasks-badge-rose {
            background-color: rgba(244, 63, 94, 0.16) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .tasks-badge-amber {
            background-color: rgba(245, 158, 11, 0.16) !important;
            color: #fde68a !important;
          }

          body.studyflow-dark .tasks-badge-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .tasks-modal {
            background-color: #0f172a !important;
            color: #e5e7eb !important;
            border: 1px solid rgba(148, 163, 184, 0.24) !important;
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

      <section className="tasks-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <Target className="h-4 w-4" />
              Manajemen Tugas
            </div>

            <h1 className="tasks-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Kelola deadline tugas dengan lebih terarah.
            </h1>

            <p className="tasks-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Tambahkan tugas, tentukan prioritas, pantau deadline melalui
              kalender, dan tandai tugas yang sudah selesai.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#form-tugas"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Tugas
              </a>

              <a
                href="#kalender-tugas"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Lihat Kalender
              </a>
            </div>
          </div>

          <div className="tasks-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="tasks-muted text-sm text-slate-500">
                  Progress tugas
                </p>

                <h2 className="tasks-title mt-2 text-4xl font-bold text-slate-950">
                  {tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0}%
                </h2>
              </div>

              <div className="tasks-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>

            <p className="tasks-muted mt-4 text-sm leading-6 text-slate-600">
              {completedTasks} dari {tasks.length} tugas selesai.{" "}
              {activeTasks} tugas masih perlu dipantau.
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="tasks-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data tugas...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="tasks-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-indigo-500 to-violet-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="tasks-muted text-sm text-slate-500">Total Tugas</p>
                <h2 className="tasks-title mt-2 text-3xl font-bold text-slate-950">
                  {tasks.length}
                </h2>
                <p className="tasks-muted mt-2 text-sm text-slate-500">
                  tersimpan
                </p>
              </div>

              <div className="tasks-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <Target className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="tasks-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-emerald-500 to-teal-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="tasks-muted text-sm text-slate-500">Selesai</p>
                <h2 className="tasks-title mt-2 text-3xl font-bold text-slate-950">
                  {completedTasks}
                </h2>
                <p className="tasks-muted mt-2 text-sm text-slate-500">
                  sudah selesai
                </p>
              </div>

              <div className="tasks-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="tasks-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-rose-500 to-orange-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="tasks-muted text-sm text-slate-500">
                  Deadline Hari Ini
                </p>
                <h2 className="tasks-title mt-2 text-3xl font-bold text-slate-950">
                  {dueTodayTasks.length}
                </h2>
                <p className="tasks-muted mt-2 text-sm text-slate-500">
                  perlu dipantau
                </p>
              </div>

              <div className="tasks-icon-soft-rose rounded-2xl bg-rose-50 p-3 text-rose-700">
                <AlarmClock className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="tasks-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-blue-500 to-cyan-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="tasks-muted text-sm text-slate-500">Terlambat</p>
                <h2 className="tasks-title mt-2 text-3xl font-bold text-slate-950">
                  {overdueTasks.length}
                </h2>
                <p className="tasks-muted mt-2 text-sm text-slate-500">
                  perlu perhatian
                </p>
              </div>

              <div className="tasks-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
                <Clock3 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card id="form-tugas" className="tasks-card border-slate-200 bg-white/90 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-5">
            <div className="flex items-center gap-3">
              <Plus className="h-5 w-5 text-indigo-600" />
              <h2 className="tasks-title text-lg font-semibold text-slate-950">
                Tambah Tugas Baru
              </h2>
            </div>

            <p className="tasks-muted mt-1 text-sm text-slate-500">
              Tugas yang memiliki deadline akan otomatis tampil di kalender.
            </p>
          </div>

          <form onSubmit={handleCreateTask} className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr_0.7fr_auto]">
            <div className="grid gap-2">
              <label className="tasks-title text-sm font-semibold text-slate-700">
                Judul Tugas
              </label>

              <input
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Contoh: Presentasi ABL"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              />
            </div>

            <div className="grid gap-2">
              <label className="tasks-title text-sm font-semibold text-slate-700">
                Prioritas
              </label>

              <select
                value={form.priority}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    priority: event.target.value as TaskPriority,
                  }))
                }
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              >
                <option value="Rendah">Rendah</option>
                <option value="Sedang">Sedang</option>
                <option value="Tinggi">Tinggi</option>
              </select>
            </div>

            <div className="grid gap-2">
              <label className="tasks-title text-sm font-semibold text-slate-700">
                Deadline
              </label>

              <input
                type="date"
                value={form.dueDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    dueDate: event.target.value,
                  }))
                }
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              />
            </div>

            <div className="flex items-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-w-40 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}

                Tambah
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

      <Card id="kalender-tugas" className="tasks-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="tasks-title flex items-center gap-2 text-lg font-semibold text-slate-950">
                <CalendarDays className="h-5 w-5 text-indigo-600" />
                Kalender Deadline Tugas
              </div>

              <p className="tasks-muted mt-1 text-sm text-slate-500">
                Semua deadline tugas tampil dalam kalender bulanan.
              </p>
            </div>

            <Badge className="tasks-badge-indigo bg-indigo-50 text-indigo-700">
              {taskCalendarEvents.length} deadline
            </Badge>
          </div>

          <div className="tasks-calendar-shell overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
            <FullCalendar
              plugins={[dayGridPlugin]}
              initialView="dayGridMonth"
              height="520px"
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

      <Card className="tasks-card border-slate-200 bg-white/90 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <Filter className="h-5 w-5 text-indigo-600" />

                <h2 className="tasks-title text-lg font-semibold text-slate-950">
                  Daftar Tugas
                </h2>
              </div>

              <p className="tasks-muted mt-1 text-sm text-slate-500">
                Cari, filter, edit, tandai selesai, atau hapus tugas.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  placeholder="Cari tugas..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              >
                <option value="all">Semua status</option>
                <option value="active">Belum selesai</option>
                <option value="completed">Selesai</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value as PriorityFilter)
                }
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              >
                <option value="all">Semua prioritas</option>
                <option value="Tinggi">Tinggi</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {sortedTasks.length ? (
              sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`rounded-3xl border p-4 transition ${
                    task.completed
                      ? "tasks-completed-item border-emerald-200 bg-emerald-50/70"
                      : "tasks-list-item border-slate-200 bg-slate-50/80 hover:border-indigo-200 hover:bg-indigo-50/60"
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(task)}
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition ${
                          task.completed
                            ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-400 hover:text-emerald-600"
                        }`}
                      >
                        <CheckCircle2 className="h-5 w-5" />
                      </button>

                      <div className="min-w-0">
                        <h3
                          className={`truncate text-base font-bold ${
                            task.completed
                              ? "tasks-list-completed text-slate-400 line-through"
                              : "tasks-list-title text-slate-950"
                          }`}
                        >
                          {task.title}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <Badge
                            className={`${priorityStyles[task.priority]} ${
                              task.priority === "Tinggi"
                                ? "tasks-badge-rose"
                                : task.priority === "Sedang"
                                  ? "tasks-badge-amber"
                                  : "tasks-badge-emerald"
                            }`}
                          >
                            {task.priority}
                          </Badge>

                          <Badge className="bg-white text-slate-700 ring-1 ring-slate-200">
                            <CalendarDays className="mr-1 h-3.5 w-3.5" />
                            {formatDisplayDate(task.dueDate)}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(task)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Edit3 className="h-4 w-4" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(task)}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="tasks-soft-card rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Target className="mx-auto h-10 w-10 text-slate-400" />

                <p className="tasks-title mt-4 text-sm font-semibold text-slate-700">
                  Belum ada tugas
                </p>

                <p className="tasks-muted mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Tambahkan tugas baru agar deadline bisa terlihat di kalender.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {editTarget && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="tasks-modal w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="tasks-badge-indigo bg-indigo-50 text-indigo-700">
                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                  Edit Tugas
                </Badge>

                <h2 className="tasks-title mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Data Tugas
                </h2>

                <p className="tasks-muted mt-2 text-sm leading-6 text-slate-500">
                  Ubah judul, prioritas, atau deadline tugas.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-2xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="tasks-title text-sm font-semibold text-slate-700">
                  Judul Tugas
                </label>

                <input
                  value={editForm.title}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <label className="tasks-title text-sm font-semibold text-slate-700">
                    Prioritas
                  </label>

                  <select
                    value={editForm.priority}
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        priority: event.target.value as TaskPriority,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  >
                    <option value="Rendah">Rendah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Tinggi">Tinggi</option>
                  </select>
                </div>

                <div className="grid gap-2">
                  <label className="tasks-title text-sm font-semibold text-slate-700">
                    Deadline
                  </label>

                  <input
                    type="date"
                    value={editForm.dueDate}
                    onChange={(event) =>
                      setEditForm((current) => ({
                        ...current,
                        dueDate: event.target.value,
                      }))
                    }
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Edit3 className="h-4 w-4" />
                  )}

                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="tasks-modal w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <h2 className="tasks-title text-2xl font-bold text-slate-950">
              Hapus Tugas?
            </h2>

            <p className="tasks-muted mt-2 text-sm leading-6 text-slate-500">
              Tugas{" "}
              <span className="font-semibold text-slate-950">
                {deleteTarget.title}
              </span>{" "}
              akan dihapus. Tindakan ini tidak bisa dibatalkan.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleDeleteTask}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}

                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}