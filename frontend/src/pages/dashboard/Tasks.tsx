import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Archive, CheckCircle2, Delete, Edit, Plus, Target } from "lucide-react"
import { createTask, deleteTask, getTasks, updateTask } from "src/api/auth"

type TaskPriority = "Tinggi" | "Sedang" | "Rendah"

type Task = {
  id: number
  title: string
  priority: TaskPriority
  dueDate: string
  completed: boolean
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<TaskPriority>("Sedang")
  const [dueDate, setDueDate] = useState("")
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const res = await getTasks()
        setTasks((res.data || []).map((task: any) => ({
          id: task.id,
          title: task.title,
          priority: task.priority === "high" ? "Tinggi" : task.priority === "low" ? "Rendah" : "Sedang",
          dueDate: task.deadline ? task.deadline.slice(0, 10) : "",
          completed: task.status === "done",
        })))
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadTasks()
  }, [])

  const resetForm = () => {
    setTitle("")
    setPriority("Sedang")
    setDueDate("")
    setEditingTaskId(null)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return

    try {
      if (editingTaskId) {
        const res = await updateTask(editingTaskId, {
          title: title.trim(),
          priority: priority === "Tinggi" ? "high" : priority === "Rendah" ? "low" : "medium",
          dueDate,
          completed: tasks.find((task) => task.id === editingTaskId)?.completed ?? false,
        })
        const updatedTask = res.data
        setTasks((current) => current.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title: updatedTask.title,
                priority: updatedTask.priority === "high" ? "Tinggi" : updatedTask.priority === "low" ? "Rendah" : "Sedang",
                dueDate: updatedTask.deadline ? updatedTask.deadline.slice(0, 10) : "",
              }
            : task
        ))
      } else {
        const res = await createTask({
          title: title.trim(),
          priority: priority === "Tinggi" ? "high" : priority === "Rendah" ? "low" : "medium",
          dueDate,
          completed: false,
        })
        const newTask = res.data
        setTasks((current) => [{
          id: newTask.id,
          title: newTask.title,
          priority: newTask.priority === "high" ? "Tinggi" : newTask.priority === "low" ? "Rendah" : "Sedang",
          dueDate: newTask.deadline ? newTask.deadline.slice(0, 10) : "",
          completed: newTask.status === "done",
        }, ...current])
      }
      resetForm()
    } catch (error) {
      console.error(error)
    }
  }

  const handleEdit = (task: Task) => {
    setEditingTaskId(task.id)
    setTitle(task.title)
    setPriority(task.priority)
    setDueDate(task.dueDate)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTask(id)
      setTasks((current) => current.filter((task) => task.id !== id))
    } catch (error) {
      console.error(error)
    }
  }

  const handleToggleComplete = async (task: Task) => {
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))

    try {
      await updateTask(task.id, { completed: !task.completed })
    } catch (error) {
      console.error(error)
      setTasks((current) => current.map((item) => item.id === task.id ? { ...item, completed: task.completed } : item))
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <Target className="h-4 w-4" />
              Daftar Tugas
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Kelola tugas harian</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Buat, edit, dan hapus tugasmu kapan saja. Semua tersimpan ke akunmu di backend.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">{tasks.length} tugas aktif</p>
            <p className="mt-1">CRUD lengkap dan sinkron dengan server.</p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200/80 bg-white/80 shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-[1.7fr_0.8fr_0.8fr_0.7fr]">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Judul tugas</label>
              <input
                value={title}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)}
                placeholder="Contoh: Selesaikan modul React"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Prioritas</label>
              <select
                value={priority}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => setPriority(event.target.value as TaskPriority)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
              >
                <option value="Tinggi">Tinggi</option>
                <option value="Sedang">Sedang</option>
                <option value="Rendah">Rendah</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Deadline</label>
              <input
                type="date"
                value={dueDate}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setDueDate(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
              />
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
              <Plus className="h-4 w-4" />
              {editingTaskId ? "Simpan Perubahan" : "Tambah Tugas"}
            </button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {loading ? (
          <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">Memuat tugas...</Card>
        ) : tasks.length ? (
          tasks.map((task) => (
            <Card key={task.id} className="border-slate-200/80 bg-white/80 shadow-sm">
              <CardContent className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleToggleComplete(task)} className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-500 transition hover:bg-slate-100">
                      <CheckCircle2 className={`h-4 w-4 ${task.completed ? "text-emerald-600" : "text-slate-400"}`} />
                    </button>
                    <div>
                      <p className={`text-lg font-semibold ${task.completed ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.title}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                        <Badge className={task.priority === "Tinggi" ? "bg-rose-100 text-rose-700" : task.priority === "Sedang" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}>{task.priority}</Badge>
                        <span>{task.dueDate ? `Deadline ${task.dueDate}` : "Tidak ada deadline"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleEdit(task)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100">
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 transition hover:bg-rose-100">
                      <Delete className="h-4 w-4" />
                      Hapus
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">
            <div className="flex items-center gap-3">
              <Archive className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Belum ada tugas</p>
                <p className="mt-1 text-sm">Tambahkan tugas pertama Anda menggunakan form di atas.</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
