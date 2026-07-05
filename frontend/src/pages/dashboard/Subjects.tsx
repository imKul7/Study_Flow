import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Plus, Sparkles } from "lucide-react"
import { createSubject, getSubjects, updateSubject } from "src/api/auth"

type Subject = {
  id: number
  name: string
  progress: number
}

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [name, setName] = useState("")
  const [progress, setProgress] = useState(50)
  const [loading, setLoading] = useState(true)
  const progressTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const res = await getSubjects()
        setSubjects((res.data || []).map((subject: any) => ({
          id: subject.id,
          name: subject.name,
          progress: Number(subject.progress ?? 0),
        })))
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadSubjects()
  }, [])

  useEffect(() => {
    return () => {
      Object.values(progressTimers.current).forEach(clearTimeout)
    }
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    try {
      const res = await createSubject({ name: name.trim(), progress })
      const subject = res.data
      setSubjects((current) => [{ id: subject.id, name: subject.name, progress: Number(subject.progress ?? 0) }, ...current])
      setName("")
      setProgress(50)
    } catch (error) {
      console.error(error)
    }
  }

  const handleProgressChange = (id: number, value: number) => {
    setSubjects((current) => current.map((subject) => (subject.id === id ? { ...subject, progress: value } : subject)))

    if (progressTimers.current[id]) {
      clearTimeout(progressTimers.current[id])
    }

    progressTimers.current[id] = setTimeout(async () => {
      try {
        await updateSubject(id, { progress: value })
      } catch (error) {
        console.error(error)
      }
    }, 450)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Mata Kuliah Anda
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Kelola mata kuliah</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Tambahkan kelas baru, atur progres, dan simpan daftar mata kuliah untuk setiap semester.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">{subjects.length} kelas aktif</p>
            <p className="mt-1">Data tersimpan ke backend Laravel</p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200/80 bg-white/80 shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-[1.5fr_0.8fr_0.7fr]">
            <input
              value={name}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setName(event.target.value)}
              placeholder="Nama mata kuliah"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            />
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Progres</label>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setProgress(Number(event.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="text-sm text-slate-500">{progress}%</div>
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
              <Plus className="h-4 w-4" />
              Tambah Mata Kuliah
            </button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {loading ? (
          <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">Memuat mata kuliah...</Card>
        ) : subjects.length ? (
          subjects.map((subject) => (
            <Card key={subject.id} className="border-slate-200/80 bg-white/80 shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm uppercase tracking-[0.25em] text-indigo-600">{subject.name}</div>
                    <p className="mt-2 text-sm text-slate-500">Progres saat ini</p>
                  </div>
                  <div className="rounded-2xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">{subject.progress}%</div>
                </div>
                <div className="mt-4">
                  <Progress value={subject.progress} className="h-3" />
                </div>
                <div className="mt-3 text-sm text-slate-500">Geser untuk memperbarui progres dan simpan secara otomatis.</div>
                <div className="mt-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={subject.progress}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => handleProgressChange(subject.id, Number(event.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">
            <p className="text-sm font-semibold text-slate-900">Belum ada mata kuliah</p>
            <p className="mt-2 text-sm">Tambahkan mata kuliah pertama Anda melalui form di atas.</p>
          </Card>
        )}
      </div>
    </div>
  )
}
