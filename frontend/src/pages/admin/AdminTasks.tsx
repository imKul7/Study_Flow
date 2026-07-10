import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  User,
} from "lucide-react"
import { deleteAdminTask, getAdminTasks } from "src/api/admin"

type AdminTask = {
  id: number
  user_id?: number
  user_name?: string | null
  user_email?: string | null
  title?: string | null
  name?: string | null
  priority?: string | null
  deadline?: string | null
  dueDate?: string | null
  due_date?: string | null
  status?: string | null
  completed?: boolean | number | null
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

const getTaskTitle = (task: AdminTask) => {
  return task.title || task.name || "Tanpa judul tugas"
}

const getTaskDeadline = (task: AdminTask) => {
  return task.deadline || task.dueDate || task.due_date || null
}

const normalizePriority = (priority?: string | null) => {
  const value = String(priority || "medium").toLowerCase()

  if (["high", "tinggi"].includes(value)) return "high"
  if (["low", "rendah"].includes(value)) return "low"

  return "medium"
}

const normalizeStatus = (task: AdminTask) => {
  const status = String(task.status || "").toLowerCase()

  if (
    task.completed === true ||
    task.completed === 1 ||
    ["done", "completed", "selesai"].includes(status)
  ) {
    return "done"
  }

  if (["doing", "progress", "proses"].includes(status)) {
    return "doing"
  }

  return "todo"
}

const getPriorityLabel = (priority?: string | null) => {
  const value = normalizePriority(priority)

  if (value === "high") return "Tinggi"
  if (value === "low") return "Rendah"

  return "Sedang"
}

const getStatusLabel = (task: AdminTask) => {
  const status = normalizeStatus(task)

  if (status === "done") return "Selesai"
  if (status === "doing") return "Dikerjakan"

  return "Belum selesai"
}

const getPriorityClass = (priority?: string | null) => {
  const value = normalizePriority(priority)

  if (value === "high") {
    return "border-rose-400/30 bg-rose-500/10 text-rose-200"
  }

  if (value === "low") {
    return "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
  }

  return "border-amber-400/30 bg-amber-500/10 text-amber-200"
}

const getStatusClass = (task: AdminTask) => {
  const status = normalizeStatus(task)

  if (status === "done") {
    return "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
  }

  if (status === "doing") {
    return "border-indigo-400/30 bg-indigo-500/10 text-indigo-200"
  }

  return "border-slate-400/30 bg-slate-500/10 text-slate-200"
}

export default function AdminTasks() {
  const [tasks, setTasks] = useState<AdminTask[]>([])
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

  const fetchTasks = async () => {
    try {
      setLoading(true)

      const response = await getAdminTasks()
      const data = response.data?.data || []

      setTasks(data)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const filteredTasks = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return tasks

    return tasks.filter((task) => {
      return (
        getTaskTitle(task).toLowerCase().includes(keyword) ||
        String(task.priority || "").toLowerCase().includes(keyword) ||
        String(task.status || "").toLowerCase().includes(keyword) ||
        getStatusLabel(task).toLowerCase().includes(keyword) ||
        task.user_name?.toLowerCase().includes(keyword) ||
        task.user_email?.toLowerCase().includes(keyword)
      )
    })
  }, [search, tasks])

  const totalDone = tasks.filter((task) => normalizeStatus(task) === "done").length
  const totalTodo = tasks.filter((task) => normalizeStatus(task) === "todo").length
  const totalHighPriority = tasks.filter(
    (task) => normalizePriority(task.priority) === "high"
  ).length

  const handleDeleteTask = async (task: AdminTask) => {
    const taskTitle = getTaskTitle(task)

    const confirmed = window.confirm(
      `Yakin ingin menghapus tugas "${taskTitle}"?\n\nData tugas ini akan dihapus dari master data.`
    )

    if (!confirmed) return

    try {
      setActionLoading(task.id)

      await deleteAdminTask(task.id)

      setTasks((current) => current.filter((item) => item.id !== task.id))

      showNotification("success", "Data tugas berhasil dihapus.")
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
            Memuat master data tugas...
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
              <ClipboardList className="h-4 w-4" />
              Master Data Tugas
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Kelola Tugas StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Admin dapat melihat seluruh tugas dari semua pengguna, memantau
              status, prioritas, deadline, dan menghapus data yang tidak
              diperlukan.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTasks}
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
              <p className="text-sm text-slate-400">Total Tugas</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {tasks.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
              <ClipboardList className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Selesai</p>
              <p className="mt-2 text-3xl font-bold text-white">{totalDone}</p>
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
              <p className="mt-2 text-3xl font-bold text-white">{totalTodo}</p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-600/20 text-slate-200">
              <Clock className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Prioritas Tinggi</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalHighPriority}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600/20 text-rose-200">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Daftar Tugas</h2>
            <p className="mt-1 text-sm text-slate-400">
              Menampilkan seluruh tugas dari semua pengguna.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari tugas, status, prioritas, user..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Menghapus tugas dari admin akan menghapus data tugas tersebut dari
            akun pengguna terkait.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Tugas
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Prioritas
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Deadline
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
                {filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="transition hover:bg-white/5">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                            <ClipboardList className="h-5 w-5" />
                          </div>

                          <div>
                            <p className="font-semibold text-white">
                              {getTaskTitle(task)}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {task.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getPriorityClass(
                            task.priority
                          )}`}
                        >
                          {getPriorityLabel(task.priority)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusClass(
                            task
                          )}`}
                        >
                          {getStatusLabel(task)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200">
                          <CalendarDays className="h-4 w-4 text-slate-400" />
                          {formatDate(getTaskDeadline(task))}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-slate-200">
                            <User className="h-4 w-4" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-white">
                              {task.user_name || "-"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {task.user_email || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                        {formatDateTime(task.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={actionLoading === task.id}
                          onClick={() => handleDeleteTask(task)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actionLoading === task.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-slate-400"
                    >
                      Tidak ada data tugas yang cocok.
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