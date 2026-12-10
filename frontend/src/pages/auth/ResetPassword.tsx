import { useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react"
import { resetPassword } from "src/api/auth"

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

  return "Terjadi kesalahan saat memperbarui password. Pastikan tautan masih valid."
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState(searchParams.get("email") || "")
  const [token, setToken] = useState(searchParams.get("token") || "")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const trimmedEmail = email.trim()
    const trimmedToken = token.trim()

    if (!trimmedEmail) {
      setNotification({ type: "error", message: "Email akun wajib diisi." })
      return
    }

    if (!trimmedToken) {
      setNotification({
        type: "error",
        message: "Token reset tidak ditemukan. Buka tautan dari email atau minta tautan baru.",
      })
      return
    }

    if (password.length < 8) {
      setNotification({
        type: "error",
        message: "Password baru minimal 8 karakter.",
      })
      return
    }

    if (password !== passwordConfirmation) {
      setNotification({
        type: "error",
        message: "Konfirmasi password tidak sama.",
      })
      return
    }

    try {
      setLoading(true)
      setNotification(null)

      const response = await resetPassword({
        email: trimmedEmail,
        token: trimmedToken,
        password,
        password_confirmation: passwordConfirmation,
      })

      setCompleted(true)
      setPassword("")
      setPasswordConfirmation("")
      setNotification({
        type: "success",
        message:
          response.data?.message ||
          "Password berhasil diperbarui. Silakan login dengan password baru.",
      })
    } catch (error) {
      console.error(error)
      setNotification({
        type: "error",
        message: getErrorMessage(error),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-cyan-500/30 blur-3xl" />

        <section className="relative mx-auto w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-indigo-100 backdrop-blur">
              <Sparkles className="h-4 w-4" />
              StudyFlow
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/95 p-6 text-slate-950 shadow-2xl shadow-black/30">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                {completed ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <KeyRound className="h-6 w-6" />
                )}
              </div>

              <div>
                <h1 className="text-2xl font-bold">Atur Ulang Password</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Masukkan password baru untuk akun StudyFlow Anda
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

            {completed ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Seluruh sesi login lama telah dicabut demi keamanan akun Anda.
                </p>
                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Masuk dengan Password Baru
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke login
                </Link>

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Email Akun
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Masukkan email akun"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                </div>

                {!searchParams.get("token") && (
                  <div className="grid gap-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Token Reset
                    </label>
                    <input
                      type="text"
                      value={token}
                      onChange={(event) => setToken(event.target.value)}
                      placeholder="Tempel token dari tautan email"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                  </div>
                )}

                <div className="grid gap-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Password Baru
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password baru"
                          : "Tampilkan password baru"
                      }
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
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordConfirmation}
                      onChange={(event) =>
                        setPasswordConfirmation(event.target.value)
                      }
                      placeholder="Ulangi password baru"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi password baru"
                          : "Tampilkan konfirmasi password baru"
                      }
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
  )
}
