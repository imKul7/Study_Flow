import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from "lucide-react"
import {
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserRole,
} from "src/api/admin"

type AdminUser = {
  id: number
  name: string
  email: string
  role: "admin" | "user"
  university?: string | null
  major?: string | null
  semester?: string | number | null
  subjects_count?: number
  tasks_count?: number
  notes_count?: number
  agendas_count?: number
  study_sessions_count?: number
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

const formatDate = (value?: string) => {
  if (!value) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value))
}

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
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

  const fetchUsers = async () => {
    try {
      setLoading(true)

      const response = await getAdminUsers()
      const data = response.data?.data || []

      setUsers(data)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return users

    return users.filter((user) => {
      return (
        user.name?.toLowerCase().includes(keyword) ||
        user.email?.toLowerCase().includes(keyword) ||
        user.role?.toLowerCase().includes(keyword) ||
        user.university?.toLowerCase().includes(keyword) ||
        user.major?.toLowerCase().includes(keyword)
      )
    })
  }, [search, users])

  const totalAdmin = users.filter((user) => user.role === "admin").length
  const totalUser = users.filter((user) => user.role === "user").length

  const handleUpdateRole = async (userId: number, role: "admin" | "user") => {
    try {
      setActionLoading(userId)

      await updateAdminUserRole(userId, { role })

      setUsers((current) =>
        current.map((user) =>
          user.id === userId
            ? {
                ...user,
                role,
              }
            : user
        )
      )

      showNotification("success", "Role pengguna berhasil diperbarui.")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteUser = async (user: AdminUser) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus pengguna "${user.name}"?\n\nSemua data milik pengguna ini juga akan terhapus.`
    )

    if (!confirmed) return

    try {
      setActionLoading(user.id)

      await deleteAdminUser(user.id)

      setUsers((current) => current.filter((item) => item.id !== user.id))

      showNotification("success", "Pengguna berhasil dihapus.")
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
            Memuat master data pengguna...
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
              <UserCog className="h-4 w-4" />
              Master Data Pengguna
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
              Kelola Pengguna StudyFlow
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Admin dapat melihat seluruh akun, mengubah role pengguna, dan
              menghapus akun beserta data miliknya.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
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

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Pengguna</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {users.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Admin</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {totalAdmin}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-200">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">User Biasa</p>
              <p className="mt-2 text-3xl font-bold text-white">{totalUser}</p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-200">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-5 shadow-xl shadow-black/10 backdrop-blur">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Daftar Pengguna</h2>
            <p className="mt-1 text-sm text-slate-400">
              Menampilkan seluruh akun yang terdaftar di StudyFlow.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, email, kampus..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Hati-hati saat menghapus user. Seluruh data milik user seperti mata
            kuliah, tugas, catatan, jadwal, dan sesi belajar akan ikut terhapus.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pengguna
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Role
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Kampus
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    Data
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
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="transition hover:bg-white/5">
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-semibold text-white">
                            {user.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            {user.email}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={actionLoading === user.id}
                          onChange={(event) =>
                            handleUpdateRole(
                              user.id,
                              event.target.value as "admin" | "user"
                            )
                          }
                          className={`rounded-2xl border px-3 py-2 text-sm font-semibold outline-none transition ${
                            user.role === "admin"
                              ? "border-indigo-400/30 bg-indigo-500/10 text-indigo-200"
                              : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                          }`}
                        >
                          <option value="admin">admin</option>
                          <option value="user">user</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-200">
                          {user.university || "-"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {user.major || "-"}{" "}
                          {user.semester ? `• Semester ${user.semester}` : ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                          <span>Tugas: {user.tasks_count ?? 0}</span>
                          <span>Catatan: {user.notes_count ?? 0}</span>
                          <span>Jadwal: {user.agendas_count ?? 0}</span>
                          <span>Sesi: {user.study_sessions_count ?? 0}</span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={actionLoading === user.id}
                          onClick={() => handleDeleteUser(user)}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {actionLoading === user.id ? (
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
                      Tidak ada data pengguna yang cocok.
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