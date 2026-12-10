import api from "./axios"

// =====================
// AUTH
// =====================

export type RegisterPayload = {
  name: string
  email: string
  password: string
  password_confirmation?: string
  university?: string | null
  major?: string | null
  semester?: number | null
}

export type LoginPayload = {
  email: string
  password: string
}

export type ForgotPasswordPayload = {
  email: string
}

export type ResetPasswordPayload = {
  email: string
  token: string
  password: string
  password_confirmation: string
}

export type UpdateProfilePayload = {
  name: string
  university?: string | null
  major?: string | null
  semester?: string | number | null
}

export const register = (data: RegisterPayload) => {
  return api.post("/register", data)
}

export const login = (data: LoginPayload) => {
  return api.post("/login", data)
}

export const logout = () => {
  return api.post("/logout")
}

export const getUser = () => {
  return api.get("/user")
}

export const forgotPassword = (data: ForgotPasswordPayload) => {
  return api.post("/forgot-password", data)
}

export const resetPassword = (data: ResetPasswordPayload) => {
  return api.post("/reset-password", data)
}

export const updateProfile = (data: UpdateProfilePayload) => {
  return api.put("/user/profile", data)
}

// =====================
// SUBJECTS / MATA KULIAH
// =====================

export const getSubjects = () => {
  return api.get("/subjects")
}

export const createSubject = (data: any) => {
  return api.post("/subjects", data)
}

export const updateSubject = (id: number, data: any) => {
  return api.put(`/subjects/${id}`, data)
}

export const deleteSubject = (id: number) => {
  return api.delete(`/subjects/${id}`)
}

// =====================
// TASKS / TUGAS
// =====================

export const getTasks = (config?: { signal?: AbortSignal }) => {
  return api.get("/tasks", config)
}

export const createTask = (data: any) => {
  return api.post("/tasks", data)
}

export const updateTask = (id: number, data: any) => {
  return api.put(`/tasks/${id}`, data)
}

export const deleteTask = (id: number) => {
  return api.delete(`/tasks/${id}`)
}

// =====================
// NOTES / CATATAN
// =====================

export const getNotes = () => {
  return api.get("/notes")
}

export const createNote = (data: any) => {
  return api.post("/notes", data)
}

export const updateNote = (id: number, data: any) => {
  return api.put(`/notes/${id}`, data)
}

export const deleteNote = (id: number) => {
  return api.delete(`/notes/${id}`)
}

// =====================
// STUDY SESSIONS / SESI BELAJAR
// =====================

export const getStudySessions = () => {
  return api.get("/study-sessions")
}

export const createStudySession = (data: any) => {
  return api.post("/study-sessions", data)
}

export const updateStudySession = (id: number, data: any) => {
  return api.put(`/study-sessions/${id}`, data)
}

export const deleteStudySession = (id: number) => {
  return api.delete(`/study-sessions/${id}`)
}