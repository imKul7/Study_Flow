import { Link } from "react-router-dom"
import {
  Database,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  UserCircle,
} from "lucide-react"

export default function AdminSettings() {
  const user = JSON.parse(localStorage.getItem("user") || "null")

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-200">
          <Settings className="h-4 w-4" />
          Pengaturan Admin
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">
          Pengaturan Panel Admin
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          Halaman ini berisi ringkasan pengaturan admin, akses profil, dan
          informasi sistem StudyFlow.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link
          to="/admin/profile"
          className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.12]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-200">
            <UserCircle className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-white">Profil Admin</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Lihat dan perbarui data profil administrator.
          </p>
        </Link>

        <Link
          to="/admin/dashboard"
          className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur transition hover:-translate-y-1 hover:bg-white/[0.12]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-200">
            <LayoutDashboard className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-white">Dashboard Admin</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Kembali ke ringkasan data dan statistik sistem.
          </p>
        </Link>

        <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-200">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-white">Role Aktif</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Akun saat ini login sebagai:
          </p>
          <span className="mt-3 inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-200">
            {user?.role || "admin"}
          </span>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-xl shadow-black/10 backdrop-blur">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-600/20 text-amber-200">
            <Database className="h-6 w-6" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">Informasi Sistem</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Admin panel StudyFlow terhubung dengan backend Laravel dan database
              MySQL. Data master yang dikelola meliputi pengguna, mata kuliah,
              tugas, catatan, jadwal harian, dan sesi belajar.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                <p className="text-xs text-slate-500">Frontend</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  React + Vite + TypeScript
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                <p className="text-xs text-slate-500">Backend</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Laravel + Sanctum
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                <p className="text-xs text-slate-500">Database</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  MySQL
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                <p className="text-xs text-slate-500">Role</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Admin dan User
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}