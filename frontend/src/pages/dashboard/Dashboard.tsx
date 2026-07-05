import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  AlarmClock,
  BookOpen,
  CheckCircle2,
  LayoutGrid,
  NotebookPen,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react"
import { getNotes, getSubjects, getTasks, updateSubject, updateTask } from "src/api/auth"
import { useUser } from "src/context/UserContext"

type TaskPriority = "Tinggi" | "Sedang" | "Rendah"

type Subject = {
  id: number
  name: string
  progress: number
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
  Tinggi: "bg-rose-100 text-rose-700",
  Sedang: "bg-amber-100 text-amber-700",
  Rendah: "bg-emerald-100 text-emerald-700",
}

export default function Dashboard() {
  const { user } = useUser()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const progressTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [subjectsRes, tasksRes, notesRes] = await Promise.all([getSubjects(), getTasks(), getNotes()])

        setSubjects((subjectsRes.data || []).map((subject: any) => ({
          id: subject.id,
          name: subject.name,
          progress: Number(subject.progress ?? 0),
        })))

        setTasks((tasksRes.data || []).map((task: any) => ({
          id: task.id,
          title: task.title,
          priority: task.priority === "high" ? "Tinggi" : task.priority === "low" ? "Rendah" : "Sedang",
          dueDate: task.deadline ? task.deadline.slice(0, 10) : "",
          completed: task.status === "done",
        })))

        setNotes((notesRes.data || []).map((note: any) => ({
          id: note.id,
          title: note.title,
          content: note.content,
        })))
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  useEffect(() => {
    return () => {
      Object.values(progressTimers.current).forEach(clearTimeout)
    }
  }, [])

  const completedTasks = tasks.filter((task) => task.completed).length
  const activeTasks = tasks.length - completedTasks
  const averageProgress = subjects.length
    ? Math.round(subjects.reduce((sum, subject) => sum + subject.progress, 0) / subjects.length)
    : 0
  const firstName = user?.name?.split(" ")[0] || "Mahasiswa"

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      })
      .slice(0, 4)
  }, [tasks])

  const recentNotes = notes.slice(0, 3)

  const stats = [
    { label: "Mata Kuliah", value: subjects.length, detail: "aktif dipantau", icon: BookOpen, style: "bg-indigo-50 text-indigo-700" },
    { label: "Total Tugas", value: tasks.length, detail: `${completedTasks} selesai`, icon: Target, style: "bg-violet-50 text-violet-700" },
    { label: "Tugas Aktif", value: activeTasks, detail: "belum selesai", icon: AlarmClock, style: "bg-rose-50 text-rose-700" },
    { label: "Progress", value: `${averageProgress}%`, detail: "rata-rata belajar", icon: TrendingUp, style: "bg-emerald-50 text-emerald-700" },
  ]

  const toggleTaskComplete = async (id: number) => {
    const task = tasks.find((item) => item.id === id)
    if (!task) return

    setTasks((current) => current.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)))

    try {
      await updateTask(id, { completed: !task.completed })
    } catch (error) {
      console.error(error)
      setTasks((current) => current.map((item) => (item.id === id ? { ...item, completed: task.completed } : item)))
    }
  }

  const updateSubjectProgress = (id: number, progress: number) => {
    setSubjects((current) => current.map((subject) => (subject.id === id ? { ...subject, progress } : subject)))

    if (progressTimers.current[id]) {
      clearTimeout(progressTimers.current[id])
    }

    progressTimers.current[id] = setTimeout(async () => {
      try {
        await updateSubject(id, { progress })
      } catch (error) {
        console.error(error)
      }
    }, 450)
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white/92 p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Ringkasan akademik
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Halo, {firstName}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              Pantau tugas, mata kuliah, catatan, dan progres belajar dalam satu tampilan yang ringkas.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
            <p className="text-sm font-semibold text-slate-900">{completedTasks} dari {tasks.length} tugas selesai</p>
            <Progress value={tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0} className="mt-3 h-2" />
          </div>
        </div>
      </section>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-600 shadow-sm">
          Memuat data dashboard...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} className="border-slate-200 bg-white/92 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-950">{item.value}</h2>
                    <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
                  </div>
                  <div className={`rounded-2xl p-3 ${item.style}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-slate-200 bg-white/92 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Tugas Terdekat</h2>
                <p className="mt-1 text-sm text-slate-500">Urutan berdasarkan deadline paling dekat.</p>
              </div>
              <Badge className="bg-indigo-50 text-indigo-700">{upcomingTasks.length} item</Badge>
            </div>

            <div className="mt-5 space-y-3">
              {upcomingTasks.length ? upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <label className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskComplete(task.id)}
                      className="h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600"
                    />
                    <span className="min-w-0">
                      <span className={`block truncate text-sm font-semibold ${task.completed ? "text-slate-400 line-through" : "text-slate-900"}`}>
                        {task.title}
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {task.dueDate ? `Deadline ${task.dueDate}` : "Tanpa deadline"}
                      </span>
                    </span>
                  </label>
                  <Badge className={`${priorityStyles[task.priority]} shrink-0`}>{task.priority}</Badge>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada tugas aktif.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/92 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Progress Mata Kuliah</h2>
                <p className="mt-1 text-sm text-slate-500">Geser progress untuk menyimpan otomatis.</p>
              </div>
              <LayoutGrid className="h-5 w-5 text-indigo-600" />
            </div>

            <div className="mt-5 space-y-5">
              {subjects.length ? subjects.map((subject) => (
                <div key={subject.id}>
                  <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                    <span className="truncate font-medium text-slate-800">{subject.name}</span>
                    <span className="font-semibold text-indigo-700">{subject.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={subject.progress}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => updateSubjectProgress(subject.id, Number(event.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada mata kuliah.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="border-slate-200 bg-white/92 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-950">Mata Kuliah Aktif</h2>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {subjects.length ? subjects.slice(0, 4).map((subject) => (
                <div key={subject.id} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{subject.name}</p>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{subject.progress}%</span>
                  </div>
                  <Progress value={subject.progress} className="mt-3 h-2" />
                </div>
              )) : (
                <p className="text-sm text-slate-500">Belum ada mata kuliah.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/92 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <NotebookPen className="h-5 w-5 text-violet-600" />
              <h2 className="text-lg font-semibold text-slate-950">Catatan Terbaru</h2>
            </div>

            <div className="mt-5 space-y-3">
              {recentNotes.length ? recentNotes.map((note) => (
                <div key={note.id} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                  <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{note.content}</p>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Belum ada catatan terbaru.
                </div>
              )}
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
              Prioritaskan tugas aktif, perbarui progress mata kuliah, lalu simpan ringkasan belajar ke catatan.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-4">
            <p className="text-2xl font-bold">{averageProgress}%</p>
            <p className="text-sm text-slate-300">progress rata-rata</p>
          </div>
        </div>
      </section>
    </div>
  )
}
