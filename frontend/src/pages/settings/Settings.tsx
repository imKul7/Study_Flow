import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, ShieldCheck, Settings as SettingsIcon } from "lucide-react"

export default function Settings() {
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <SettingsIcon className="h-4 w-4" />
              Pengaturan Akun
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Kelola preferensi Anda</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Sesuaikan tampilan, notifikasi, dan keamanan akun agar sesuai dengan gaya belajarmu.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Preferensi personal</p>
            <p className="mt-1">Ubah pengaturan kapan saja.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Preferensi Akun</p>
                <p className="mt-2 text-sm text-slate-500">Atur notifikasi dan tampilan antarmuka.</p>
              </div>
              <Badge className="bg-indigo-50 text-indigo-700">Langsung aktif</Badge>
            </div>

            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-900">Notifikasi</p>
                  <p className="text-sm text-slate-500">Terima pemberitahuan pengingat tugas dan sesi.</p>
                </div>
                <label className="inline-flex items-center gap-2">
                  <span className="text-sm text-slate-500">Aktif</span>
                  <input type="checkbox" checked={notifications} onChange={() => setNotifications(!notifications)} className="h-5 w-10 cursor-pointer rounded-full border border-slate-300 bg-white" />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-900">Tema Gelap</p>
                  <p className="text-sm text-slate-500">Beralih ke tampilan malam untuk lebih nyaman.</p>
                </div>
                <label className="inline-flex items-center gap-2">
                  <span className="text-sm text-slate-500">{darkMode ? "On" : "Off"}</span>
                  <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} className="h-5 w-10 cursor-pointer rounded-full border border-slate-300 bg-white" />
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-slate-900">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-semibold">Keamanan & Privasi</h2>
            </div>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <p>• Gunakan password kuat dan aktifkan otentikasi dua langkah bila tersedia.</p>
              <p>• Data Anda tetap disimpan secara pribadi dalam akun StudyFlow.</p>
              <p>• Sesuaikan pengaturan notifikasi agar tidak mengganggu sesi belajar.</p>
            </div>
            <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-indigo-600" />
                <p className="text-sm text-slate-700">Notifikasi dan keamanan dapat diatur di sini.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
