import { useEffect, useState, type FormEvent } from "react"
import { Loader2, Save, ShieldCheck, UserCircle } from "lucide-react"
import { getUser, updateProfile } from "src/api/auth"
import { useUser } from "src/context/UserContext"

type AdminProfileForm = {
  name: string
  email: string
  university: string
  major: string
  semester: string
  role: string
}

export default function AdminProfile() {
  const { setUser } = useUser()
  const [form, setForm] = useState<AdminProfileForm>({
    name: "",
    email: "",
    university: "",
    major: "",
    semester: "",
    role: "",
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  const fetchProfile = async () => {
    try {
      setLoading(true)

      const response = await getUser()
      const user = response.data?.data || response.data

      setForm({
        name: user?.name || "",
        email: user?.email || "",
        university: user?.university || "",
        major: user?.major || "",
        semester: user?.semester ? String(user.semester) : "",
        role: user?.role || "admin",
      })
    } catch (error) {
      console.error(error)
      setMessage("Gagal memuat profil admin.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    try {
      setSaving(true)
      setMessage("")

      const response = await updateProfile({
        name: form.name,
        university: form.university || null,
        major: form.major || null,
        semester: form.semester ? Number(form.semester) : null,
      })

      const user = response.data?.data || response.data

      if (user) {
        setUser(user)
      }
      setMessage("Profil admin berhasil diperbarui.")
    } catch (error) {
      console.error(error)
      setMessage("Gagal memperbarui profil admin.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-center backdrop-blur">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-300" />
          <p className="mt-3 text-sm font-semibold text-slate-200">
            Memuat profil admin...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-200">
          <UserCircle className="h-4 w-4" />
          Profil Admin
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
          Kelola Profil Administrator
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          Halaman ini digunakan untuk melihat dan memperbarui data profil admin
          yang sedang login.
        </p>
      </section>

      {message && (
        <div className="rounded-3xl border border-indigo-400/30 bg-indigo-500/10 px-5 py-4 text-sm text-indigo-100">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-xl shadow-black/10 backdrop-blur"
      >
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-600 text-white">
            <ShieldCheck className="h-8 w-8" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">{form.name}</h2>
            <p className="text-sm text-slate-400">{form.email}</p>
            <span className="mt-2 inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-200">
              {form.role}
            </span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-300">
              Nama Admin
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              disabled
              className="mt-2 w-full cursor-not-allowed rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-400 outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">
              Universitas
            </label>
            <input
              type="text"
              value={form.university}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  university: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">
              Jurusan
            </label>
            <input
              type="text"
              value={form.major}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  major: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">
              Semester
            </label>
            <input
              type="number"
              min="1"
              max="14"
              value={form.semester}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  semester: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Simpan Profil
        </button>
      </form>
    </div>
  )
}