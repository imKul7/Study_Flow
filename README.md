# StudyFlow

Aplikasi full-stack untuk manajemen dan monitoring aktivitas belajar mahasiswa — mencakup pengelolaan mata kuliah, tugas, catatan, kalender agenda, sesi fokus belajar, analitik, serta panel admin.

## Fitur Utama

- **Autentikasi & Profil Akademik** — Registrasi, login berbasis token (Laravel Sanctum), pembaruan profil (universitas, jurusan, semester), dan reset kata sandi.
- **Manajemen Akademik** — CRUD mata kuliah (`subjects`), daftar tugas (`tasks`), dan catatan belajar (`notes`).
- **Kalender & Agenda** — Penjadwalan agenda belajar dengan tampilan kalender interaktif (`FullCalendar`).
- **Sesi Belajar & Mode Fokus** — Pencatatan sesi belajar (`study-sessions`) dan halaman fokus untuk memantau konsistensi belajar.
- **Dashboard & Analitik** — Ringkasan progres tugas dan aktivitas belajar.
- **Panel Admin** — Dashboard admin, pengelolaan pengguna & role, serta moderasi master data (`subjects`, `tasks`, `notes`, `agendas`, `study-sessions`).

## Tech Stack

### Backend (`backend/`)
- PHP 8.2+ & Laravel 12
- Laravel Sanctum (API authentication)
- PHPUnit 11 & Laravel Pint

### Frontend (`frontend/`)
- React 19, TypeScript, Vite
- Tailwind CSS v4, shadcn/ui, Lucide React, Framer Motion
- TanStack Query, Axios, React Router
- React Hook Form + Zod
- FullCalendar (`daygrid`, `timegrid`, `interaction`)
- Oxlint

## Struktur Direktori

```text
Study_Flow/
├── backend/    # Laravel 12 REST API (auth, CRUD resource, admin endpoints)
└── frontend/   # React + TypeScript + Vite SPA
```

## Ringkasan API Endpoint

| Grup | Endpoint | Keterangan |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Cek status API |
| Auth | `POST /api/register`, `POST /api/login`, `POST /api/logout`, `POST /api/forgot-password` | Autentikasi pengguna |
| Profil | `GET /api/user`, `PUT /api/user/profile` | Data & pembaruan profil |
| Resource | `/api/subjects`, `/api/tasks`, `/api/notes`, `/api/agendas`, `/api/study-sessions` | CRUD resource (wajib token Sanctum) |
| Admin | `/api/admin/dashboard`, `/api/admin/users`, `/api/admin/*` | Manajemen admin (`AdminMiddleware`) |

## Menjalankan Secara Lokal

### Prasyarat
- PHP >= 8.2 dan Composer
- Node.js >= 20 dan npm
- Database (SQLite/MySQL sesuai konfigurasi `.env`)

### 1. Jalankan Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### 2. Jalankan Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Pengujian & Lint
```bash
# Backend tests
cd backend && composer test

# Frontend lint & build check
cd frontend && npm run lint && npm run build
```