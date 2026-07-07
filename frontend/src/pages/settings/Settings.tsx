import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Database,
  Edit3,
  GraduationCap,
  LogOut,
  Mail,
  Moon,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  Sun,
  User,
  X,
} from "lucide-react"
import { logout } from "src/api/auth"
import api from "src/api/axios"
import { useUser } from "src/context/UserContext"
import {
  applyStudyFlowTheme,
  getStudyFlowTheme,
  setStudyFlowTheme,
} from "src/lib/theme"

type ProfileData = {
  name: string
  email: string
  university: string
  major: string
  semester: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const PROFILE_STORAGE_KEY = "studyflow_profile_data"
const NOTIFICATION_STORAGE_KEY = "studyflow-notifications"

const semesterOptions = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
]

const getDefaultProfile = (user: any): ProfileData => {
  const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY)

  if (savedProfile) {
    try {
      const parsedProfile = JSON.parse(savedProfile)

      return {
        name: parsedProfile.name || user?.name || "Mahasiswa StudyFlow",
        email: parsedProfile.email || user?.email || "email@studyflow.com",
        university: parsedProfile.university || "Belum diisi",
        major: parsedProfile.major || "Belum diisi",
        semester: parsedProfile.semester || "Semester 1",
      }
    } catch {
      return {
        name: user?.name || "Mahasiswa StudyFlow",
        email: user?.email || "email@studyflow.com",
        university: "Belum diisi",
        major: "Belum diisi",
        semester: "Semester 1",
      }
    }
  }

  return {
    name: user?.name || "Mahasiswa StudyFlow",
    email: user?.email || "email@studyflow.com",
    university: user?.university || "Belum diisi",
    major: user?.major || "Belum diisi",
    semester: user?.semester || "Semester 1",
  }
}

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) return error.response.data.message

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]

    if (Array.isArray(firstError)) return firstError[0]
  }

  return "Terjadi kesalahan. Coba lagi beberapa saat."
}

