import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type User = {
  email: string
}

type AuthContextValue = {
  user: User | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const STORAGE_KEY = 'portfolio-auth-user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const storedUser = window.localStorage.getItem(STORAGE_KEY)

    if (!storedUser) {
      return
    }

    try {
      const parsedUser = JSON.parse(storedUser) as User
      setUser(parsedUser)
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const login = (email: string, password: string) => {
    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password.trim()) {
      return false
    }

    const nextUser = {
      email: trimmedEmail.toLowerCase(),
    }

    setUser(nextUser)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))

    return true
  }

  const logout = () => {
    setUser(null)
    window.localStorage.removeItem(STORAGE_KEY)
  }

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
