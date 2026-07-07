import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Edit3,
  FileText,
  Loader2,
  NotebookPen,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import api from "src/api/axios"

type Note = {
  id: number
  title: string
  content: string
  created_at?: string
  updated_at?: string
}

type NoteForm = {
  title: string
  content: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const formatDate = (date?: string) => {
  if (!date) return "Baru ditambahkan"

  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date))
  } catch {
    return "Baru ditambahkan"
  }
}

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) return error.response.data.message

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]

    if (Array.isArray(firstError)) return firstError[0]
  }

  return "Terjadi kesalahan. Pastikan backend berjalan dan coba lagi."
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [form, setForm] = useState<NoteForm>({
    title: "",
    content: "",
  })

  const [editTarget, setEditTarget] = useState<Note | null>(null)
  const [editForm, setEditForm] = useState<NoteForm>({
    title: "",
    content: "",
  })

  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null)
  const [searchKeyword, setSearchKeyword] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const loadNotes = async () => {
    try {
      setLoading(true)

      const response = await api.get("/notes")

      setNotes(
        (response.data || []).map((note: any) => ({
          id: note.id,
          title: note.title,
          content: note.content || "",
          created_at: note.created_at,
          updated_at: note.updated_at,
        }))
      )
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotes()
  }, [])

  const filteredNotes = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()

    if (!keyword) return notes

    return notes.filter((note) => {
      return (
        note.title.toLowerCase().includes(keyword) ||
        note.content.toLowerCase().includes(keyword)
      )
    })
  }, [notes, searchKeyword])

  const latestNote = notes[0] || null
  const totalCharacters = notes.reduce(
    (total, note) => total + note.content.length,
    0
  )

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
    })
  }

  const handleCreateNote = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedTitle = form.title.trim()
    const cleanedContent = form.content.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul catatan wajib diisi")
      return
    }

    if (!cleanedContent) {
      showNotification("error", "Isi catatan wajib diisi")
      return
    }

    try {
      setSubmitting(true)

      await api.post("/notes", {
        title: cleanedTitle,
        content: cleanedContent,
      })

      resetForm()
      await loadNotes()
      showNotification("success", "Catatan berhasil ditambahkan")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (note: Note) => {
    setEditTarget(note)
    setEditForm({
      title: note.title,
      content: note.content,
    })
  }

  const closeEditModal = () => {
    setEditTarget(null)
    setEditForm({
      title: "",
      content: "",
    })
  }

  const handleUpdateNote = async (event: FormEvent) => {
    event.preventDefault()

    if (!editTarget) return

    const cleanedTitle = editForm.title.trim()
    const cleanedContent = editForm.content.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul catatan wajib diisi")
      return
    }

    if (!cleanedContent) {
      showNotification("error", "Isi catatan wajib diisi")
      return
    }

    try {
      setSubmitting(true)

      await api.put(`/notes/${editTarget.id}`, {
        title: cleanedTitle,
        content: cleanedContent,
      })

      closeEditModal()
      await loadNotes()
      showNotification("success", "Catatan berhasil diperbarui")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteNote = async () => {
    if (!deleteTarget) return

    try {
      setSubmitting(true)

      await api.delete(`/notes/${deleteTarget.id}`)

      setDeleteTarget(null)
      await loadNotes()
      showNotification("success", "Catatan berhasil dihapus")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="notes-page space-y-6">
      <style>
        {`
          body.studyflow-dark .notes-hero,
          body.studyflow-dark .notes-card,
          body.studyflow-dark .notes-soft-card,
          body.studyflow-dark .notes-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .notes-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .notes-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .notes-title,
          body.studyflow-dark .notes-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .notes-muted,
          body.studyflow-dark .notes-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .notes-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .notes-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .notes-icon-soft-violet {
            background-color: rgba(139, 92, 246, 0.16) !important;
            color: #ddd6fe !important;
          }

          body.studyflow-dark .notes-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .notes-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .notes-modal {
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

      <section className="notes-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <NotebookPen className="h-4 w-4" />
              Catatan Belajar
            </div>

            <h1 className="notes-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Simpan ide dan materi penting dengan lebih rapi.
            </h1>

            <p className="notes-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Buat catatan singkat, rangkum materi kuliah, dan simpan poin
              penting agar mudah dibuka lagi kapan saja.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#form-catatan"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Catatan
              </a>

              <a
                href="#daftar-catatan"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Lihat Catatan
              </a>
            </div>
          </div>

          <div className="notes-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="notes-muted text-sm text-slate-500">
                  Total catatan
                </p>

                <h2 className="notes-title mt-2 text-4xl font-bold text-slate-950">
                  {notes.length}
                </h2>
              </div>

              <div className="notes-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <FileText className="h-6 w-6" />
              </div>
            </div>

            <p className="notes-muted mt-4 text-sm leading-6 text-slate-600">
              {latestNote
                ? `Catatan terbaru: ${latestNote.title}.`
                : "Belum ada catatan. Tambahkan catatan pertama Anda."}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="notes-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data catatan...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="notes-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-indigo-500 to-violet-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="notes-muted text-sm text-slate-500">
                  Total Catatan
                </p>

                <h2 className="notes-title mt-2 text-3xl font-bold text-slate-950">
                  {notes.length}
                </h2>

                <p className="notes-muted mt-2 text-sm text-slate-500">
                  tersimpan
                </p>
              </div>

              <div className="notes-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <NotebookPen className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="notes-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-violet-500 to-fuchsia-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="notes-muted text-sm text-slate-500">
                  Hasil Filter
                </p>

                <h2 className="notes-title mt-2 text-3xl font-bold text-slate-950">
                  {filteredNotes.length}
                </h2>

                <p className="notes-muted mt-2 text-sm text-slate-500">
                  tampil
                </p>
              </div>

              <div className="notes-icon-soft-violet rounded-2xl bg-violet-50 p-3 text-violet-700">
                <Search className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="notes-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-emerald-500 to-teal-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="notes-muted text-sm text-slate-500">
                  Total Karakter
                </p>

                <h2 className="notes-title mt-2 text-3xl font-bold text-slate-950">
                  {totalCharacters}
                </h2>

                <p className="notes-muted mt-2 text-sm text-slate-500">
                  isi catatan
                </p>
              </div>

              <div className="notes-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card
          id="form-catatan"
          className="notes-card border-slate-200 bg-white/90 shadow-sm"
        >
          <CardContent className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <Plus className="h-5 w-5 text-indigo-600" />

                <h2 className="notes-title text-lg font-semibold text-slate-950">
                  Tambah Catatan
                </h2>
              </div>

              <p className="notes-muted mt-1 text-sm text-slate-500">
                Tulis ringkasan materi, ide, atau poin penting belajar.
              </p>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-4">
              <div className="grid gap-2">
                <label className="notes-title text-sm font-semibold text-slate-700">
                  Judul
                </label>

                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Contoh: Rumus turunan"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="notes-title text-sm font-semibold text-slate-700">
                  Isi Catatan
                </label>

                <textarea
                  value={form.content}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      content: event.target.value,
                    }))
                  }
                  placeholder="Catatan singkat tentang materi atau ide..."
                  rows={8}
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

                  Tambah Catatan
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

        <Card
          id="daftar-catatan"
          className="notes-card border-slate-200 bg-white/90 shadow-sm"
        >
          <CardContent className="p-6">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <NotebookPen className="h-5 w-5 text-indigo-600" />

                  <h2 className="notes-title text-lg font-semibold text-slate-950">
                    Daftar Catatan
                  </h2>
                </div>

                <p className="notes-muted mt-1 text-sm text-slate-500">
                  Cari, edit, atau hapus catatan yang sudah tersimpan.
                </p>
              </div>

              <Badge className="notes-badge-indigo bg-indigo-50 text-indigo-700">
                {filteredNotes.length} catatan
              </Badge>
            </div>

            <div className="relative mb-5">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                placeholder="Cari catatan..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              />
            </div>

            <div className="space-y-3">
              {filteredNotes.length ? (
                filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="notes-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/60"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="notes-list-title truncate text-base font-bold text-slate-950">
                            {note.title}
                          </h3>

                          <p className="notes-list-muted mt-1 text-xs text-slate-500">
                            Dibuat {formatDate(note.created_at)}
                          </p>
                        </div>

                        <Badge className="notes-badge-indigo bg-indigo-50 text-indigo-700">
                          Pribadi
                        </Badge>
                      </div>

                      <p className="notes-list-muted line-clamp-4 text-sm leading-6 text-slate-500">
                        {note.content}
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(note)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(note)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="notes-soft-card rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <NotebookPen className="mx-auto h-10 w-10 text-slate-400" />

                  <p className="notes-title mt-4 text-sm font-semibold text-slate-700">
                    Belum ada catatan
                  </p>

                  <p className="notes-muted mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Tambahkan catatan agar materi penting mudah ditemukan lagi.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {editTarget && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="notes-modal w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="notes-badge-indigo bg-indigo-50 text-indigo-700">
                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                  Edit Catatan
                </Badge>

                <h2 className="notes-title mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Catatan
                </h2>

                <p className="notes-muted mt-2 text-sm leading-6 text-slate-500">
                  Ubah judul atau isi catatan yang sudah tersimpan.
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

            <form onSubmit={handleUpdateNote} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="notes-title text-sm font-semibold text-slate-700">
                  Judul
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

              <div className="grid gap-2">
                <label className="notes-title text-sm font-semibold text-slate-700">
                  Isi Catatan
                </label>

                <textarea
                  value={editForm.content}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      content: event.target.value,
                    }))
                  }
                  rows={8}
                  className="resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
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
          <div className="notes-modal w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <h2 className="notes-title text-2xl font-bold text-slate-950">
              Hapus Catatan?
            </h2>

            <p className="notes-muted mt-2 text-sm leading-6 text-slate-500">
              Catatan{" "}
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
                onClick={handleDeleteNote}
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