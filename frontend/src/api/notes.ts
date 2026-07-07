import api from "./axios"

export type Note = {
  id: number
  user_id?: number
  subject_id?: number | null
  title: string
  content: string
  created_at?: string
  updated_at?: string
  subject?: {
    id: number
    name: string
    code?: string
    color?: string
  } | null
}

export type NotePayload = {
  subject_id?: number | null
  title: string
  content: string
}

export const getNotes = async (): Promise<Note[]> => {
  const response = await api.get("/notes")

  if (Array.isArray(response.data)) {
    return response.data
  }

  if (Array.isArray(response.data.data)) {
    return response.data.data
  }

  return []
}

export const createNote = async (data: NotePayload): Promise<Note> => {
  const response = await api.post("/notes", data)

  return response.data.data ?? response.data
}

export const updateNote = async (
  id: number,
  data: Partial<NotePayload>
): Promise<Note> => {
  const response = await api.put(`/notes/${id}`, data)

  return response.data.data ?? response.data
}

export const deleteNote = async (id: number) => {
  const response = await api.delete(`/notes/${id}`)

  return response.data
}