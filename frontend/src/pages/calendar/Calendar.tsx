import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  return (
    <div className="space-y-6 p-6">

      {/* Header */}
      <div className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-sm border">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Kalender Akademik
          </h1>

          <p className="mt-2 text-gray-500">
            Kelola jadwal kuliah, deadline tugas, ujian, dan agenda belajar
            dalam satu kalender yang terintegrasi.
          </p>
        </div>

        <button className="rounded-xl bg-violet-600 px-6 py-3 text-white transition hover:bg-violet-700">
          + Tambah Agenda
        </button>

      </div>

      {/* Statistik */}

      <div className="grid gap-5 lg:grid-cols-4">

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Agenda Hari Ini</p>
          <h2 className="mt-2 text-3xl font-bold text-violet-600">0</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Deadline Minggu Ini</p>
          <h2 className="mt-2 text-3xl font-bold text-red-500">0</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Jadwal Kuliah</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-500">0</h2>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Sesi Belajar</p>
          <h2 className="mt-2 text-3xl font-bold text-green-500">0</h2>
        </div>

      </div>

      {/* Kalender */}

      <div className="grid gap-6 xl:grid-cols-4">

        <div className="xl:col-span-3 rounded-2xl border bg-white p-5 shadow-sm">

          <FullCalendar
            plugins={[
              dayGridPlugin,
              interactionPlugin,
            ]}
            initialView="dayGridMonth"
            height="700px"
            editable
            selectable
            events={[]}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "",
            }}
            buttonText={{
              today: "Hari Ini",
            }}
            dateClick={(info) => {
              setSelectedDate(info.dateStr);
            }}
          />

        </div>

        {/* Sidebar */}

        <div className="space-y-5">

          <div className="rounded-2xl border bg-white p-5 shadow-sm">

            <h2 className="text-xl font-semibold">
              Agenda
            </h2>

            <p className="mt-2 text-sm text-gray-500">

              {selectedDate
                ? `Tanggal dipilih : ${selectedDate}`
                : "Pilih salah satu tanggal pada kalender."}

            </p>

            <div className="mt-6 rounded-xl border-2 border-dashed p-8 text-center text-gray-400">

              Belum ada agenda

            </div>

          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">

            <h2 className="text-lg font-semibold">
              Deadline Terdekat
            </h2>

            <div className="mt-5 rounded-xl border-2 border-dashed p-6 text-center text-gray-400">

              Tidak ada deadline

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}