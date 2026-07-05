import { Link } from "react-router-dom";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-indigo-50 via-white to-purple-100">

      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-between px-6">

        <div className="max-w-2xl">

          <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            🚀 Solusi Manajemen Belajar Mahasiswa
          </span>

          <h1 className="mt-8 text-6xl font-black leading-tight">

            Kelola

            <span className="text-indigo-600">

              {" "}Perkuliahan{" "}

            </span>

            Dengan Lebih Mudah.

          </h1>

          <p className="mt-8 text-xl leading-9 text-gray-600">

            StudyFlow membantu mahasiswa mengelola tugas,
            mata kuliah, catatan, target belajar,
            kalender akademik, serta memantau perkembangan belajar
            melalui dashboard yang modern dan mudah digunakan.

          </p>

          <div className="mt-10 flex gap-4">

            <Link
              to="/register"
              className="rounded-xl bg-indigo-600 px-8 py-4 font-semibold text-white"
            >
              Mulai Sekarang
            </Link>

            <a
              href="#fitur"
              className="rounded-xl border px-8 py-4 font-semibold"
            >
              Pelajari Fitur
            </a>

          </div>

        </div>

        <div className="hidden lg:flex">

          <div className="flex h-[500px] w-[600px] items-center justify-center rounded-3xl border bg-white shadow-2xl">

            Preview Dashboard StudyFlow

          </div>

        </div>

      </div>

    </section>
  );
}