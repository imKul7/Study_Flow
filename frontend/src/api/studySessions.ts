import api from "./axios"

export type StudySession = {
  id: number
  user_id?: number
  subject_id?: number | null
  title: string
  focus_time: number
  break_time: number
  duration: number
  status: string
  created_at?: string
  updated_at?: string
  subject?: {
    id: number
    name: string
    code?: string
    color?: string
  } | null
}

export type StudySessionPayload = {
  subject_id?: number | null
  title: string
  focus_time: number
  break_time?: number
  duration: number
  status?: string
}

export const getStudySessions = async (): Promise<StudySession[]> => {
  const response = await api.get("/study-sessions")

  if (Array.isArray(response.data)) {
    return response.data
  }

  if (Array.isArray(response.data.data)) {
    return response.data.data
  }

  return []
}

export const createStudySession = async (
  data: StudySessionPayload
): Promise<StudySession> => {
  const response = await api.post("/study-sessions", data)

  return response.data.data ?? response.data
}

export const deleteStudySession = async (id: number) => {
  const response = await api.delete(`/study-sessions/${id}`)

  return response.data
}