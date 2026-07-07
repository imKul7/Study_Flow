import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Database,
  Edit3,
  GraduationCap,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  NotebookPen,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  UserRound,
  X,
} from "lucide-react"
import {
  getNotes,
  getStudySessions,
  getSubjects,
  getTasks,
  getUser,
  logout,
  updateProfile,
} from "src/api/auth"
import { getAgendas } from "src/api/agenda"
import { useUser } from "src/context/UserContext"

type AccountStats = {
  subjects: number
  tasks: number
  notes: number
  agendas: number
  focusSessions: number
}

type ModalMode = "account" | "academic" | null

type AccountForm = {
  name: string
}

type AcademicForm = {
  university: string
  major: string
  semester: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const formatDate = (date?: string | null) => {
  if (!date) return "Belum tersedia"

  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(date))
  } catch {
    return "Belum tersedia"
  }
}

const getInitial = (name?: string | null) => {
  if (!name) return "U"

  return name.charAt(0).toUpperCase()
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

export default function Profile() {
  const navigate = useNavigate()
  const { user } = useUser()
  const currentContextUser = user as any

  const [profileUser, setProfileUser] = useState<any>(currentContextUser || null)
  const [modalMode, setModalMode] = useState<ModalMode>(null)

  const [accountForm, setAccountForm] = useState<AccountForm>({
    name: "",
  })

  const [academicForm, setAcademicForm] = useState<AcademicForm>({
    university: "",
    major: "",
    semester: "",
  })

  const [stats, setStats] = useState<AccountStats>({
    subjects: 0,
    tasks: 0,
    notes: 0,
    agendas: 0,
    focusSessions: 0,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const userName = profileUser?.name || "Pengguna StudyFlow"
  const userEmail = profileUser?.email || "Email belum tersedia"
  const joinedDate = formatDate(profileUser?.created_at)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  useEffect(() => {
    if (currentContextUser) {
      setProfileUser(currentContextUser)
    }
  }, [currentContextUser])

  useEffect(() => {
    const loadAccountStats = async () => {
      try {
        const [subjectsRes, tasksRes, notesRes, agendasRes, sessionsRes] =
          await Promise.all([
            getSubjects(),
            getTasks(),
            getNotes(),
            getAgendas(),
            getStudySessions(),
          ])

        setStats({
          subjects: Array.isArray(subjectsRes.data) ? subjectsRes.data.length : 0,
          tasks: Array.isArray(tasksRes.data) ? tasksRes.data.length : 0,
          notes: Array.isArray(notesRes.data) ? notesRes.data.length : 0,
          agendas: Array.isArray(agendasRes)
            ? agendasRes.length
            : Array.isArray(agendasRes?.data)
              ? agendasRes.data.length
              : 0,
          focusSessions: Array.isArray(sessionsRes.data)
            ? sessionsRes.data.length
            : 0,
        })
      } catch (error) {
        console.error("Gagal memuat statistik akun:", error)
      } finally {
        setLoading(false)
      }
    }

    loadAccountStats()
  }, [])

  const profileCompletion = useMemo(() => {
    const fields = [
      profileUser?.name,
      profileUser?.email,
      profileUser?.university,
      profileUser?.major,
      profileUser?.semester,
    ]

    const filledFields = fields.filter(Boolean).length

    return Math.round((filledFields / fields.length) * 100)
  }, [profileUser])

  const openAccountModal = () => {
    setAccountForm({
      name: profileUser?.name || "",
    })

    setModalMode("account")
  }

  const openAcademicModal = () => {
    setAcademicForm({
      university: profileUser?.university || "",
      major: profileUser?.major || "",
      semester: profileUser?.semester ? String(profileUser.semester) : "",
    })

    setModalMode("academic")
  }

  const closeModal = () => {
    setModalMode(null)
  }

  const handleAccountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setAccountForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleAcademicChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target

    setAcademicForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSaveAccount = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedName = accountForm.name.trim()

    if (!cleanedName) {
      showNotification("error", "Nama wajib diisi")
      return
    }

    try {
      setSaving(true)

      await updateProfile({
        name: cleanedName,
        university: profileUser?.university || null,
        major: profileUser?.major || null,
        semester: profileUser?.semester ? Number(profileUser.semester) : null,
      })

      const freshUser = await getUser()

      setProfileUser(freshUser.data)
      closeModal()
      showNotification("success", "Informasi akun berhasil diperbarui")

      setTimeout(() => {
        window.location.reload()
      }, 700)
    } catch (error) {
      console.error("Gagal memperbarui informasi akun:", error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAcademic = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedUniversity = academicForm.university.trim()
    const cleanedMajor = academicForm.major.trim()
    const cleanedSemester = academicForm.semester
      ? Number(academicForm.semester)
      : null

    if (cleanedSemester !== null && (cleanedSemester < 1 || cleanedSemester > 14)) {
      showNotification("error", "Semester harus berada di antara 1 sampai 14")
      return
    }

    try {
      setSaving(true)

      await updateProfile({
        name: profileUser?.name || "Pengguna StudyFlow",
        university: cleanedUniversity || null,
        major: cleanedMajor || null,
        semester: cleanedSemester,
      })

      const freshUser = await getUser()

      setProfileUser(freshUser.data)
      closeModal()
      showNotification("success", "Informasi akademik berhasil diperbarui")
    } catch (error) {
      console.error("Gagal memperbarui informasi akademik:", error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      localStorage.removeItem("token")
      localStorage.removeItem("auth_token")
      navigate("/login")
    }
  }

  const statCards = [
    {
      label: "Mata Kuliah",
      value: stats.subjects,
      detail: "aktif tersimpan",
      icon: BookOpen,
      color: "bg-indigo-50 text-indigo-700",
      gradient: "from-indigo-500 to-violet-500",
    },
    {
      label: "Tugas",
      value: stats.tasks,
      detail: "data akademik",
      icon: Target,
      color: "bg-rose-50 text-rose-700",
      gradient: "from-rose-500 to-orange-500",
    },
    {
      label: "Jadwal",
      value: stats.agendas,
      detail: "agenda harian",
      icon: CalendarDays,
      color: "bg-blue-50 text-blue-700",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      label: "Catatan",
      value: stats.notes,
      detail: "materi belajar",
      icon: NotebookPen,
      color: "bg-emerald-50 text-emerald-700",
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      label: "Fokus",
      value: stats.focusSessions,
      detail: "sesi belajar",
      icon: Timer,
      color: "bg-amber-50 text-amber-700",
      gradient: "from-amber-500 to-orange-500",
    },
  ]

  return (
    <div className="space-y-6">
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

      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_24px_80px_-40px_rgba(15,23,42,0.75)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative">
              <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-5xl font-bold text-white shadow-lg shadow-indigo-900/40">
                {getInitial(userName)}
              </div>

              <div className="absolute -bottom-2 -right-2 rounded-full border-4 border-slate-950 bg-emerald-500 p-1.5 text-white">
                <BadgeCheck className="h-4 w-4" />
              </div>
            </div>

            <div>
              <Badge className="mb-3 bg-white/10 text-indigo-100 ring-1 ring-white/10">
                <Sparkles className="mr-1 h-3.5 w-3.5" />
                Profil Akun
              </Badge>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {userName}
              </h1>

              <p className="mt-2 text-sm text-slate-300">{userEmail}</p>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                Kelola identitas akun, informasi akademik, keamanan, serta lihat
                ringkasan aktivitas StudyFlow dalam satu halaman.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={openAccountModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              <Edit3 className="h-4 w-4" />
              Edit Nama
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {statCards.map((item) => {
          const Icon = item.icon

          return (
            <Card
              key={item.label}
              className="group overflow-hidden border-slate-200 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70"
            >
              <CardContent className="relative p-5">
                <div
                  className={`absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br ${item.gradient} opacity-10 transition group-hover:opacity-20`}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">{item.label}</p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-950">
                      {loading ? "..." : item.value}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      {item.detail}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-3 ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card className="border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <UserRound className="h-5 w-5 text-indigo-600" />

                  <h2 className="text-lg font-semibold text-slate-950">
                    Informasi Akun
                  </h2>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Bagian ini hanya untuk identitas akun utama.
                </p>
              </div>

              <button
                type="button"
                onClick={openAccountModal}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Edit3 className="h-4 w-4" />
                Edit Nama
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Nama Lengkap</p>
                    <h3 className="mt-1 text-base font-bold text-slate-950">
                      {userName}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <Mail className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-slate-500">Email</p>
                    <h3 className="mt-1 truncate text-base font-bold text-slate-950">
                      {userEmail}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Email tidak diedit dari halaman ini.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-violet-50 p-3 text-violet-700">
                    <CalendarDays className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Tanggal Bergabung</p>
                    <h3 className="mt-1 text-base font-bold text-slate-950">
                      {joinedDate}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    Kelengkapan profil
                  </span>

                  <span className="font-semibold text-indigo-700">
                    {profileCompletion}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Lengkapi data akademik agar profil StudyFlow terlihat lebih
                  informatif.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-6 flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />

              <h2 className="text-lg font-semibold text-slate-950">
                Aktivitas & Keamanan
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    Akun terdaftar
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Akun sudah aktif dan dapat digunakan untuk menyimpan data
                    belajar.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Database className="mt-0.5 h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    Data tersimpan di backend
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Tugas, jadwal, catatan, mata kuliah, dan sesi fokus
                    tersinkron dengan database aplikasi.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    Token autentikasi aktif
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Sesi login sedang aktif pada perangkat ini.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-3xl bg-slate-950 p-5 text-white">
              <p className="text-sm font-semibold text-indigo-200">
                Tips Keamanan
              </p>

              <div className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
                <p>• Jangan membagikan password akun kepada siapa pun.</p>
                <p>• Logout setelah memakai aplikasi di perangkat umum.</p>
                <p>• Pastikan email akun selalu benar dan aktif.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="border-slate-200 bg-white/90 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-indigo-600" />

              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Informasi Akademik
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Bagian ini khusus untuk data kampus dan perkuliahan.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAcademicModal}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Edit3 className="h-4 w-4" />
              Edit Akademik
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-indigo-600" />
                <p className="text-sm text-slate-500">Universitas</p>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-950">
                {profileUser?.university || "Belum diisi"}
              </h3>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <p className="text-sm text-slate-500">Jurusan</p>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-950">
                {profileUser?.major || "Belum diisi"}
              </h3>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-5 w-5 text-violet-600" />
                <p className="text-sm text-slate-500">Semester</p>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-950">
                {profileUser?.semester
                  ? `Semester ${profileUser.semester}`
                  : "Belum diisi"}
              </h3>
            </div>
          </div>
        </CardContent>
      </Card>

      {modalMode === "account" && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="bg-indigo-50 text-indigo-700">
                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                  Edit Informasi Akun
                </Badge>

                <h2 className="mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Nama Akun
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Bagian ini hanya mengubah nama akun. Email tetap menggunakan
                  email saat registrasi.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-2xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700">
                  Nama Lengkap
                </label>

                <input
                  name="name"
                  value={accountForm.name}
                  onChange={handleAccountChange}
                  placeholder="Masukkan nama lengkap"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Email</p>
                <p className="mt-1 text-sm font-semibold text-slate-950">
                  {userEmail}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Email tidak diubah dari form ini agar identitas login tetap
                  aman.
                </p>
              </div>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  {saving ? "Menyimpan..." : "Simpan Nama"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode === "academic" && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="bg-indigo-50 text-indigo-700">
                  <GraduationCap className="mr-1 h-3.5 w-3.5" />
                  Edit Informasi Akademik
                </Badge>

                <h2 className="mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Data Akademik
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Bagian ini hanya mengubah universitas, jurusan, dan semester.
                  Nama akun tidak ikut berubah.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-2xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAcademic} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700">
                  Universitas
                </label>

                <input
                  name="university"
                  value={academicForm.university}
                  onChange={handleAcademicChange}
                  placeholder="Contoh: Institut Teknologi Bandung"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700">
                  Jurusan
                </label>

                <input
                  name="major"
                  value={academicForm.major}
                  onChange={handleAcademicChange}
                  placeholder="Contoh: Teknik Informatika"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700">
                  Semester
                </label>

                <select
                  name="semester"
                  value={academicForm.semester}
                  onChange={handleAcademicChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                >
                  <option value="">Pilih semester</option>
                  {Array.from({ length: 14 }).map((_, index) => {
                    const semester = index + 1

                    return (
                      <option key={semester} value={semester}>
                        Semester {semester}
                      </option>
                    )
                  })}
                </select>
              </div>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  {saving ? "Menyimpan..." : "Simpan Akademik"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}