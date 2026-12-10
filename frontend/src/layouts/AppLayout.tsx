import { useState } from "react"
import { Outlet } from "react-router-dom"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-[radial-gradient(circle_at_12%_0%,rgba(99,102,241,0.16),transparent_32%),radial-gradient(circle_at_100%_12%,rgba(20,184,166,0.12),transparent_28%),linear-gradient(135deg,#f8fbff_0%,#ffffff_48%,#f7f5ff_100%)] text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMobileMenuOpen(true)} />

        <main className="studyflow-scroll flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1680px] px-4 py-5 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
