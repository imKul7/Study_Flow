import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { login } from "src/api/auth";
import { useUser } from "src/context/UserContext";

type NotificationState = {
  type: "success" | "error";
  message: string;
} | null;

export default function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useUser();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<NotificationState>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });

    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const getErrorMessage = (error: any) => {
    if (error?.response?.data?.message) {
      return error.response.data.message;
    }

    if (error?.response?.data?.errors) {
      const firstError = Object.values(error.response.data.errors)?.[0];

      if (Array.isArray(firstError)) {
        return firstError[0];
      }
    }

    return "Login gagal. Periksa email, password, dan pastikan backend Laravel berjalan.";
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      showNotification("error", "Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      const res = await login({
        email: form.email.trim(),
        password: form.password,
      });

      const token = res.data.token;

      if (!token) {
        showNotification("error", "Token login tidak ditemukan dari server.");
        return;
      }

      localStorage.setItem("token", token);

      await refreshUser();

      showNotification("success", "Login berhasil. Mengalihkan ke dashboard...");

      setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 500);
    } catch (err: any) {
      console.error("Login error:", err);
      showNotification("error", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(173,216,255,0.35),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(255,192,203,0.28),_transparent_35%),linear-gradient(135deg,_#f7fbff_0%,_#fefeff_35%,_#fdf4ff_70%,_#f7faff_100%)] px-4 py-8 sm:px-6 lg:px-8">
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

      <div className="mx-auto flex max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-[0_30px_100px_-25px_rgba(79,70,229,0.3)] backdrop-blur-xl lg:flex-row">
        <div className="flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-8 text-white lg:w-[42%] lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
              <Sparkles className="h-4 w-4" />
              Selamat datang kembali
            </div>

            <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
              Masuk ke akunmu
            </h1>

            <p className="mt-4 text-base leading-7 text-indigo-50/90">
              Lanjutkan rutinitas belajar Anda dengan dashboard yang membantu
              Anda tetap fokus, teratur, dan produktif.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">
                Akses catatan, jadwal, dan tugas dalam satu tempat
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">
                Pantau perkembangan belajar secara real-time
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-sm">
                Nikmati pengalaman belajar yang lebih terstruktur
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 sm:p-8 lg:p-10">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
                Masuk akun
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Selamat datang kembali
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <BrainCircuit className="h-6 w-6" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </span>

              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                <Mail className="h-4 w-4 text-slate-400" />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  placeholder="you@example.com"
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>

              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 shadow-sm">
                <Lock className="h-4 w-4 text-slate-400" />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  placeholder="Masukkan password"
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition duration-300 ease-out hover:-translate-y-0.5 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Masuk"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-center text-sm text-slate-500">
              Belum punya akun?{" "}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Daftar sekarang
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}