import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import AppLayout from "src/layouts/AppLayout"
import ProtectedRoute from "./ProtectedRoute"

const Landing = lazy(() => import("src/pages/Landing"))
const Login = lazy(() => import("src/pages/auth/Login"))
const Register = lazy(() => import("src/pages/auth/Register"))
const ResetPassword = lazy(() => import("src/pages/auth/ResetPassword"))

const Dashboard = lazy(() => import("src/pages/dashboard/Dashboard"))
const Subjects = lazy(() => import("src/pages/dashboard/Subjects"))
const Tasks = lazy(() => import("src/pages/dashboard/Tasks"))
const Calendar = lazy(() => import("src/pages/calendar/Calendar"))
const Notes = lazy(() => import("src/pages/notes/Notes"))
const Focus = lazy(() => import("src/pages/focus/Focus"))
const Analytics = lazy(() => import("src/pages/analytics/Analytics"))
const Settings = lazy(() => import("src/pages/settings/Settings"))
const Profile = lazy(() => import("src/pages/account/Profile"))

const AdminLayout = lazy(() => import("src/layouts/AdminLayout"))
const AdminDashboard = lazy(() => import("src/pages/admin/AdminDashboard"))
const AdminUsers = lazy(() => import("src/pages/admin/AdminUsers"))
const AdminSubjects = lazy(() => import("src/pages/admin/AdminSubjects"))
const AdminTasks = lazy(() => import("src/pages/admin/AdminTasks"))
const AdminNotes = lazy(() => import("src/pages/admin/AdminNotes"))
const AdminAgendas = lazy(() => import("src/pages/admin/AdminAgendas"))
const AdminStudySessions = lazy(
  () => import("src/pages/admin/AdminStudySessions")
)
const AdminProfile = lazy(() => import("src/pages/admin/AdminProfile"))
const AdminSettings = lazy(() => import("src/pages/admin/AdminSettings"))

function RouteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="rounded-3xl border border-white/10 bg-white/10 px-6 py-5 text-sm font-semibold text-slate-100 shadow-xl backdrop-blur">
        Memuat halaman...
      </div>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/focus" element={<Focus />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="subjects" element={<AdminSubjects />} />
            <Route path="tasks" element={<AdminTasks />} />
            <Route path="notes" element={<AdminNotes />} />
            <Route path="agendas" element={<AdminAgendas />} />
            <Route path="study-sessions" element={<AdminStudySessions />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}