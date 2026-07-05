import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { MessageSquare, NotebookPen, Plus } from "lucide-react"
import { createNote, getNotes } from "src/api/auth"

type Note = {
  id: number
  title: string
  content: string
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const res = await getNotes()
        setNotes((res.data || []).map((note: any) => ({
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

    loadNotes()
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !content.trim()) return

    try {
      const res = await createNote({ title: title.trim(), content: content.trim() })
      const newNote = res.data
      setNotes((current) => [{ id: newNote.id, title: newNote.title, content: newNote.content }, ...current])
      setTitle("")
      setContent("")
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <NotebookPen className="h-4 w-4" />
              Catatan Belajar
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Simpan catatan penting</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Buat catatan ringkas, ide, dan materi penting. Semua tersimpan di akun untuk dibuka lagi kapan saja.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">{notes.length} catatan</p>
            <p className="mt-1">Mudah diakses dan disimpan ke backend.</p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200/80 bg-white/80 shadow-sm">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Judul</label>
              <input
                value={title}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)}
                placeholder="Contoh: Rumus turunan"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">Isi catatan</label>
              <textarea
                value={content}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setContent(event.target.value)}
                placeholder="Catatan singkat tentang materi atau ide..."
                className="min-h-[140px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
              />
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
              <Plus className="h-4 w-4" />
              Tambah Catatan
            </button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">Memuat catatan...</Card>
      ) : notes.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className="border-slate-200/80 bg-white/80 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                    <p className="mt-2 text-sm text-slate-500">Catatan singkat dan mudah dibaca.</p>
                  </div>
                  <Badge className="bg-slate-100 text-slate-700">Pribadi</Badge>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{note.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-slate-200/80 bg-white/80 shadow-sm p-6 text-slate-600">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-5 w-5 text-indigo-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Belum ada catatan</p>
              <p className="mt-1 text-sm">Buat catatan pertama Anda menggunakan form di atas.</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
