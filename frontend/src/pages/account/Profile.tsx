import { useUser } from "src/context/UserContext"
import { LogOut, Mail, MapPin, BookOpen, Layers } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useNavigate } from "react-router-dom"
import { logout as apiLogout } from "src/api/auth"

export default function Profile() {
  const { user, logout } = useUser()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await apiLogout()
      logout()
      navigate("/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-2xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{user.name}</h1>
              <p className="mt-1 text-sm text-slate-500">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-slate-900">Informasi Akun</h2>
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Mail className="h-5 w-5 text-indigo-600" />
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="text-sm font-semibold text-slate-900">{user.email}</p>
                </div>
              </div>

              {user.university && (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <MapPin className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm text-slate-500">Universitas</p>
                    <p className="text-sm font-semibold text-slate-900">{user.university}</p>
                  </div>
                </div>
              )}

              {user.major && (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm text-slate-500">Jurusan</p>
                    <p className="text-sm font-semibold text-slate-900">{user.major}</p>
                  </div>
                </div>
              )}

              {user.semester && (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <Layers className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm text-slate-500">Semester</p>
                    <p className="text-sm font-semibold text-slate-900">Semester {user.semester}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-slate-900">Aktivitas Akun</h2>
            <div className="mt-6 space-y-4 text-sm text-slate-600">
              <p>✓ Akun terdaftar pada StudyFlow</p>
              <p>✓ Semua data tersimpan secara aman</p>
              <p>✓ Token autentikasi aktif</p>
              <div className="mt-6 rounded-2xl bg-indigo-50 p-4 text-indigo-700">
                <p className="font-semibold">Tips Keamanan</p>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• Jangan bagikan password Anda</li>
                  <li>• Logout saat selesai menggunakan</li>
                  <li>• Periksa aktivitas akun secara berkala</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
