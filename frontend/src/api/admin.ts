import api from "./axios"

// =====================
// ADMIN DASHBOARD
// =====================

export const getAdminDashboard = () => {
  return api.get("/admin/dashboard")
}

// =====================
// MASTER USERS
// =====================

export const getAdminUsers = () => {
  return api.get("/admin/users")
}

export const updateAdminUserRole = (
  id: number,
  data: {
    role: "admin" | "user"
  }
) => {
  return api.patch(`/admin/users/${id}/role`, data)
}

export const deleteAdminUser = (id: number) => {
  return api.delete(`/admin/users/${id}`)
}

// =====================
// MASTER SUBJECTS
// =====================

export const getAdminSubjects = () => {
  return api.get("/admin/subjects")
}

export const deleteAdminSubject = (id: number) => {
  return api.delete(`/admin/subjects/${id}`)
}

// =====================
// MASTER TASKS
// =====================

export const getAdminTasks = () => {
  return api.get("/admin/tasks")
}

export const deleteAdminTask = (id: number) => {
  return api.delete(`/admin/tasks/${id}`)
}

// =====================
// MASTER NOTES
// =====================

export const getAdminNotes = () => {
  return api.get("/admin/notes")
}

export const deleteAdminNote = (id: number) => {
  return api.delete(`/admin/notes/${id}`)
}

// =====================
// MASTER AGENDAS
// =====================

export const getAdminAgendas = () => {
  return api.get("/admin/agendas")
}

export const deleteAdminAgenda = (id: number) => {
  return api.delete(`/admin/agendas/${id}`)
}

// =====================
// MASTER STUDY SESSIONS
// =====================

export const getAdminStudySessions = () => {
  return api.get("/admin/study-sessions")
}

export const deleteAdminStudySession = (id: number) => {
  return api.delete(`/admin/study-sessions/${id}`)
}