import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Flame, Sparkles, TimerReset } from "lucide-react"

export default function Focus() {
  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <TimerReset className="h-4 w-4" />
              Fokus Belajar
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Ritme fokus Anda</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Rencanakan sesi fokus singkat dan jaga konsistensi belajarmu setiap hari.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">4 sesi fokus</p>
            <p className="mt-1">Tingkatkan fokus dengan jadwal terstruktur.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Sesi Fokus</p>
                <p className="mt-2 text-sm text-slate-500">Rencana sesi belajar pendek untuk konsentrasi maksimal.</p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-700">4 x 25 menit</Badge>
            </div>

            <div className="mt-6 space-y-4">
              {[
                { title: "Review materi kuliah", detail: "Bab 1-2", badge: "Fokus" },
                { title: "Kerjakan latihan soal", detail: "Tugas praktikum", badge: "Aktif" },
                { title: "Baca ringkasan", detail: "Catatan penting", badge: "Tenang" },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                    </div>
                    <Badge className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{item.badge}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/80 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 text-slate-900">
              <Flame className="h-5 w-5 text-orange-500" />
              <h2 className="text-lg font-semibold">Cara Memaksimalkan Fokus</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>• Gunakan teknik Pomodoro: 25 menit kerja, 5 menit istirahat.</p>
              <p>• Matikan notifikasi selama sesi belajar.</p>
              <p>• Siapkan daftar topik sebelum mulai.</p>
            </div>
            <div className="mt-6 rounded-2xl bg-indigo-600 px-4 py-4 text-white shadow-lg">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5" />
                <div>
                  <p className="text-sm font-semibold">Fokus terakhir</p>
                  <p className="text-sm text-indigo-100">Selesai 2 jam lalu</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
