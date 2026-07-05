import {
  BookOpen,
  CheckSquare,
  NotebookPen,
  ChartColumn,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Kelola Mata Kuliah",
    description:
      "Simpan seluruh mata kuliah, dosen, jadwal, dan informasi penting dalam satu tempat.",
  },
  {
    icon: CheckSquare,
    title: "Manajemen Tugas",
    description:
      "Atur deadline, prioritas, status, serta pantau tugas yang sudah maupun belum selesai.",
  },
  {
    icon: NotebookPen,
    title: "Catatan Digital",
    description:
      "Buat dan simpan catatan kuliah agar seluruh materi tetap tersusun dengan rapi.",
  },
  {
    icon: ChartColumn,
    title: "Analitik Belajar",
    description:
      "Pantau perkembangan belajar melalui statistik dan grafik yang informatif.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="fitur"
      className="bg-white py-24"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="text-center">

          <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-600">
            FITUR UNGGULAN
          </span>

          <h2 className="mt-6 text-5xl font-bold text-gray-900">
            Semua yang Dibutuhkan Mahasiswa
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-600">
            StudyFlow dirancang untuk membantu mahasiswa mengelola seluruh
            aktivitas akademik dalam satu aplikasi yang sederhana,
            modern, dan mudah digunakan.
          </p>

        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 xl:grid-cols-4">

          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                <feature.icon
                  size={32}
                  className="text-indigo-600"
                />
              </div>

              <h3 className="mt-6 text-2xl font-bold">
                {feature.title}
              </h3>

              <p className="mt-4 leading-8 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}