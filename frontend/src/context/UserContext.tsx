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

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    const token = localStorage.getItem("token")

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const response = await api.get("/user")

      setUser(response.data)
    } catch (error: any) {
      console.error("Gagal mengambil user:", error)

      if (error?.response?.status === 401) {
        localStorage.removeItem("token")
      }

      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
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