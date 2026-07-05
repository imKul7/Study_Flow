import api from "./axios";

export const register = (data: any) => api.post("/register", data);
export const login = (data: any) => api.post("/login", data);
export const logout = () => api.post("/logout");
export const getUser = () => api.get("/user");

export const getSubjects = () => api.get("/subjects");
export const createSubject = (data: any) => api.post("/subjects", data);
export const updateSubject = (id: number, data: any) => api.put(`/subjects/${id}`, data);
export const deleteSubject = (id: number) => api.delete(`/subjects/${id}`);

export const getTasks = () => api.get("/tasks");
export const createTask = (data: any) => api.post("/tasks", data);
export const updateTask = (id: number, data: any) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id: number) => api.delete(`/tasks/${id}`);

export const getNotes = () => api.get("/notes");
export const createNote = (data: any) => api.post("/notes", data);
export const updateNote = (id: number, data: any) => api.put(`/notes/${id}`, data);
