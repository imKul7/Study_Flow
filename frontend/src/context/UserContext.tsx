import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { getUser } from "src/api/auth"

type User = {
  id: number
  name: string
  email: string
  university?: string
  major?: string
  semester?: number
} | null

type UserContextType = {
  user: User
  loading: boolean
  fetchUser: () => Promise<void>
  logout: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token")
      if (token) {
        const res = await getUser()
        setUser(res.data)
      }
    } catch (error) {
      console.error("Failed to fetch user:", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  const logout = () => {
    setUser(null)
    localStorage.removeItem("token")
  }

  return (
    <UserContext.Provider value={{ user, loading, fetchUser, logout }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error("useUser must be used within UserProvider")
  }
  return context
}
