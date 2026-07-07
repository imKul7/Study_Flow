import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Brain,
  CheckCircle2,
  Flame,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Trash2,
  Zap,
} from "lucide-react"
import api from "src/api/axios"

type StudySession = {
  id: number
  title: string
  duration: number
  status?: string
  created_at?: string
  updated_at?: string
}

type NotificationState = {
  type: "success" | "error"
  message: string
} | null

const durationOptions = [15, 25, 30, 45, 60]
const breakOptions = [5, 10, 15, 20]

const formatDate = (date?: string) => {
  if (!date) return "Baru saja"

  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date))
  } catch {
    return "Baru saja"
  }
}

const formatTimer = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`
}

const getErrorMessage = (error: any) => {
  if (error?.response?.data?.message) return error.response.data.message

  if (error?.response?.data?.errors) {
    const firstError = Object.values(error.response.data.errors)?.[0]

    if (Array.isArray(firstError)) return firstError[0]
  }

  return "Terjadi kesalahan. Pastikan backend berjalan dan coba lagi."
}

export default function Focus() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [sessionTitle, setSessionTitle] = useState("Review materi kuliah")
  const [focusDuration, setFocusDuration] = useState(25)
  const [breakDuration, setBreakDuration] = useState(5)
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const totalSeconds = focusDuration * 60

  const progressPercent = useMemo(() => {
    if (!totalSeconds) return 0

    return Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)
  }, [remainingSeconds, totalSeconds])

  const totalMinutes = sessions.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  )

  const completedSessions = sessions.filter(
    (session) => session.status === "completed" || !session.status
  ).length

  const latestSession = sessions[0] || null

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message })

    setTimeout(() => {
      setNotification(null)
    }, 3500)
  }

  const loadSessions = async () => {
    try {
      setLoading(true)

      const response = await api.get("/study-sessions")

      setSessions(
        (response.data || []).map((session: any) => ({
          id: session.id,
          title: session.title || "Sesi fokus",
          duration: Number(session.duration || session.focus_duration || 0),
          status: session.status || "completed",
          created_at: session.created_at,
          updated_at: session.updated_at,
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
    loadSessions()
  }, [])

  useEffect(() => {
    setRemainingSeconds(focusDuration * 60)
    setIsRunning(false)
  }, [focusDuration])

  useEffect(() => {
    if (!isRunning) return

    if (remainingSeconds <= 0) {
      setIsRunning(false)
      showNotification("success", "Timer selesai. Jangan lupa simpan sesi.")
      return
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => current - 1)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [isRunning, remainingSeconds])

  const handleStartPause = () => {
    setIsRunning((current) => !current)
  }

  const handleResetTimer = () => {
    setIsRunning(false)
    setRemainingSeconds(focusDuration * 60)
  }

  const handleSaveSession = async (event?: FormEvent) => {
    event?.preventDefault()

    const cleanedTitle = sessionTitle.trim()

    if (!cleanedTitle) {
      showNotification("error", "Judul sesi wajib diisi")
      return
    }

    try {
      setSubmitting(true)

      await api.post("/study-sessions", {
        title: cleanedTitle,
        duration: focusDuration,
        status: "completed",
      })

      setIsRunning(false)
      setRemainingSeconds(focusDuration * 60)
      await loadSessions()
      showNotification("success", "Sesi fokus berhasil disimpan")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteSession = async (id: number) => {
    const confirmDelete = window.confirm("Hapus riwayat sesi fokus ini?")

    if (!confirmDelete) return

    try {
      setSubmitting(true)

      await api.delete(`/study-sessions/${id}`)

      await loadSessions()
      showNotification("success", "Riwayat fokus berhasil dihapus")
    } catch (error) {
      console.error(error)
      showNotification("error", getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="focus-page space-y-6">
      <style>
        {`
          body.studyflow-dark .focus-hero,
          body.studyflow-dark .focus-card,
          body.studyflow-dark .focus-soft-card,
          body.studyflow-dark .focus-list-item {
            background-color: #0f172a !important;
            border-color: rgba(148, 163, 184, 0.24) !important;
            color: #e5e7eb !important;
          }

          body.studyflow-dark .focus-hero {
            background: radial-gradient(circle at top right, rgba(79, 70, 229, 0.25), transparent 35%),
              linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%) !important;
          }

          body.studyflow-dark .focus-hero-panel,
          body.studyflow-dark .focus-timer-panel {
            background: rgba(15, 23, 42, 0.75) !important;
            border-color: rgba(148, 163, 184, 0.3) !important;
          }

          body.studyflow-dark .focus-title,
          body.studyflow-dark .focus-list-title {
            color: #f8fafc !important;
          }

          body.studyflow-dark .focus-muted,
          body.studyflow-dark .focus-list-muted {
            color: #cbd5e1 !important;
          }

          body.studyflow-dark .focus-list-item:hover {
            background-color: #1e293b !important;
            border-color: rgba(129, 140, 248, 0.35) !important;
          }

          body.studyflow-dark .focus-icon-soft-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .focus-icon-soft-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
          }

          body.studyflow-dark .focus-icon-soft-blue {
            background-color: rgba(59, 130, 246, 0.16) !important;
            color: #bfdbfe !important;
          }

          body.studyflow-dark .focus-icon-soft-amber {
            background-color: rgba(245, 158, 11, 0.16) !important;
            color: #fde68a !important;
          }

          body.studyflow-dark .focus-badge-indigo {
            background-color: rgba(99, 102, 241, 0.16) !important;
            color: #c4b5fd !important;
          }

          body.studyflow-dark .focus-badge-emerald {
            background-color: rgba(16, 185, 129, 0.16) !important;
            color: #bbf7d0 !important;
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

      <section className="focus-hero relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 text-slate-950 shadow-[0_24px_80px_-45px_rgba(15,23,42,0.35)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-20 h-72 w-72 rounded-full bg-cyan-200/50 blur-3xl" />

        <div className="relative grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
              <Brain className="h-4 w-4" />
              Fokus Belajar
            </div>

            <h1 className="focus-title mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">
              Bangun ritme fokus belajar yang lebih konsisten.
            </h1>

            <p className="focus-muted mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Jalankan timer fokus, atur durasi belajar dan istirahat, lalu
              simpan sesi agar progres belajarmu tercatat.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleStartPause}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                {isRunning ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}

                {isRunning ? "Pause Timer" : "Mulai Fokus"}
              </button>

              <button
                type="button"
                onClick={handleResetTimer}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>

          <div className="focus-hero-panel rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="focus-muted text-sm text-slate-500">
                  Total menit fokus
                </p>

                <h2 className="focus-title mt-2 text-4xl font-bold text-slate-950">
                  {totalMinutes}
                </h2>
              </div>

              <div className="focus-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <Timer className="h-6 w-6" />
              </div>
            </div>

            <p className="focus-muted mt-4 text-sm leading-6 text-slate-600">
              {sessions.length} sesi tersimpan.{" "}
              {latestSession
                ? `Terakhir: ${latestSession.title}.`
                : "Mulai sesi fokus pertamamu."}
            </p>
          </div>
        </div>
      </section>

      {loading && (
        <div className="focus-card rounded-2xl border border-slate-200 bg-white/85 p-5 text-sm text-slate-500 shadow-sm">
          Memuat data sesi fokus...
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="focus-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-indigo-500 to-violet-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="focus-muted text-sm text-slate-500">Total Sesi</p>

                <h2 className="focus-title mt-2 text-3xl font-bold text-slate-950">
                  {sessions.length}
                </h2>

                <p className="focus-muted mt-2 text-sm text-slate-500">
                  sesi belajar
                </p>
              </div>

              <div className="focus-icon-soft-indigo rounded-2xl bg-indigo-50 p-3 text-indigo-700">
                <Brain className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="focus-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-emerald-500 to-teal-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="focus-muted text-sm text-slate-500">
                  Sesi Selesai
                </p>

                <h2 className="focus-title mt-2 text-3xl font-bold text-slate-950">
                  {completedSessions}
                </h2>

                <p className="focus-muted mt-2 text-sm text-slate-500">
                  berhasil disimpan
                </p>
              </div>

              <div className="focus-icon-soft-emerald rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="focus-card overflow-hidden border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="relative p-5">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[3rem] bg-gradient-to-br from-blue-500 to-cyan-500 opacity-10" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="focus-muted text-sm text-slate-500">
                  Total Menit
                </p>

                <h2 className="focus-title mt-2 text-3xl font-bold text-slate-950">
                  {totalMinutes}
                </h2>

                <p className="focus-muted mt-2 text-sm text-slate-500">
                  menit fokus
                </p>
              </div>

              <div className="focus-icon-soft-blue rounded-2xl bg-blue-50 p-3 text-blue-700">
                <Zap className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="focus-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <Timer className="h-5 w-5 text-indigo-600" />

                  <h2 className="focus-title text-lg font-semibold text-slate-950">
                    Timer Fokus
                  </h2>
                </div>

                <p className="focus-muted mt-1 text-sm text-slate-500">
                  Gunakan teknik Pomodoro agar belajar lebih konsisten.
                </p>
              </div>

              <Badge className="focus-badge-emerald bg-emerald-50 text-emerald-700">
                {focusDuration} x {breakDuration} menit
              </Badge>
            </div>

            <form onSubmit={handleSaveSession} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <label className="focus-title text-sm font-semibold text-slate-700">
                    Judul Sesi
                  </label>

                  <input
                    value={sessionTitle}
                    onChange={(event) => setSessionTitle(event.target.value)}
                    placeholder="Contoh: Review materi kuliah"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  />
                </div>

                <div className="grid gap-2">
                  <label className="focus-title text-sm font-semibold text-slate-700">
                    Durasi Fokus
                  </label>

                  <select
                    value={focusDuration}
                    onChange={(event) =>
                      setFocusDuration(Number(event.target.value))
                    }
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  >
                    {durationOptions.map((duration) => (
                      <option key={duration} value={duration}>
                        {duration} menit
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label className="focus-title text-sm font-semibold text-slate-700">
                    Durasi Istirahat
                  </label>

                  <select
                    value={breakDuration}
                    onChange={(event) =>
                      setBreakDuration(Number(event.target.value))
                    }
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white"
                  >
                    {breakOptions.map((duration) => (
                      <option key={duration} value={duration}>
                        {duration} menit
                      </option>
                    ))}
                  </select>
                </div>

                <div className="focus-soft-card rounded-2xl border border-slate-200 bg-indigo-50 p-4">
                  <p className="text-sm font-semibold text-indigo-700">
                    Status Timer
                  </p>

                  <p className="mt-2 text-sm text-indigo-700">
                    {isRunning
                      ? "Timer sedang berjalan"
                      : remainingSeconds === 0
                        ? "Timer selesai"
                        : "Timer belum berjalan"}
                  </p>
                </div>
              </div>

              <div className="focus-timer-panel rounded-[2rem] border border-slate-200 bg-slate-50 p-8">
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-72 w-72 items-center justify-center rounded-full p-4"
                    style={{
                      background: `conic-gradient(#4f46e5 ${progressPercent}%, #e5e7eb ${progressPercent}%)`,
                    }}
                  >
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">
                      <p className="focus-title text-5xl font-bold text-slate-950">
                        {formatTimer(remainingSeconds)}
                      </p>

                      <p className="focus-muted mt-2 text-sm text-slate-500">
                        menit tersisa
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleStartPause}
                      className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      {isRunning ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}

                      {isRunning ? "Pause" : "Mulai"}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetTimer}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}

                      Simpan Sesi
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="focus-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Flame className="h-5 w-5 text-orange-600" />

                <h2 className="focus-title text-lg font-semibold text-slate-950">
                  Cara Memaksimalkan Fokus
                </h2>
              </div>

              <div className="focus-muted mt-5 space-y-3 text-sm leading-6 text-slate-500">
                <p>• Gunakan teknik Pomodoro: 25 menit kerja, 5 menit istirahat.</p>
                <p>• Matikan notifikasi selama sesi belajar.</p>
                <p>• Siapkan daftar topik sebelum mulai.</p>
                <p>• Simpan sesi setelah selesai agar progres tercatat.</p>
              </div>

              {latestSession && (
                <div className="mt-6 rounded-3xl bg-indigo-600 p-5 text-white">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5" />

                    <div>
                      <p className="text-sm font-semibold">Fokus terakhir</p>
                      <p className="mt-1 text-sm text-indigo-100">
                        {latestSession.title} • {latestSession.duration} menit
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="focus-card border-slate-200 bg-white/90 shadow-sm">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Brain className="h-5 w-5 text-indigo-600" />

                  <h2 className="focus-title text-lg font-semibold text-slate-950">
                    Riwayat Fokus
                  </h2>
                </div>

                <Badge className="focus-badge-indigo bg-indigo-50 text-indigo-700">
                  {sessions.length} sesi
                </Badge>
              </div>

              <div className="space-y-3">
                {sessions.length ? (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      className="focus-list-item rounded-3xl border border-slate-200 bg-slate-50/80 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/60"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="focus-list-title truncate text-sm font-bold text-slate-950">
                            {session.title}
                          </h3>

                          <p className="focus-list-muted mt-1 text-sm text-slate-500">
                            {session.duration} menit fokus
                          </p>

                          <p className="focus-list-muted mt-1 text-xs text-slate-500">
                            {formatDate(session.created_at)}
                          </p>

                          <Badge className="focus-badge-emerald mt-3 bg-emerald-50 text-emerald-700">
                            completed
                          </Badge>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id)}
                          disabled={submitting}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="focus-soft-card rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <Timer className="mx-auto h-10 w-10 text-slate-400" />

                    <p className="focus-title mt-4 text-sm font-semibold text-slate-700">
                      Belum ada sesi fokus
                    </p>

                    <p className="focus-muted mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                      Mulai timer dan simpan sesi agar riwayat fokus tercatat.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}