import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("auth_token") ||
    localStorage.getItem("access_token")

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const requestUrl = String(error?.config?.url || "")
    const isAuthAttempt =
      requestUrl.includes("/login") ||
      requestUrl.includes("/register") ||
      requestUrl.includes("/forgot-password")

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem("token")
      localStorage.removeItem("auth_token")
      localStorage.removeItem("access_token")
      localStorage.removeItem("user")
      localStorage.removeItem("role")
    }

    return Promise.reject(error)
  }
)

export default api