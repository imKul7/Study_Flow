import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  CalendarDays,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  User,
} from "lucide-react"
import { deleteAdminNote, getAdminNotes } from "src/api/admin"

type AdminNote = {
  id: number
  user_id?: number
  user_name?: string | null
  user_email?: string | null
  title?: string | null
  name?: string | null
  content?: string | null
  body?: string | null
  note?: string | null
  description?: string | null
  category?: string | null
  tag?: string | null
  color?: string | null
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

const getNoteTitle = (note: AdminNote) => {
  return note.title || note.name || "Tanpa judul catatan"
}

const getNoteContent = (note: AdminNote) => {
  return (
    note.content ||
    note.body ||
    note.note ||
    note.description ||
    "Tidak ada isi catatan."
  )
}

const getNoteCategory = (note: AdminNote) => {
  return note.category || note.tag || "Umum"
}

const truncateText = (value: string, maxLength = 120) => {
  if (value.length <= maxLength) return value

  return `${value.slice(0, maxLength)}...`
}

export default function AdminNotes() {
  const [notes, setNotes] = useState<AdminNote[]>([])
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

  const fetchNotes = async () => {
    try {
      setLoading(true)

      const response = await getAdminNotes()
      const data = response.data?.data || []

      setNotes(data)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotes()
  }, [])

  const filteredNotes = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return notes

    return notes.filter((note) => {
      return (
        getNoteTitle(note).toLowerCase().includes(keyword) ||
        getNoteContent(note).toLowerCase().includes(keyword) ||
        getNoteCategory(note).toLowerCase().includes(keyword) ||
        note.user_name?.toLowerCase().includes(keyword) ||
        note.user_email?.toLowerCase().includes(keyword)
      )
    })
  }, [search, notes])

  const notesWithUser = notes.filter((note) => note.user_id).length
  const notesWithoutUser = notes.length - notesWithUser
  const totalCategories = new Set(notes.map((note) => getNoteCategory(note)))
    .size

  const handleDeleteNote = async (note: AdminNote) => {
    const noteTitle = getNoteTitle(note)

    const confirmed = window.confirm(
      `Yakin ingin menghapus catatan "${noteTitle}"?\n\nData catatan ini akan dihapus dari master data.`
    )

    if (!confirmed) return

    try {
      setActionLoading(note.id)

      await deleteAdminNote(note.id)

      setNotes((current) => current.filter((item) => item.id !== note.id))

      showNotification("success", "Data catatan berhasil dihapus.")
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
            Memuat master data catatan...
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
              <FileText className="h-4 w-4" />
              Master Data Catatan
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Kelola Catatan StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Admin dapat melihat seluruh catatan dari semua pengguna, memantau
              kategori, isi ringkas catatan, dan menghapus data yang tidak
              diperlukan.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchNotes}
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
              <p className="text-sm text-slate-400">Total Catatan</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {notes.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
              <FileText className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Memiliki Pemilik</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {notesWithUser}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-200">
              <User className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Tanpa Pemilik</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {notesWithoutUser}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600/20 text-amber-200">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Kategori</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalCategories}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-200">
              <Tag className="h-6 w-6" />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Daftar Catatan</h2>
            <p className="mt-1 text-sm text-slate-400">
              Menampilkan seluruh catatan dari semua pengguna.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, isi, kategori, user..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Menghapus catatan dari admin akan menghapus data catatan tersebut
            dari akun pengguna terkait.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Catatan
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Kategori
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Isi Ringkas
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
                {filteredNotes.length > 0 ? (
                  filteredNotes.map((note) => (
                    <tr key={note.id} className="transition hover:bg-white/5">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
                            <FileText className="h-5 w-5" />
                          </div>

                          <div>
                            <p className="font-semibold text-white">
                              {getNoteTitle(note)}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {note.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-200">
                          <Tag className="h-3.5 w-3.5" />
                          {getNoteCategory(note)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-md text-sm leading-6 text-slate-300">
                          {truncateText(getNoteContent(note))}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-slate-200">
                            <User className="h-4 w-4" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-white">
                              {note.user_name || "-"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {note.user_email || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                        <div className="inline-flex items-center gap-2">
                          <CalendarDays className="h-4 w-4" />
                          {formatDateTime(note.created_at)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={actionLoading === note.id}
                          onClick={() => handleDeleteNote(note)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actionLoading === note.id ? (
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
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-slate-400"
                    >
                      Tidak ada data catatan yang cocok.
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