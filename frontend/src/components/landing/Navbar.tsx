import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

        <Link
          to="/"
          className="text-3xl font-bold text-indigo-600"
        >
          StudyFlow
        </Link>

        <nav className="hidden gap-8 md:flex">

          <a href="#fitur">Fitur</a>

          <a href="#cara-kerja">Cara Kerja</a>

          <a href="#dashboard">Dashboard</a>

          <a href="#faq">FAQ</a>

        </nav>

        <div className="flex gap-3">

          <Link
            to="/login"
            className="rounded-xl border px-5 py-2"
          >
            Masuk
          </Link>

          <Link
            to="/register"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-white"
          >
            Daftar
          </Link>

        </div>

      </div>
    </header>
  );
}