import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "src/layouts/AppLayout";
import ProtectedRoute from "./ProtectedRoute";

const Landing = lazy(() => import("src/pages/Landing"));
const Login = lazy(() => import("src/pages/auth/Login"));
const Register = lazy(() => import("src/pages/auth/Register"));
const Dashboard = lazy(() => import("src/pages/dashboard/Dashboard"));
const Subjects = lazy(() => import("src/pages/dashboard/Subjects"));
const Tasks = lazy(() => import("src/pages/dashboard/Tasks"));
const Calendar = lazy(() => import("src/pages/calendar/Calendar"));
const Notes = lazy(() => import("src/pages/notes/Notes"));
const Focus = lazy(() => import("src/pages/focus/Focus"));
const Analytics = lazy(() => import("src/pages/analytics/Analytics"));
const Settings = lazy(() => import("src/pages/settings/Settings"));
const Profile = lazy(() => import("src/pages/account/Profile"));

function RouteLoading() {
  return (
    <div className="flex min-h-[320px] items-center justify-center">
      <div className="rounded-2xl border border-slate-200 bg-white/90 px-5 py-4 text-sm font-medium text-slate-600 shadow-sm">
        Memuat halaman...
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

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

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