export default function Settings() {
  const navigate = useNavigate()
  const userContext = useUser() as any
  const user = userContext?.user

  const [profile, setProfile] = useState<ProfileData>(() =>
    getDefaultProfile(user)
  )

  const [editForm, setEditForm] = useState<ProfileData>(() =>
    getDefaultProfile(user)
  )

  const [showEditModal, setShowEditModal] = useState(false)
  const [darkMode, setDarkMode] = useState(() => getStudyFlowTheme())
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem(NOTIFICATION_STORAGE_KEY) !== "off"
  )
  const [saving, setSaving] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  useEffect(() => {
    const activeDarkMode = applyStudyFlowTheme()

    setDarkMode(activeDarkMode)
  }, [])

  useEffect(() => {
    const handleStorageThemeChange = () => {
      const activeDarkMode = applyStudyFlowTheme()

      setDarkMode(activeDarkMode)
    }

    window.addEventListener("storage", handleStorageThemeChange)

    return () => {
      window.removeEventListener("storage", handleStorageThemeChange)
    }
  }, [])

  useEffect(() => {
    const nextProfile = getDefaultProfile(user)

    setProfile(nextProfile)
    setEditForm(nextProfile)
  }, [user])

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const initials = useMemo(() => {
    return profile.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item[0])
      .join("")
      .toUpperCase()
  }, [profile.name])

  const profileCompleteness = useMemo(() => {
    const fields = [
      profile.name,
      profile.email,
      profile.university,
      profile.major,
      profile.semester,
    ]

    const filled = fields.filter((field) => {
      return field && field !== "Belum diisi"
    }).length

    return Math.round((filled / fields.length) * 100)
  }, [profile])

  const openEditModal = () => {
    setEditForm(profile)
    setShowEditModal(true)
  }

  const closeEditModal = () => {
    setShowEditModal(false)
    setEditForm(profile)
  }

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault()

    const cleanedProfile: ProfileData = {
      name: editForm.name.trim(),
      email: profile.email,
      university: editForm.university.trim(),
      major: editForm.major.trim(),
      semester: editForm.semester,
    }

    if (!cleanedProfile.name) {
      showNotification("error", "Nama lengkap wajib diisi")
      return
    }

    if (!cleanedProfile.university) {
      showNotification("error", "Universitas wajib diisi")
      return
    }

    if (!cleanedProfile.major) {
      showNotification("error", "Jurusan wajib diisi")
      return
    }

    try {
      setSaving(true)

      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleanedProfile))
      setProfile(cleanedProfile)

      userContext?.setUser?.({
        ...user,
        name: cleanedProfile.name,
        university: cleanedProfile.university,
        major: cleanedProfile.major,
        semester: cleanedProfile.semester,
      })

      try {
        await api.put("/user/profile", {
          name: cleanedProfile.name,
          university: cleanedProfile.university,
          major: cleanedProfile.major,
          semester: cleanedProfile.semester,
        })
      } catch (error) {
        console.info(
          "Profil disimpan lokal. Endpoint backend profil belum tersedia.",
          error
        )
      }

      setShowEditModal(false)
      showNotification("success", "Profil berhasil diperbarui")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleDarkMode = () => {
    const nextValue = !darkMode

    setDarkMode(nextValue)
    setStudyFlowTheme(nextValue)
  }

  const handleToggleNotifications = () => {
    const nextValue = !notificationsEnabled

    setNotificationsEnabled(nextValue)
    localStorage.setItem(NOTIFICATION_STORAGE_KEY, nextValue ? "on" : "off")
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.info("Logout request selesai dengan fallback lokal.", error)
    } finally {
      localStorage.removeItem("token")
      localStorage.removeItem("auth_token")
      localStorage.removeItem("access_token")
      navigate("/login")
    }
  }

  return (
    <div className="settings-page space-y-6">
      <style>
        {`
          body.studyflow-dark .settings-hero,
          body.studyflow-dark .settings-card,
          body.studyflow-dark .settings-soft-card,
          body.studyflow-dark .settings-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .settings-hero {
            background:
              radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .settings-hero-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .settings-title,
          body.studyflow-dark .settings-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .settings-muted,
          body.studyflow-dark .settings-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .settings-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .settings-modal {
            background-color: #0f172a !important;
            color: #e5e7eb !important;
            border: 1px solid rgba(148, 163, 184, 0.24) !important;
          }

          body.studyflow-dark .settings-input {
            background-color: #111827 !important;
            border-color: rgba(148, 163, 184, 0.28) !important;
            color: #f8fafc !important;
          }

          body.studyflow-dark .settings-input::placeholder {
            color: #94a3b8 !important;
          }

          body.studyflow-dark .settings-input:focus {
            background-color: #0f172a !important;
            border-color: rgba(129, 140, 248, 0.65) !important;
          }

          body.studyflow-dark .settings-secondary-button {
            background-color: #111827 !important;
            border-color: rgba(148, 163, 184, 0.28) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .settings-secondary-button:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.45) !important;
            color: #f8fafc !important;
          }

          body.studyflow-dark .settings-danger-button {
            background-color: rgba(244, 63, 94, 0.12) !important;
            border-color: rgba(244, 63, 94, 0.25) !important;
            color: #fecdd3 !important;
          }

          body.studyflow-dark .settings-danger-button:hover {
            background-color: rgba(244, 63, 94, 0.18) !important;
          }

          body.studyflow-dark .settings-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .settings-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .settings-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .settings-icon-soft-violet {
            background-color: rgba(139, 92, 246, 0.16) !important;
            color: #ddd6fe !important;
          }

          body.studyflow-dark .settings-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .settings-badge-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .settings-security-box {
            background: linear-gradient(135deg, #020617 0%, #0f172a 52%, #1e1b4b 100%) !important;
            border: 1px solid rgba(129, 140, 248, 0.25) !important;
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

      <section className="settings-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <SettingsIcon className="h-4 w-4" />
              Pengaturan Akun
            </div>

            <h1 className="settings-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Kelola profil dan preferensi StudyFlow Anda.
            </h1>

            <p className="settings-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Perbarui identitas akun, data akademik, tema tampilan,
              notifikasi, dan keamanan akun dalam satu halaman yang rapi.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Edit3 className="h-4 w-4" />
                Edit Profil
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="settings-danger-button inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>

          <div className="settings-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="settings-muted text-sm text-slate-500">
                  Kelengkapan profil
                </p>

                <h2 className="settings-title mt-2 text-4xl font-bold text-slate-950">
                  {profileCompleteness}%
                </h2>
              </div>

              <div className="settings-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <User className="h-6 w-6" />
              </div>
            </div>

            <Progress value={profileCompleteness} className="mt-5 h-2" />

            <p className="settings-muted mt-4 text-sm leading-6 text-slate-600">
              Profil lengkap membantu tampilan akun StudyFlow terlihat lebih
              informatif.
            </p>
          </div>
        </div>
      </section>

      <section className="settings-card rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-indigo-600 to-cyan-500 text-3xl font-bold text-white shadow-lg shadow-indigo-200/60">
              {initials || "S"}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="settings-title text-2xl font-bold text-slate-950">
                  {profile.name}
                </h2>

                <Badge className="settings-badge-emerald bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  Aktif
                </Badge>
              </div>

              <p className="settings-muted mt-1 text-sm text-slate-500">
                {profile.email}
              </p>

              <p className="settings-muted mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Profil akun ini digunakan untuk mengelola data belajar, tugas,
                jadwal harian, catatan, mata kuliah, dan sesi fokus StudyFlow.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="settings-secondary-button inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Edit3 className="h-4 w-4" />
            Edit Profil
          </button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="settings-card rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="settings-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
              <User className="h-5 w-5" />
            </div>

            <div>
              <p className="settings-muted text-sm text-slate-500">Nama</p>
              <p className="settings-title mt-1 font-bold text-slate-950">
                {profile.name}
              </p>
            </div>
          </div>
        </div>

        <div className="settings-card rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="settings-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
              <Mail className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="settings-muted text-sm text-slate-500">Email</p>
              <p className="settings-title mt-1 truncate font-bold text-slate-950">
                {profile.email}
              </p>
            </div>
          </div>
        </div>

        <div className="settings-card rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="settings-icon-soft-violet rounded-2xl bg-violet-50 p-3 text-violet-700">
              <GraduationCap className="h-5 w-5" />
            </div>

            <div>
              <p className="settings-muted text-sm text-slate-500">Semester</p>
              <p className="settings-title mt-1 font-bold text-slate-950">
                {profile.semester}
              </p>
            </div>
          </div>
        </div>

        <div className="settings-card rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="settings-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <div>
              <p className="settings-muted text-sm text-slate-500">Keamanan</p>
              <p className="settings-title mt-1 font-bold text-slate-950">
                Token aktif
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className="settings-card rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-sm">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-indigo-600" />

                  <h2 className="settings-title text-lg font-semibold text-slate-950">
                    Informasi Akun
                  </h2>
                </div>

                <p className="settings-muted mt-1 text-sm text-slate-500">
                  Data utama yang digunakan untuk identitas StudyFlow.
                </p>
              </div>

              <button
                type="button"
                onClick={openEditModal}
                className="settings-secondary-button inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Edit3 className="h-4 w-4" />
                Edit
              </button>
            </div>

            <div className="space-y-4">
              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center gap-4">
                  <div className="settings-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                    <User className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="settings-muted text-sm text-slate-500">
                      Nama Lengkap
                    </p>

                    <p className="settings-title mt-1 font-bold text-slate-950">
                      {profile.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center gap-4">
                  <div className="settings-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <Mail className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="settings-muted text-sm text-slate-500">
                      Email
                    </p>

                    <p className="settings-title mt-1 truncate font-bold text-slate-950">
                      {profile.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="settings-soft-card rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <p className="settings-title font-semibold text-slate-950">
                    Kelengkapan profil
                  </p>

                  <p className="font-bold text-indigo-600">
                    {profileCompleteness}%
                  </p>
                </div>

                <Progress value={profileCompleteness} className="h-2" />

                <p className="settings-muted mt-4 text-sm leading-6 text-slate-500">
                  Lengkapi data akademik agar profil StudyFlow terlihat lebih
                  informatif.
                </p>
              </div>
            </div>
          </section>

          <section className="settings-card rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-sm">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-indigo-600" />

                  <h2 className="settings-title text-lg font-semibold text-slate-950">
                    Informasi Akademik
                  </h2>
                </div>

                <p className="settings-muted mt-1 text-sm text-slate-500">
                  Identitas akademik yang ditampilkan pada profil akun.
                </p>
              </div>

              <button
                type="button"
                onClick={openEditModal}
                className="settings-secondary-button inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Edit3 className="h-4 w-4" />
                Edit Akademik
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <CalendarDays className="h-5 w-5 text-indigo-600" />

                <p className="settings-muted mt-4 text-sm text-slate-500">
                  Universitas
                </p>

                <p className="settings-title mt-1 font-bold text-slate-950">
                  {profile.university}
                </p>
              </div>

              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <BookOpen className="h-5 w-5 text-blue-600" />

                <p className="settings-muted mt-4 text-sm text-slate-500">
                  Jurusan
                </p>

                <p className="settings-title mt-1 font-bold text-slate-950">
                  {profile.major}
                </p>
              </div>

              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <GraduationCap className="h-5 w-5 text-violet-600" />

                <p className="settings-muted mt-4 text-sm text-slate-500">
                  Semester
                </p>

                <p className="settings-title mt-1 font-bold text-slate-950">
                  {profile.semester}
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="settings-card rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-sm">
            <div className="mb-5">
              <div className="flex items-center gap-3">
                <SettingsIcon className="h-5 w-5 text-indigo-600" />

                <h2 className="settings-title text-lg font-semibold text-slate-950">
                  Preferensi Aplikasi
                </h2>
              </div>

              <p className="settings-muted mt-1 text-sm text-slate-500">
                Atur tampilan dan notifikasi sesuai kebutuhan.
              </p>
            </div>

            <div className="space-y-4">
              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="settings-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                      <Bell className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="settings-title font-bold text-slate-950">
                        Notifikasi
                      </p>

                      <p className="settings-muted mt-1 text-sm text-slate-500">
                        Terima pengingat tugas dan sesi fokus.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleNotifications}
                    className={`relative h-9 w-16 rounded-full transition ${
                      notificationsEnabled ? "bg-indigo-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition ${
                        notificationsEnabled ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <p className="settings-muted mt-4 text-right text-sm font-semibold">
                  {notificationsEnabled ? "Aktif" : "Off"}
                </p>
              </div>

              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="settings-icon-soft-violet rounded-2xl bg-violet-50 p-3 text-violet-700">
                      {darkMode ? (
                        <Moon className="h-5 w-5" />
                      ) : (
                        <Sun className="h-5 w-5" />
                      )}
                    </div>

                    <div>
                      <p className="settings-title font-bold text-slate-950">
                        Tema Gelap
                      </p>

                      <p className="settings-muted mt-1 text-sm text-slate-500">
                        Beralih ke tampilan malam untuk lebih nyaman.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleDarkMode}
                    className={`relative h-9 w-16 rounded-full transition ${
                      darkMode ? "bg-indigo-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition ${
                        darkMode ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <p className="settings-muted mt-4 text-right text-sm font-semibold">
                  {darkMode ? "Aktif" : "Off"}
                </p>
              </div>
            </div>
          </section>

          <section className="settings-card rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />

              <h2 className="settings-title text-lg font-semibold text-slate-950">
                Aktivitas & Keamanan
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex gap-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                  <div>
                    <p className="settings-title font-bold text-slate-950">
                      Akun terdaftar
                    </p>

                    <p className="settings-muted mt-1 text-sm leading-6 text-slate-500">
                      Akun sudah aktif dan dapat digunakan untuk menyimpan data
                      belajar.
                    </p>
                  </div>
                </div>
              </div>

              <div className="settings-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex gap-4">
                  <Database className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                  <div>
                    <p className="settings-title font-bold text-slate-950">
                      Data tersimpan
                    </p>

                    <p className="settings-muted mt-1 text-sm leading-6 text-slate-500">
                      Tugas, jadwal, catatan, mata kuliah, dan sesi fokus
                      tersinkron dengan data aplikasi.
                    </p>
                  </div>
                </div>
              </div>

              <div className="settings-security-box rounded-3xl bg-slate-950 p-5 text-white">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" />

                  <p className="font-bold">Tips keamanan</p>
                </div>

                <div className="mt-4 space-y-2 text-sm leading-6 text-slate-300">
                  <p>• Jangan membagikan password akun kepada siapa pun.</p>
                  <p>• Logout setelah memakai aplikasi di perangkat umum.</p>
                  <p>• Pastikan email akun selalu benar dan aktif.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>

      {showEditModal && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="settings-modal w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge className="settings-badge-indigo bg-indigo-50 text-indigo-700">
                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                  Edit Profil
                </Badge>

                <h2 className="settings-title mt-4 text-2xl font-bold text-slate-950">
                  Perbarui Data Profil
                </h2>

                <p className="settings-muted mt-2 text-sm leading-6 text-slate-500">
                  Ubah nama dan informasi akademik yang akan ditampilkan di
                  halaman akun StudyFlow.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="settings-secondary-button rounded-2xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
              <div className="grid gap-2">
                <label className="settings-title text-sm font-semibold text-slate-700">
                  Nama Lengkap
                </label>

                <input
                  value={editForm.name}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className="settings-input rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="settings-title text-sm font-semibold text-slate-700">
                  Universitas
                </label>

                <input
                  value={editForm.university}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      university: event.target.value,
                    }))
                  }
                  className="settings-input rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="settings-title text-sm font-semibold text-slate-700">
                  Jurusan
                </label>

                <input
                  value={editForm.major}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      major: event.target.value,
                    }))
                  }
                  className="settings-input rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                />
              </div>

              <div className="grid gap-2">
                <label className="settings-title text-sm font-semibold text-slate-700">
                  Semester
                </label>

                <select
                  value={editForm.semester}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      semester: event.target.value,
                    }))
                  }
                  className="settings-input rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                >
                  {semesterOptions.map((semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="settings-secondary-button rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}