import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from "src/api/auth"

type Subject = {
  id: number
  name: string
  created_at?: string
  updated_at?: string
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

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectName, setSubjectName] = useState("")
  const [searchKeyword, setSearchKeyword] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [editTarget, setEditTarget] = useState<Subject | null>(null)
  const [editName, setEditName] = useState("")

  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const loadSubjects = async () => {
    try {
      setLoading(true)

      const res = await getSubjects()

      setSubjects(
        (res.data || []).map((subject: any) => ({
          id: subject.id,
          name: subject.name,
          created_at: subject.created_at,
          updated_at: subject.updated_at,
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
    loadSubjects()
  }, [])

  const filteredSubjects = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase()

    if (!keyword) return subjects

    return subjects.filter((subject) =>
      subject.name.toLowerCase().includes(keyword)
    )
  }, [subjects, searchKeyword])

  const latestSubject = subjects[0] || null

  const handleCreateSubject = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedName = subjectName.trim()

    if (!cleanedName) {
      showNotification("error", "Nama mata kuliah wajib diisi")
      return
    }

    const isDuplicate = subjects.some(
      (subject) => subject.name.toLowerCase() === cleanedName.toLowerCase()
    )

    if (isDuplicate) {
      showNotification("error", "Mata kuliah ini sudah ada")
      return
    }

    try {
      setSubmitting(true)

      const res = await createSubject({
        name: cleanedName,
      })

      const newSubject = res.data

      setSubjects((current) => [
        {
          id: newSubject.id,
          name: newSubject.name,
          created_at: newSubject.created_at,
          updated_at: newSubject.updated_at,
        },
        ...current,
      ])

      setSubjectName("")
      showNotification("success", "Mata kuliah berhasil ditambahkan")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (subject: Subject) => {
    setEditTarget(subject)
    setEditName(subject.name)
  }

  const closeEditModal = () => {
    setEditTarget(null)
    setEditName("")
  }

  const handleUpdateSubject = async (event: FormEvent) => {
    event.preventDefault()

    if (!editTarget) return

    const cleanedName = editName.trim()

    if (!cleanedName) {
      showNotification("error", "Nama mata kuliah wajib diisi")
      return
    }

    const isDuplicate = subjects.some(
      (subject) =>
        subject.id !== editTarget.id &&
        subject.name.toLowerCase() === cleanedName.toLowerCase()
    )

    if (isDuplicate) {
      showNotification("error", "Nama mata kuliah sudah digunakan")
      return
    }

    try {
      setSubmitting(true)

      await updateSubject(editTarget.id, {
        name: cleanedName,
      })

      setSubjects((current) =>
        current.map((subject) =>
          subject.id === editTarget.id
            ? {
                ...subject,
                name: cleanedName,
              }
            : subject
        )
      )

      closeEditModal()
      showNotification("success", "Mata kuliah berhasil diperbarui")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteSubject = async () => {
    if (!deleteTarget) return

    try {
      setSubmitting(true)

      await deleteSubject(deleteTarget.id)

      setSubjects((current) =>
        current.filter((subject) => subject.id !== deleteTarget.id)
      )

      setDeleteTarget(null)
      showNotification("success", "Mata kuliah berhasil dihapus")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="subjects-page space-y-6">
      <style>
        {`
          body.studyflow-dark .subjects-hero,
          body.studyflow-dark .subjects-card,
          body.studyflow-dark .subjects-soft-card,
          body.studyflow-dark .subjects-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .subjects-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .subjects-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .subjects-title,
          body.studyflow-dark .subjects-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .subjects-muted,
          body.studyflow-dark .subjects-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .subjects-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .subjects-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .subjects-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .subjects-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .subjects-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
            border-color: rgba(129, 140, 248, 0.3) !important;
          }

          body.studyflow-dark .subjects-modal {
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

      <section className="subjects-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <BookOpen className="h-4 w-4" />
              Mata Kuliah Anda
            </div>

            <h1 className="subjects-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Kelola daftar mata kuliah dengan lebih rapi.
            </h1>

            <p className="subjects-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Tambahkan, edit, dan rapikan mata kuliah agar tugas, catatan, dan
              aktivitas belajar lebih mudah dipantau.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#form-mata-kuliah"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Tambah Mata Kuliah
              </a>

              <a
                href="#daftar-mata-kuliah"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                Lihat Daftar
              </a>
            </div>
          </div>

          <div className="subjects-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="subjects-muted text-sm text-slate-500">
                  Total mata kuliah
                </p>

                <h2 className="subjects-title mt-2 text-4xl font-bold text-slate-950">
                  {subjects.length}
                </h2>
              </div>

              <div className="subjects-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <GraduationCap className="h-6 w-6" />
              </div>
            </div>

            <p className="subjects-muted mt-4 text-sm leading-6 text-slate-600">
              {latestSubject
                ? `Terakhir ditambahkan: ${latestSubject.name}.`
                : "Belum ada mata kuliah. Tambahkan mata kuliah pertama Anda."}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="subjects-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data mata kuliah...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="subjects-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-indigo-500 to-violet-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="subjects-muted text-sm text-slate-500">
                  Mata Kuliah
                </p>

                <h2 className="subjects-title mt-2 text-3xl font-bold text-slate-950">
                  {subjects.length}
                </h2>

                <p className="subjects-muted mt-2 text-sm text-slate-500">
                  aktif tersimpan
                </p>
              </div>

              <div className="subjects-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="subjects-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-blue-500 to-cyan-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="subjects-muted text-sm text-slate-500">
                  Hasil Filter
                </p>

                <h2 className="subjects-title mt-2 text-3xl font-bold text-slate-950">
                  {filteredSubjects.length}
                </h2>

                <p className="subjects-muted mt-2 text-sm text-slate-500">
                  tampil di daftar
                </p>
              </div>

              <div className="subjects-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
                <Search className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="subjects-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-emerald-500 to-teal-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="subjects-muted text-sm text-slate-500">
                  Status Data
                </p>

                <h2 className="subjects-title mt-2 text-3xl font-bold text-slate-950">
                  Aktif
                </h2>

                <p className="subjects-muted mt-2 text-sm text-slate-500">
                  tersimpan di backend
                </p>
              </div>

              <div className="subjects-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card
          id="form-mata-kuliah"
          className="subjects-card border-slate-200 bg-white/90 shadow-sm"
        >
          <CardContent className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <Plus className="h-5 w-5 text-indigo-600" />

                <h2 className="subjects-title text-lg font-semibold text-slate-950">
                  Tambah Mata Kuliah
                </h2>
              </div>

              <p className="subjects-muted mt-1 text-sm text-slate-500">
                Simpan mata kuliah yang sedang Anda ambil agar dashboard lebih
                informatif.
              </p>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div className="grid gap-2">
                <label className="subjects-title text-sm font-semibold text-slate-700">
                  Nama Mata Kuliah
                </label>

                <input
                  value={subjectName}
                  onChange={(event) => setSubjectName(event.target.value)}
                  placeholder="Contoh: Pemrograman Web"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}

                {submitting ? "Menyimpan..." : "Tambah Mata Kuliah"}
              </button>
            </form>

            <div className="subjects-soft-card mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 text-indigo-600" />

                <div>
                  <p className="subjects-title text-sm font-semibold text-slate-950">
                    Tips Penggunaan
                  </p>

                  <p className="subjects-muted mt-2 text-sm leading-6 text-slate-500">
                    Gunakan nama mata kuliah yang singkat dan konsisten, misalnya
                    “Basis Data”, “Kalkulus”, atau “Jaringan Komputer”.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          id="daftar-mata-kuliah"
          className="subjects-card border-slate-200 bg-white/90 shadow-sm"
        >
          <CardContent className="p-6">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <Layers className="h-5 w-5 text-indigo-600" />

                  <h2 className="subjects-title text-lg font-semibold text-slate-950">
                    Daftar Mata Kuliah
                  </h2>
                </div>

                <p className="subjects-muted mt-1 text-sm text-slate-500">
                  Cari, edit, atau hapus mata kuliah yang sudah tersimpan.
                </p>
              </div>

              <Badge className="subjects-badge-indigo bg-indigo-50 text-indigo-700">
                {filteredSubjects.length} ditampilkan
              </Badge>
            </div>

            <div className="relative mb-5">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                placeholder="Cari mata kuliah..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
              />
            </div>

            <div className="space-y-3">
              {filteredSubjects.length ? (
                filteredSubjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="subjects-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/60"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="subjects-icon-soft-indigo flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
                          <BookOpen className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="subjects-list-title truncate text-base font-bold text-slate-950">
                            {subject.name}
                          </h3>

                          <p className="subjects-list-muted mt-1 text-sm text-slate-500">
                            Ditambahkan {formatDate(subject.created_at)}
                          </p>

                          <Badge className="subjects-badge-indigo mt-3 bg-indigo-50 text-indigo-700">
                            Mata kuliah aktif
                          </Badge>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(subject)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(subject)}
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
                <div className="subjects-soft-card rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <BookOpen className="mx-auto h-10 w-10 text-slate-400" />

                  <p className="subjects-title mt-4 text-sm font-semibold text-slate-700">
                    Belum ada mata kuliah
                  </p>

                  <p className="subjects-muted mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Tambahkan mata kuliah agar data akademik lebih mudah
                    dipantau dari dashboard.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {editTarget && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="subjects-modal w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="subjects-badge-indigo bg-indigo-50 text-indigo-700">
                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                  Edit Mata Kuliah
                </Badge>

                <h2 className="subjects-title mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Nama Mata Kuliah
                </h2>

                <p className="subjects-muted mt-2 text-sm leading-6 text-slate-500">
                  Ubah nama mata kuliah agar daftar akademik tetap rapi dan
                  mudah dicari.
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

            <form onSubmit={handleUpdateSubject} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="subjects-title text-sm font-semibold text-slate-700">
                  Nama Mata Kuliah
                </label>

                <input
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  placeholder="Masukkan nama mata kuliah"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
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

                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="subjects-modal w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <h2 className="subjects-title text-2xl font-bold text-slate-950">
              Hapus Mata Kuliah?
            </h2>

            <p className="subjects-muted mt-2 text-sm leading-6 text-slate-500">
              Mata kuliah{" "}
              <span className="font-semibold text-slate-950">
                {deleteTarget.name}
              </span>{" "}
              akan dihapus dari daftar. Tindakan ini tidak bisa dibatalkan.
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
                onClick={handleDeleteSubject}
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