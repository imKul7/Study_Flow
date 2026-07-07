import api from "./axios"

export type Agenda = {
  id: number
  title: string
  date: string
  start_time: string
  end_time: string
  description?: string | null
  category?: string | null
  is_completed?: boolean | number
  created_at?: string
  updated_at?: string
}

export type AgendaPayload = {
  title: string
  date: string
  start_time: string
  end_time: string
  description?: string | null
  category?: string | null
  is_completed?: boolean
}

export const getAgendas = () => api.get("/agendas")

export const createAgenda = (data: AgendaPayload) =>
  api.post("/agendas", data)

export const updateAgenda = (id: number, data: Partial<AgendaPayload>) =>
  api.put(`/agendas/${id}`, data)

export const deleteAgenda = (id: number) =>
  api.delete(`/agendas/${id}`)