import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  LogIn,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    title: "Catatan & materi terpusat",
    description:
      "Simpan ringkasan kuliah, lampiran, dan referensi dalam satu tempat yang mudah dicari.",
    icon: BookOpenCheck,
  },
  {
    title: "Jadwal belajar cerdas",
    description:
      "Atur sesi belajar harian, mingguan, dan prioritas tugas tanpa bingung lagi.",
    icon: CalendarDays,
  },
  {
    title: "Pantau progres secara real-time",
    description:
      "Lihat pencapaian, target belajar, dan perkembangan akademik dalam dashboard yang jelas.",
    icon: TrendingUp,
  },
];

const steps = [
  {
    title: "Daftar akun",
    text: "Buat akun dalam hitungan menit dan siap mengelola aktivitas belajar Anda.",
  },
  {
    title: "Atur mata kuliah",
    text: "Tambahkan kelas, tugas, dan target belajar sesuai kebutuhan Anda.",
  },
  {
    title: "Nikmati fokus",
    text: "Dapatkan rutinitas belajar yang lebih terarah, konsisten, dan profesional.",
  },
];

const highlights = [
  "Manajemen tugas yang lebih rapi",
  "Catatan belajar yang terorganisir",
  "Dasbor visual untuk progres akademik",
];

export default function Landing() {
  const [visibleSections, setVisibleSections] = useState<string[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-reveal");
            if (id) {
              setVisibleSections((prev) => (prev.includes(id) ? prev : [...prev, id]));
            }
          }
        });
      },
      { threshold: 0.15 }
    );

    const elements = document.querySelectorAll("[data-reveal]");
    elements.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  const revealClass = (id: string) =>
    visibleSections.includes(id)
      ? "translate-y-0 opacity-100"
      : "translate-y-8 opacity-0";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(173,216,255,0.35),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(255,192,203,0.28),_transparent_35%),linear-gradient(135deg,_#f7fbff_0%,_#fefeff_35%,_#fdf4ff_70%,_#f7faff_100%)] text-slate-800">
      <header className="sticky top-0 z-20 mx-auto mt-4 w-[min(1200px,calc(100%-1.5rem))] rounded-full border border-white/70 bg-white/80 px-4 py-3 shadow-[0_10px_35px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-lg shadow-indigo-200">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900">StudyFlow</p>
              <p className="text-sm text-slate-500">Campus productivity, simplified</p>
            </div>
          </div>

          <nav className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 p-1 text-sm font-medium text-slate-600 md:flex">
            <a href="#fitur" className="rounded-full px-4 py-2 transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-white hover:text-indigo-600">
              Fitur
            </a>
            <a href="#cara-kerja" className="rounded-full px-4 py-2 transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-white hover:text-indigo-600">
              Cara Kerja
            </a>
            <a href="#tentang" className="rounded-full px-4 py-2 transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-white hover:text-indigo-600">
              Tentang
            </a>
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition duration-300 ease-out hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-600"
            >
              Daftar
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-24 lg:px-8">
        <section
          data-reveal="hero"
          className={`grid items-center gap-12 rounded-[2rem] border border-white/70 bg-white/80 p-8 shadow-[0_30px_100px_-25px_rgba(79,70,229,0.35)] backdrop-blur-xl transition-all duration-700 ease-out xl:grid-cols-[1.05fr_0.95fr] xl:p-12 ${revealClass("hero")}`}
        >
          <div className="relative">
            <div className="absolute -left-4 top-0 h-20 w-20 rounded-full bg-indigo-200/50 blur-3xl" />
            <div className="absolute right-0 top-12 h-24 w-24 rounded-full bg-violet-200/50 blur-3xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                <Sparkles className="h-4 w-4" />
                Platform manajemen belajar modern untuk mahasiswa
              </div>

              <h1 className="mt-6 text-4xl font-black leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Belajar lebih teratur,
                <span className="block bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
                  berprestasi lebih konsisten.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                StudyFlow membantu Anda mengatur jadwal, tugas, catatan, dan target belajar dalam satu dashboard yang intuitif, modern, dan siap mendukung rutinitas akademik Anda.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition duration-300 ease-out hover:-translate-y-1 hover:bg-indigo-700"
                >
                  Mulai gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:border-indigo-200 hover:text-indigo-700"
                >
                  <Play className="h-4 w-4" />
                  Masuk ke akun
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-600">
                <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Gratis untuk dicoba
                </div>
                <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Ringan dan cepat dipakai
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.35),_transparent_35%)]" />
            <div className="relative rounded-[1.25rem] border border-white/10 bg-white/10 p-4 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">Progress minggu ini</p>
                  <p className="mt-1 text-3xl font-semibold">82%</p>
                </div>
                <div className="rounded-2xl bg-emerald-500/20 p-3 text-emerald-300">
                  <Target className="h-6 w-6" />
                </div>
              </div>

              <div className="rounded-[1.1rem] border border-white/10 bg-slate-900/70 p-3">
                <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-200">
                    <BookOpenCheck className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Rangkuman kuliah</p>
                    <p className="text-xs text-slate-400">7 materi baru siap dibaca</p>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Target</p>
                    <p className="mt-1 text-lg font-semibold">12 sesi</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Streak</p>
                    <p className="mt-1 text-lg font-semibold">6 hari</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" data-reveal="features" className={`mt-20 transition-all duration-700 ease-out ${revealClass("features")}`}>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
              Fitur unggulan
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Semua yang Anda butuhkan untuk mengelola belajar dengan lebih baik
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="cara-kerja" data-reveal="workflow" className={`mt-20 rounded-[2rem] border border-indigo-100 bg-indigo-50/70 p-8 transition-all duration-700 ease-out lg:p-10 ${revealClass("workflow")}`}>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
                Cara kerja
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
                Mulai dari satu langkah sederhana, lalu bangun rutinitas belajar yang kuat.
              </h2>
              <p className="mt-4 text-lg leading-8 text-slate-600">
                StudyFlow dirancang agar mudah dipakai dari hari pertama, tanpa ribet dan tanpa banyak konfigurasi.
              </p>
            </div>

            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.title} className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-7 text-slate-600">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="tentang" data-reveal="cta" className={`mt-20 grid gap-6 transition-all duration-700 ease-out lg:grid-cols-[0.95fr_1.05fr] ${revealClass("cta")}`}>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
              Kenapa mahasiswa suka
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              Fokus pada belajar, bukan mengatur banyak hal secara manual.
            </h2>
            <ul className="mt-6 space-y-3 text-slate-600">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-slate-900 p-8 text-white shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">
              Siap memulai?
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              Bangun rutinitas belajar yang lebih disiplin dan hasilnya lebih terasa.
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-300">
              Daftarkan akun Anda dan rasakan bagaimana manajemen belajar bisa terasa jauh lebih ringan.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-2xl bg-indigo-500 px-6 py-3 font-semibold text-white transition duration-300 ease-out hover:-translate-y-1 hover:bg-indigo-400"
              >
                Buat akun sekarang
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-700 px-6 py-3 font-semibold text-slate-100 transition duration-300 ease-out hover:-translate-y-1 hover:bg-slate-800"
              >
                Sudah punya akun?
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 px-6 py-8 text-center text-sm text-slate-500">
        © 2026 StudyFlow — membantu mahasiswa belajar dengan lebih terarah.
      </footer>
    </div>
  );
}