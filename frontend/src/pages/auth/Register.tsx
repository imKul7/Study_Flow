import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  University,
  User,
} from "lucide-react"
import { register } from "src/api/auth"
import { useUser } from "src/context/UserContext"

type RegisterForm = {
  name: string
  email: string
  password: string
  passwordConfirmation: string
  university: string
  major: string
  semester: string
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

  return "Terjadi kesalahan. Pastikan backend berjalan dan coba lagi."
}

export default function Register() {
  const navigate = useNavigate()
  const userContext = useUser() as any

  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    passwordConfirmation: "",
    university: "",
    major: "",
    semester: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const updateForm = (key: keyof RegisterForm, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim()
    const university = form.university.trim()
    const major = form.major.trim()
    const semester = form.semester.trim()

    if (!name) {
      showNotification("error", "Nama lengkap wajib diisi")
      return
    }

    if (!email) {
      showNotification("error", "Email wajib diisi")
      return
    }

    if (!form.password) {
      showNotification("error", "Password wajib diisi")
      return
    }

    if (form.password.length < 8) {
      showNotification("error", "Password minimal 8 karakter")
      return
    }

    if (form.password !== form.passwordConfirmation) {
      showNotification("error", "Konfirmasi password tidak sama")
      return
    }

    if (semester && Number.isNaN(Number(semester))) {
      showNotification("error", "Semester harus berupa angka")
      return
    }

    try {
      setLoading(true)

      const response = await register({
        name,
        email,
        password: form.password,
        password_confirmation: form.passwordConfirmation,
        university: university || null,
        major: major || null,
        semester: semester ? Number(semester) : null,
      })

      const token =
        response.data?.token ||
        response.data?.access_token ||
        response.data?.data?.token

      const user = response.data?.user || response.data?.data?.user

      if (token) {
        localStorage.setItem("token", token)
      }

      if (user) {
        userContext?.setUser?.(user)
      }

      showNotification("success", "Akun berhasil dibuat")

      setTimeout(() => {
        if (token) {
          navigate("/dashboard")
        } else {
          navigate("/login")
        }
      }, 700)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-cyan-500/30 blur-3xl" />

        <div className="relative grid w-full max-w-6xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="hidden lg:block">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-indigo-100 backdrop-blur">
              <Sparkles className="h-4 w-4" />
              StudyFlow
            </div>

            <h1 className="mt-6 max-w-2xl text-5xl font-bold tracking-tight text-white">
              Mulai perjalanan belajarmu dengan akun StudyFlow.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
              Buat akun untuk mengatur tugas, jadwal, catatan, dan sesi fokus
              belajar dalam satu dashboard yang rapi dan mudah digunakan.
            </p>

            <div className="mt-8 grid max-w-xl gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">01</p>
                <p className="mt-2 text-sm text-slate-300">Buat akun</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">02</p>
                <p className="mt-2 text-sm text-slate-300">Atur belajar</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">03</p>
                <p className="mt-2 text-sm text-slate-300">Pantau progres</p>
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-md">
            <div className="rounded-[2rem] border border-white/10 bg-white/95 p-6 text-slate-950 shadow-2xl shadow-black/30">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                  <GraduationCap className="h-6 w-6" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">Daftar Akun</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Buat akun baru untuk menggunakan StudyFlow
                  </p>
                </div>
              </div>

              {notification && (
                <div
                  className={`mb-5 rounded-2xl border px-4 py-3 text-sm ${
                    notification.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  <p className="font-semibold">
                    {notification.type === "success" ? "Berhasil" : "Gagal"}
                  </p>
                  <p className="mt-1">{notification.message}</p>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Nama Lengkap
                  </label>

                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="text"
                      value={form.name}
                      onChange={(event) => updateForm("name", event.target.value)}
                      placeholder="Contoh: Nanda Putri"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Email
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) => updateForm("email", event.target.value)}
                      placeholder="Masukkan email"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(event) =>
                        updateForm("password", event.target.value)
                      }
                      placeholder="Minimal 8 karakter"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />

                    <button
                      type="button"
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Konfirmasi Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.passwordConfirmation}
                      onChange={(event) =>
                        updateForm("passwordConfirmation", event.target.value)
                      }
                      placeholder="Ulangi password"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />

                    <button
                      type="button"
                      aria-label={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
                      onClick={() =>
                        setShowConfirmPassword((current) => !current)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Universitas
                    </label>

                    <div className="relative">
                      <University className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        value={form.university}
                        onChange={(event) =>
                          updateForm("university", event.target.value)
                        }
                        placeholder="Nama universitas"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Jurusan
                    </label>

                    <div className="relative">
                      <BookOpen className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        value={form.major}
                        onChange={(event) =>
                          updateForm("major", event.target.value)
                        }
                        placeholder="Contoh: Teknik Informatika"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Semester
                  </label>

                  <div className="relative">
                    <Layers className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="number"
                      min="1"
                      max="14"
                      value={form.semester}
                      onChange={(event) =>
                        updateForm("semester", event.target.value)
                      }
                      placeholder="Contoh: 4"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}

                  Buat Akun
                </button>

                <p className="pt-2 text-center text-sm text-slate-500">
                  Sudah punya akun?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Masuk sekarang
                  </Link>
                </p>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}