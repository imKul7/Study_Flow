import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, BarChart3, PieChart, Sparkles, TrendingUp } from "lucide-react"

export default function Analytics() {
  const metrics = [
    { label: "Jam Belajar", value: "28", detail: "+8 dari minggu lalu", icon: Activity, accent: "bg-indigo-50 text-indigo-700" },
    { label: "Tugas Selesai", value: "12", detail: "80% penyelesaian", icon: TrendingUp, accent: "bg-emerald-50 text-emerald-700" },
    { label: "Rata-rata Fokus", value: "42 min", detail: "Stabil setiap hari", icon: BarChart3, accent: "bg-amber-50 text-amber-700" },
    { label: "Catatan Aktif", value: "19", detail: "Simpan materi penting", icon: PieChart, accent: "bg-slate-100 text-slate-700" },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_20px_70px_-30px_rgba(79,70,229,0.35)] backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Analitik Belajar
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Lihat kemajuanmu</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
              Analisis performa belajar, tugas selesai, dan fokus harian dalam satu tampilan ringkas.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Data real-time</p>
            <p className="mt-1">Pantau capaian belajar Anda setiap saat.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Card key={metric.label} className="border-slate-200/80 bg-white/80 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">{metric.label}</p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-900">{metric.value}</h2>
                  </div>
                  <div className={`rounded-2xl p-3 ${metric.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-500">{metric.detail}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-slate-200/80 bg-white/80 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Ringkasan Kinerja Minggu Ini</p>
              <p className="mt-2 text-sm text-slate-500">Akurasi dalam tugas dan fokus study session.</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">Stabil</Badge>
          </div>

          <div className="mt-6 space-y-4 text-sm text-slate-600">
            <p>• Rata-rata tugas selesai meningkat 15% dibandingkan minggu lalu.</p>
            <p>• Durasi fokus harian konsisten pada 40–45 menit.</p>
            <p>• Kategori pelajaran paling aktif: Matematika dan Pemrograman.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
