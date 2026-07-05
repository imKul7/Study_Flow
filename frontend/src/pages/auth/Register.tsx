import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import { register } from "src/api/auth";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    university: "",
    major: "",
    semester: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      const res = await register(form);
      localStorage.setItem("token", res.data.token);
      alert("Pendaftaran berhasil 🎉 Selamat datang di StudyFlow.");
      navigate("/dashboard");
    } catch (err: any) {
      console.error(err.response?.data);
      const message =
        err?.response?.data?.message ||
        Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
        "Pendaftaran gagal. Pastikan backend Laravel berjalan di http://127.0.0.1:8000.";
      alert(message);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(173,216,255,0.35),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(255,192,203,0.28),_transparent_35%),linear-gradient(135deg,_#f7fbff_0%,_#fefeff_35%,_#fdf4ff_70%,_#f7faff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-[0_30px_100px_-25px_rgba(79,70,229,0.3)] backdrop-blur-xl lg:flex-row">
        <div className="flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-8 text-white lg:w-[42%] lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
              <Sparkles className="h-4 w-4" />
              StudyFlow untuk mahasiswa modern
            </div>

            <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
              Daftar akun
            </h1>
            <p className="mt-4 text-base leading-7 text-indigo-50/90">
              Buat akun dan mulai atur jadwal belajar, tugas, dan catatan dalam satu tempat yang rapi dan nyaman.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">Pantau progres belajar dengan dashboard yang jelas</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">Kelola tugas dan catatan tanpa bingung</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">Fokus belajar lebih terarah dan konsisten</span>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 sm:p-8 lg:p-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
                Buat akun baru
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Mari mulai perjalanan belajarmu
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <BrainCircuit className="h-6 w-6" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Nama lengkap</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <UserRound className="h-4 w-4 text-slate-400" />
                  <input
                    name="name"
                    placeholder="Contoh: Nanda Putri"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    name="password"
                    placeholder="Minimal 8 karakter"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Konfirmasi password</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    name="password_confirmation"
                    placeholder="Ulangi password"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Universitas</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <GraduationCap className="h-4 w-4 text-slate-400" />
                  <input
                    name="university"
                    placeholder="Nama universitas"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Jurusan</span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                  <GraduationCap className="h-4 w-4 text-slate-400" />
                  <input
                    name="major"
                    placeholder="Contoh: Teknik Informatika"
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Semester</span>
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                <input
                  name="semester"
                  placeholder="Contoh: 4"
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-600"
            >
              Buat akun
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-center text-sm text-slate-500">
              Sudah punya akun?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
                Masuk sekarang
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}