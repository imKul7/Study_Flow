import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react"
import { forgotPassword, getUser, login } from "src/api/auth"
import { useUser } from "src/context/UserContext"

type LoginForm = {
  email: string
  password: string
}

type ForgotForm = {
  email: string
  password: string
  passwordConfirmation: string
}

type UserRole = "admin" | "user"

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

const getTokenFromResponse = (response: any) => {
  return (
    response.data?.token ||
    response.data?.access_token ||
    response.data?.data?.token ||
    null
  )
}

const getUserFromResponse = (response: any) => {
  return response.data?.user || response.data?.data?.user || null
}

const getRoleFromUser = (user: any): UserRole => {
  return user?.role === "admin" ? "admin" : "user"
}

export default function Login() {
  const navigate = useNavigate()
  const userContext = useUser() as any

  const [mode, setMode] = useState<"login" | "forgot">("login")

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  })

  const [forgotForm, setForgotForm] = useState<ForgotForm>({
    email: "",
    password: "",
    passwordConfirmation: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showForgotConfirmPassword, setShowForgotConfirmPassword] =
    useState(false)

  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const redirectAfterLogin = (role: UserRole) => {
    if (role === "admin") {
      navigate("/admin/dashboard", { replace: true })
      return
    }

    navigate("/dashboard", { replace: true })
  }

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()

    const email = form.email.trim()

    if (!email) {
      showNotification("error", "Email wajib diisi")
      return
    }

    if (!form.password) {
      showNotification("error", "Password wajib diisi")
      return
    }

    try {
      setLoading(true)

      const response = await login({
        email,
        password: form.password,
      })

      const token = getTokenFromResponse(response)

      if (!token) {
        showNotification(
          "error",
          "Token login tidak ditemukan. Cek kembali response AuthController."
        )
        return
      }

      localStorage.setItem("token", token)

      let user = getUserFromResponse(response)

      if (!user) {
        const userResponse = await getUser()
        user = userResponse.data?.data || userResponse.data
      }

      if (user) {
        userContext?.setUser?.(user)
        localStorage.setItem("user", JSON.stringify(user))
        localStorage.setItem("role", getRoleFromUser(user))
      }

      const role = getRoleFromUser(user)

      showNotification("success", "Login berhasil")

      setTimeout(() => {
        redirectAfterLogin(role)
      }, 500)
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault()

    const email = forgotForm.email.trim()

    if (!email) {
      showNotification("error", "Email wajib diisi")
      return
    }

    if (!forgotForm.password) {
      showNotification("error", "Password baru wajib diisi")
      return
    }

    if (forgotForm.password.length < 6) {
      showNotification("error", "Password baru minimal 6 karakter")
      return
    }

    if (forgotForm.password !== forgotForm.passwordConfirmation) {
      showNotification("error", "Konfirmasi password tidak sama")
      return
    }

    try {
      setLoading(true)

      await forgotPassword({
        email,
        password: forgotForm.password,
        password_confirmation: forgotForm.passwordConfirmation,
      })

      setForm((current) => ({
        ...current,
        email,
        password: "",
      }))

      setForgotForm({
        email: "",
        password: "",
        passwordConfirmation: "",
      })

      setMode("login")
      showNotification(
        "success",
        "Password berhasil diperbarui. Silakan login dengan password baru."
      )
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const openForgotMode = () => {
    setForgotForm((current) => ({
      ...current,
      email: form.email,
    }))

    setMode("forgot")
    setNotification(null)
  }

  const backToLogin = () => {
    setMode("login")
    setNotification(null)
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
              Atur tugas, jadwal, catatan, dan fokus belajar dalam satu tempat.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
              StudyFlow membantu mahasiswa mengelola aktivitas akademik agar
              lebih rapi, produktif, dan mudah dipantau setiap hari.
            </p>

            <div className="mt-8 grid max-w-xl gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">01</p>
                <p className="mt-2 text-sm text-slate-300">Kelola tugas</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">02</p>
                <p className="mt-2 text-sm text-slate-300">Atur jadwal</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-bold">03</p>
                <p className="mt-2 text-sm text-slate-300">Fokus belajar</p>
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-md">
            <div className="rounded-[2rem] border border-white/10 bg-white/95 p-6 text-slate-950 shadow-2xl shadow-black/30">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                  {mode === "login" ? (
                    <GraduationCap className="h-6 w-6" />
                  ) : (
                    <KeyRound className="h-6 w-6" />
                  )}
                </div>

                <div>
                  <h2 className="text-2xl font-bold">
                    {mode === "login" ? "Masuk Akun" : "Lupa Password"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {mode === "login"
                      ? "Login untuk membuka dashboard StudyFlow"
                      : "Atur ulang password akun StudyFlow"}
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

              {mode === "login" ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Email
                    </label>

                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="email"
                        value={form.email}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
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
                          setForm((current) => ({
                            ...current,
                            password: event.target.value,
                          }))
                        }
                        placeholder="Masukkan password"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />

                      <button
                        type="button"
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

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={openForgotMode}
                      className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
                    >
                      Lupa password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <GraduationCap className="h-4 w-4" />
                    )}

                    Masuk
                  </button>

                  <p className="pt-2 text-center text-sm text-slate-500">
                    Belum punya akun?{" "}
                    <Link
                      to="/register"
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Daftar sekarang
                    </Link>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <button
                    type="button"
                    onClick={backToLogin}
                    className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke login
                  </button>

                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Email Akun
                    </label>

                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="email"
                        value={forgotForm.email}
                        onChange={(event) =>
                          setForgotForm((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
                        placeholder="Masukkan email akun"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Password Baru
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type={showForgotPassword ? "text" : "password"}
                        value={forgotForm.password}
                        onChange={(event) =>
                          setForgotForm((current) => ({
                            ...current,
                            password: event.target.value,
                          }))
                        }
                        placeholder="Minimal 6 karakter"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowForgotPassword((current) => !current)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                      >
                        {showForgotPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Konfirmasi Password Baru
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type={showForgotConfirmPassword ? "text" : "password"}
                        value={forgotForm.passwordConfirmation}
                        onChange={(event) =>
                          setForgotForm((current) => ({
                            ...current,
                            passwordConfirmation: event.target.value,
                          }))
                        }
                        placeholder="Ulangi password baru"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowForgotConfirmPassword((current) => !current)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                      >
                        {showForgotConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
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
                      <KeyRound className="h-4 w-4" />
                    )}

                    Simpan Password Baru
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}