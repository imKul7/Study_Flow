import api from "./axios";

export const register = (data: any) => {
  return api.post("/register", data);
};

export const login = (data: any) => {
  return api.post("/login", data);
};

export const logout = () => {
  return api.post("/logout");
};

export const getUser = () => {
  return api.get("/user");
};

export const updateProfile = (data: {
  name: string;
  university?: string | null;
  major?: string | null;
  semester?: number | null;
}) => {
  return api.put("/user/profile", data);
};

// =====================
// SUBJECTS / MATA KULIAH
// =====================

export const getSubjects = () => {
  return api.get("/subjects");
};

export const createSubject = (data: any) => {
  return api.post("/subjects", data);
};

export const updateSubject = (id: number, data: any) => {
  return api.put(`/subjects/${id}`, data);
};

export const deleteSubject = (id: number) => {
  return api.delete(`/subjects/${id}`);
};

// =====================
// TASKS / TUGAS
// =====================

export const getTasks = () => {
  return api.get("/tasks");
};

export const createTask = (data: any) => {
  return api.post("/tasks", data);
};

export const updateTask = (id: number, data: any) => {
  return api.put(`/tasks/${id}`, data);
};

export const deleteTask = (id: number) => {
  return api.delete(`/tasks/${id}`);
};

// =====================
// NOTES / CATATAN
// =====================

export const getNotes = () => {
  return api.get("/notes");
};

export const createNote = (data: any) => {
  return api.post("/notes", data);
};

export const updateNote = (id: number, data: any) => {
  return api.put(`/notes/${id}`, data);
};

export const deleteNote = (id: number) => {
  return api.delete(`/notes/${id}`);
};

// =====================
// STUDY SESSIONS / SESI BELAJAR
// =====================

export const getStudySessions = () => {
  return api.get("/study-sessions");
};

export const createStudySession = (data: any) => {
  return api.post("/study-sessions", data);
};

export const updateStudySession = (id: number, data: any) => {
  return api.put(`/study-sessions/${id}`, data);
};

export const deleteStudySession = (id: number) => {
  return api.delete(`/study-sessions/${id}`);
};