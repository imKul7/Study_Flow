import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import api from "../api/axios"

type User = {
  id: number
  name: string
  email: string
  role?: "admin" | "user"
  university?: string | null
  major?: string | null
  semester?: string | number | null
  created_at?: string
  updated_at?: string
}

type UserContextType = {
  user: User | null
  loading: boolean
  refreshUser: () => Promise<void>
  setUser: (user: User | null) => void
  logout: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

const clearStoredAuth = () => {
  localStorage.removeItem("token")
  localStorage.removeItem("auth_token")
  localStorage.removeItem("access_token")
  localStorage.removeItem("user")
  localStorage.removeItem("role")
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const setUser = (nextUser: User | null) => {
    setUserState(nextUser)

    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser))
      localStorage.setItem("role", nextUser.role === "admin" ? "admin" : "user")
    } else {
      localStorage.removeItem("user")
      localStorage.removeItem("role")
    }
  }

  const refreshUser = async () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("auth_token") ||
      localStorage.getItem("access_token")

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const response = await api.get("/user")
      const resolvedUser = response.data?.data || response.data

      setUser(resolvedUser)
    } catch (error: any) {
      console.error("Gagal mengambil user:", error)

      if (error?.response?.status === 401) {
        clearStoredAuth()
      }

      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    clearStoredAuth()
    setUser(null)
    setLoading(false)
  }

  useEffect(() => {
    refreshUser()
  }, [])

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        setUser,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)

  if (!context) {
    throw new Error("useUser harus digunakan di dalam UserProvider")
  }

  return context
}